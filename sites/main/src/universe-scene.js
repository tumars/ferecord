import {
  BufferGeometry, CanvasTexture, Color, DirectionalLight, DoubleSide, Float32BufferAttribute,
  Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera,
  PlaneGeometry, Points, RingGeometry, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace, Vector3,
  TorusGeometry, Vector2, WebGLRenderer,
} from 'three';
import { createRelief } from './universe-relief.js';

const tau = Math.PI * 2;

// 远星、轨迹和点按粒子共用四角纸星的形状。
function dust(count, color) {
  const geometry = new BufferGeometry();
  const position = new Float32BufferAttribute(new Float32Array(count * 3), 3);
  const sizes = new Float32BufferAttribute(new Float32Array(count), 1);
  geometry.setAttribute('position', position);
  geometry.setAttribute('size', sizes);
  const material = new ShaderMaterial({
    uniforms: { tint: { value: new Color(color) }, ratio: { value: 1 } },
    transparent: true, depthWrite: false,
    vertexShader: `
      attribute float size;
      uniform float ratio;
      varying float brightness;
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        gl_PointSize = max(1., size * ratio);
        brightness = smoothstep(0., 5., size);
      }`,
    fragmentShader: `
      uniform vec3 tint;
      varying float brightness;
      void main() {
        vec2 uv = abs(gl_PointCoord - .5) * 2.;
        float d = max(uv.x, uv.y) + 2.6 * min(uv.x, uv.y);
        float alpha = 1. - smoothstep(.75, 1., d);
        gl_FragColor = vec4(tint * (uv.x < uv.y ? .87 : 1.), brightness * alpha);
        #include <colorspace_fragment>
      }`,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  return {
    points,
    update(place) {
      for (let i = 0; i < count; i++) sizes.setX(i, place(position, i, i / count));
      position.needsUpdate = sizes.needsUpdate = true;
    },
  };
}

export function createUniverse({ root, paused, onReady, onError }) {
  const sky = root.querySelector('.sky');
  const host = root.querySelector('.scene-backdrop');
  const planet = root.querySelector('.planet');
  const image = planet.querySelector('img');
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 4000);
  camera.position.z = 2000;
  const pointer = new Vector2();
  const smooth = new Vector2();
  let renderer, observer, resizeObserver;
  let width, height, size, centerX, centerY, mobile;
  let frame = 0, last = 0, time = 0;
  let visible = true, lost = false, disposed = false;
  let midnight = false, night = 0, focus = null;
  const effects = { tibi: 0, huahai: 0, movebits: 0 };

  const world = new Group();
  const orbit = new Group();
  orbit.position.set(-.03, -.183, 0);
  orbit.rotation.z = .26;
  world.add(orbit);
  const key = new DirectionalLight('#fff0d3', 3);
  key.position.set(-4, 5, 2);
  scene.add(world, key, new HemisphereLight('#f4f8ff', '#9387ff', 1.8));

  function mesh(parent, geometry, material) {
    const object = new Mesh(geometry, material);
    parent.add(object);
    return object;
  }

  const relief = createRelief(image);
  world.add(relief.group);
  const starPosition = new Vector3();
  const starButton = planet.querySelector('.curiosity-star');
  function imageReady() {
    relief.texture.needsUpdate = true;
    requestFrame();
  }

  function ring(parent, radius, color, thickness) {
    const geometry = new TorusGeometry(radius, thickness, 6, 180);
    const material = new MeshBasicMaterial({ color, transparent: true, depthWrite: false });
    const object = mesh(parent, geometry, material);
    object.rotation.x = -1.32;
    return object;
  }
  const track = ring(orbit, .625, '#ffe3ae', .00115);
  track.material.opacity = .35;
  const saturn = new Group();
  saturn.scale.setScalar(.76);
  world.add(saturn);
  const globe = new SphereGeometry(.042, 16, 12);
  const bands = [];
  const clay = new Color('#efb577');
  const ochre = new Color('#d97952');
  for (let i = 0; i < globe.attributes.position.count; i++) {
    const y = globe.attributes.position.getY(i);
    const stripe = .35 + .22 * Math.sin(y * 280) + .07 * Math.sin(y * 1030);
    bands.push(...clay.clone().lerp(ochre, stripe).toArray());
  }
  globe.setAttribute('color', new Float32BufferAttribute(bands, 3));
  mesh(saturn, globe, new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .98 }));
  const belt = mesh(saturn, new RingGeometry(.056, .076, 32),
    new MeshStandardMaterial({ color: '#dfb57e', emissive: '#674b28', side: DoubleSide, roughness: .95 }));
  belt.rotation.x = 1.21;

  // 书页弯成浅弧，绕书脊翻转。
  const sheet = document.createElement('canvas');
  sheet.width = 96;
  sheet.height = 128;
  const pen = sheet.getContext('2d');
  pen.fillStyle = '#fff5de';
  pen.fillRect(0, 0, 96, 128);
  pen.fillStyle = '#bd794f';
  pen.fillRect(15, 18, 32, 8);
  pen.fillStyle = '#927657';
  for (let y = 38; y < 110; y += 13) pen.fillRect(15, y, y > 95 ? 42 : 66, 4);
  const ink = new CanvasTexture(sheet);
  ink.colorSpace = SRGBColorSpace;
  const paper = new PlaneGeometry(.057, .076, 10, 1);
  const vertices = paper.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    vertices.setZ(i, .009 * Math.cos(vertices.getX(i) * 62));
  }
  paper.computeVertexNormals();
  const pages = Array.from({ length: 5 }, () => mesh(world, paper,
    new MeshStandardMaterial({ map: ink, emissive: '#965e2c', side: DoubleSide, transparent: true })));
  const ribbons = ['#db8361', '#fdd081', '#96bacc'].map((color, i) =>
    ring(orbit, .653 + i * .021, color, .003));
  const beats = Array.from({ length: 3 }, () => ring(orbit, .5, '#b3d8ac', .0035));

  const particleCount = 84;
  const stars = dust(particleCount, '#ffefcf');
  const trail = dust(particleCount, '#ffe2a5');
  const burst = dust(48, '#ffe2a5');
  const origin = new Vector2();
  let burstStart = -2;
  scene.add(stars.points, burst.points);
  orbit.add(trail.points);
  const seeds = Array.from({ length: particleCount }, () => ({
    x: Math.random(), y: Math.random(), depth: Math.random(), phase: Math.random() * tau,
  }));

  function resize() {
    width = host.clientWidth;
    height = host.clientHeight;
    mobile = width <= 720;
    size = planet.offsetHeight;
    centerX = planet.offsetLeft - width / 2;
    centerY = height / 2 - planet.offsetTop - size / 2;
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(3000000 / (width * height)));
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    for (const layer of [stars, trail, burst]) layer.points.material.uniforms.ratio.value = ratio;
    camera.left = -width / 2; camera.right = width / 2;
    camera.top = height / 2; camera.bottom = -height / 2;
    camera.updateProjectionMatrix();
    world.scale.setScalar(size);
    requestFrame();
  }

  function animateEffects() {
    pages.forEach((page, i) => {
      const t = (time * .31 + i / pages.length) % 1;
      page.visible = effects.tibi > .01;
      // 从左页上缘飞出，起点跟随书本的视角。
      page.position.set(-.056 - .437 * t, .128 + .327 * t * t + .07 * Math.sin(t * Math.PI), .235)
        .applyEuler(relief.group.rotation);
      page.rotation.set(.35 * Math.sin(t * 12), t * 10, .65 - t * 2);
      page.material.opacity = effects.tibi * Math.sin(t * Math.PI);
    });
    ribbons.forEach((ribbon, i) => {
      ribbon.visible = effects.huahai > .01;
      ribbon.rotation.y = .12 * Math.sin(time * 2 + i * .46);
      ribbon.rotation.x = -1.24 + i * .04;
      ribbon.material.opacity = effects.huahai * .68;
    });
    beats.forEach((beat, i) => {
      const t = (time * .87 + i / beats.length) % 1;
      beat.visible = effects.movebits > .01;
      beat.scale.setScalar(.84 + t * .92);
      beat.material.opacity = effects.movebits * (1 - t);
    });
  }

  function animateParticles() {
    stars.update((pos, i) => {
      const seed = seeds[i];
      const z = seed.depth;
      // 让星尘停留在插画周围，避开导航、标题和作品区。
      const x = (seed.x - .5) * width + 14 * z * Math.sin(time * .25 + seed.phase) + smooth.x * 30 * z;
      const y = (seed.y - .5) * size + 10 * Math.sin(time * .4 + seed.phase) + smooth.y * 18 * z;
      pos.setXYZ(i, x, centerY + y, -550 + z * 400);
      if (!mobile && x < -.1 * width && Math.abs(y) < .25 * size) return 0;
      return (midnight ? 1.5 : 1.1) * (3 + 2 * Math.sin(time * 1.2 + seed.phase)) * (z + .25);
    });
    const angle = time * .32 + 2.85;
    trail.update((pos, i, t) => {
      const a = angle - t * tau;
      const spread = .009 * Math.sin(time + seeds[i].phase);
      pos.setXYZ(i, .625 * Math.cos(a), .155 * Math.sin(a) + spread, -.605 * Math.sin(a));
      return (2 + 2 * seeds[i].x + 8 * Math.exp(-t * 36)) * (1 - t) + 1;
    });
    const age = time - burstStart;
    burst.points.visible = age < 1.35;
    if (burst.points.visible) burst.update((pos, i, t) => {
      const radius = (mobile ? 110 : 170) * (1 - Math.exp(-3 * age)) * seeds[i].depth;
      pos.setXYZ(i, origin.x + Math.cos(t * tau) * radius,
        origin.y + Math.sin(t * tau) * radius - 35 * age * age, 900);
      return (1 - age / 1.35) * (9 + 17 * seeds[i].x);
    });
  }

  function requestFrame() {
    if (!disposed && !lost && visible && !document.hidden && !frame) frame = requestAnimationFrame(render);
  }

  function render(now) {
    frame = 0;
    const delta = last ? Math.min((now - last) / 1000, .05) : 0;
    if (!image.naturalWidth) return;
    if (!paused && mobile && last && delta < 1 / 31) { requestFrame(); return; }
    last = now;
    if (!paused) {
      time += delta;
      smooth.lerp(pointer, 1 - Math.exp(-6 * delta));
      for (const name in effects) {
        effects[name] += (Number(focus === name) - effects[name]) * (1 - Math.exp(-9 * delta));
      }
    }
    const x = smooth.x * 13;
    const y = smooth.y * 9 + 5 * Math.sin(time * .85);
    night += (Number(midnight) - night) * (paused ? 1 : 1 - Math.exp(-6 * delta));
    relief.update(time, smooth, night, effects);
    sky.style.setProperty('--far-x', (-smooth.x * 7).toFixed(2) + 'px');
    sky.style.setProperty('--far-y', (smooth.y * 5).toFixed(2) + 'px');
    world.position.set(centerX + x, centerY + y, 0);
    orbit.rotation.z = .26 + smooth.y * .085 + Math.sin(time * .3) * .046;
    orbit.rotation.y = smooth.x * .16;
    orbit.scale.x = mobile ? .9 : 1;
    saturn.position.set((mobile ? -.43 : -.58) + smooth.x * .044,
      .301 + .024 * Math.sin(time * .6) + .035 * smooth.y, -.35);
    saturn.rotation.z = .35 + .14 * Math.sin(time * .58);
    saturn.rotation.y = .33 * Math.sin(time * .43);
    animateEffects();
    animateParticles();
    renderer.render(scene, camera);
    // 按钮中心跟随金星的实际投影，点击和键盘触发都从这里发出粒子。
    starPosition.setFromMatrixPosition(relief.star.matrixWorld);
    const dx = starPosition.x - centerX;
    const dy = centerY - starPosition.y;
    starButton.style.transform = `translate(-50%, -50%) translate(${dx}px, ${dy}px)`;
    if (root.dataset.sceneState !== 'ready') {
      root.dataset.sceneState = 'ready';
      onReady();
    }
    if (!paused) requestFrame();
  }

  function pointerMove(event) {
    if (paused || event.pointerType === 'touch') return;
    pointer.set(event.clientX / width * 2 - 1, 1 - event.clientY / innerHeight * 2);
  }
  const pointerLeave = () => pointer.set(0, 0);
  function restart() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    requestFrame();
  }
  function contextLost(event) {
    event.preventDefault();
    lost = true;
    restart();
    root.dataset.sceneState = 'fallback';
    onError();
  }
  function contextReady() {
    lost = false;
    resize();
  }
  function dispose() {
    disposed = true;
    cancelAnimationFrame(frame);
    observer?.disconnect();
    resizeObserver?.disconnect();
    root.removeEventListener('pointermove', pointerMove);
    root.removeEventListener('pointerleave', pointerLeave);
    image.removeEventListener('load', imageReady);
    document.removeEventListener('visibilitychange', restart);
    renderer?.domElement.removeEventListener('webglcontextlost', contextLost);
    renderer?.domElement.removeEventListener('webglcontextrestored', contextReady);
    scene.traverse(node => { node.material?.dispose(); node.geometry?.dispose(); });
    ink.dispose();
    relief.texture.dispose();
    renderer?.dispose();
    renderer?.domElement.remove();
  }
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    host.append(renderer.domElement);
    if (image.naturalWidth) imageReady();
    else image.addEventListener('load', imageReady, { once: true });
    root.addEventListener('pointermove', pointerMove, { passive: true });
    root.addEventListener('pointerleave', pointerLeave);
    document.addEventListener('visibilitychange', restart);
    renderer.domElement.addEventListener('webglcontextlost', contextLost);
    renderer.domElement.addEventListener('webglcontextrestored', contextReady);
    observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; restart(); });
    observer.observe(host);
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    contextReady();
  } catch (error) { dispose(); throw error; }

  return {
    setPaused(value) {
      paused = value;
      root.dataset.sceneMotion = paused ? 'paused' : 'running';
      if (paused) pointerLeave();
      restart();
    },
    setTheme(value) { midnight = value === 'midnight'; requestFrame(); },
    setFocus(value) { focus = value; root.dataset.sceneFocus = value || ''; },
    spark(x, y) {
      if (paused) return;
      burstStart = time;
      origin.set(x - width / 2, height / 2 - y);
    },
    dispose,
  };
}
