import {
  ConstantAlphaFactor, CustomBlending, OneMinusConstantAlphaFactor,
  Data3DTexture, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, RedFormat,
  RepeatWrapping, Scene, ShaderMaterial, WebGLRenderer,
} from 'three';

// 周期性 Worley 距离场。每个格子撒一个中心，只更新半径内的体素，边界绕回对面。
function billows() {
  const n = 64, mask = n - 1, cells = 5, radius = n / cells;
  const data = new Uint8Array(n ** 3);
  let seed = 482;
  function center(i) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return (i + seed / 4294967296) * radius;
  }
  for (let i = 0; i < cells ** 3; i++) {
    const cx = center(i % cells);
    const cy = center(Math.floor(i / cells) % cells);
    const cz = center(Math.floor(i / cells ** 2));
    for (let z = Math.ceil(cz - radius); z < cz + radius; z++) {
      for (let y = Math.ceil(cy - radius); y < cy + radius; y++) {
        const offset = ((z & mask) * n + (y & mask)) * n;
        const yz = (y - cy) ** 2 + (z - cz) ** 2;
        if (yz >= radius ** 2) continue;
        for (let x = Math.ceil(cx - radius); x < cx + radius; x++) {
          const d = Math.sqrt((x - cx) ** 2 + yz) / radius;
          const index = offset + (x & mask);
          data[index] = Math.max(data[index], 255 * (1 - d));
        }
      }
    }
  }
  const texture = new Data3DTexture(data, n, n, n);
  texture.format = RedFormat;
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.wrapS = texture.wrapT = texture.wrapR = RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

const fragmentShader = /* glsl */`
  uniform highp sampler3D volume;
  uniform float time, aspect, portrait, steps, phase;
  uniform bool foreground;
  varying vec2 screen;

  float noiseAt(vec3 p) {
    return texture(volume, p).r - .47;
  }

  // 用两侧的上升气流控制云顶，给人物和纸飞机上方留出蓝天。
  vec2 ceiling(vec2 p) {
    if (foreground) {
      float crest = (p.x - .64) * 5.;
      return vec2(.385 + .145 * exp(-crest * crest), -.6);
    }
    vec2 x = (p.xx - mix(vec2(.155, .948), vec2(.018, .982), portrait)) / vec2(.245, .245);
    vec2 towers = exp(-x * x) * mix(vec2(.436, .34), vec2(.337, .32), portrait);
    float lower = .255 + .055 * sin(p.x * 11. - time * .065);
    return vec2(.33 + towers.x + towers.y, lower);
  }

  float base(vec3 p, vec2 top) {
    vec2 z = p.zz - vec2(.675, .185);
    vec2 shape = top - z * z * vec2(4.4, 9.);
    float envelope = max(shape.x, shape.y) - p.y;
    vec3 q = vec3(p.x * aspect, p.y, p.z);
    // 风沿水平方向持续推进，两层云错开取样。以有界涡流替代随时间无限拉伸的切变。
    q -= time * vec3(.011, .004, .003);
    q.x -= .36 * (1. - smoothstep(.2, .58, p.z));
    q.x += .046 * sin(7. * q.y + 4. * q.z - time * .15);
    q.y += .031 * sin(8. * q.x - 3. * q.z + time * .21);
    return envelope + .30 * noiseAt(q * .85) + .142 * noiseAt(q.yzx * 2.27 - time * vec3(.012, .003, .006));
  }

  float density(vec3 p, vec2 top) {
    float d = base(p, top);
    if (d < -.09) return 0.;
    vec3 q = vec3(p.x * aspect, p.y, p.z) - time * vec3(.014, .009, .004);
    d += .075 * noiseAt(q * 5.3) + .038 * noiseAt(q.zxy * 13.1) + .018 * noiseAt(q * 36.) + .008 * noiseAt(q * 82.);
    return smoothstep(-.012, .054, d);
  }

  void main() {
    // 前景只绘制星球下沿的一条云带，坐标映射到同一风场的局部。
    vec2 point = foreground ? vec2(screen.x, .305 + screen.y * .4) : screen;
    vec2 top = ceiling(point);
    if (point.y > top.x + .31) { gl_FragColor = vec4(0.); return; }
    vec3 sun = vec3(-.54 / aspect, .815, .255);
    vec2 nearTop = ceiling(point + sun.xy * .027);
    vec2 farTop = ceiling(point + sun.xy * .103);
    float start = .35 * smoothstep(.48, .64, point.y);
    float stride = (.99 - start) / steps;
    // 每条视线错开采样，每帧沿深度补上不同的间隙。
    vec3 hash = fract(gl_FragCoord.xyx * .1031);
    hash += dot(hash, hash.yzx + 33.33);
    float jitter = fract((hash.x + hash.y) * hash.z + phase);
    vec3 p = vec3(point, start + jitter * stride);
    vec4 cloud = vec4(0.);
    for (int i = 0; i < 64; i++) {
      if (p.z > .99 || cloud.a > .992) break;
      float d = density(p, top);
      if (d > .001) {
        // 沿光线测量两段遮挡。近处塑造云瓣，远处让云冠为下层投下柔和阴影。
        float close = density(p + sun * .027, nearTop);
        float far = smoothstep(-.045, .083, base(p + sun * .103, farTop));
        float light = exp(-.71 * close - 1.22 * far);
        vec3 shadow = mix(vec3(.566, .67, .86), vec3(.80, .86, .95), point.y);
        vec3 color = mix(shadow, vec3(1.08, 1.018, .964), light);
        float opacity = 1. - exp(-d * stride * 48.);
        cloud += (1. - cloud.a) * opacity * vec4(color, 1.);
      }
      p.z += stride;
    }
    if (foreground) {
      // 近云受球体遮光，鞋尖以上渐隐。右侧露出一小簇较高的云瓣。
      vec2 delta = (screen - vec2(.50, .40)) / vec2(.24, .36);
      float shade = .11 * exp(-dot(delta, delta));
      cloud.rgb = mix(cloud.rgb, vec3(.94, .965, 1.) * cloud.a, .23) * (1. - shade);
      float edge = .53 + .25 * smoothstep(.48, .63, screen.x);
      cloud *= 1. - smoothstep(edge, edge + .16, screen.y);
    } else {
      cloud *= 1. - smoothstep(.86, .96, screen.y);
    }
    // 画布使用预乘透明度，高光也必须满足 RGB ≤ alpha。
    gl_FragColor = vec4(min(cloud.rgb, vec3(cloud.a)), cloud.a);
  }
`;

// 只有新画的纸页和草叶随风弯曲。书脊和草根固定，阵风从书页传到右侧草坡。
function breeze(planet) {
  const page = planet.querySelector('.page-tip');
  const grass = planet.querySelector('.grass');
  function gust(t) {
    return (.5 + .5 * Math.sin(t * 1.27 + .8 * Math.sin(t * .79))) ** 3;
  }
  return time => {
    const lift = gust(time) * (18 + 3 * Math.sin(time * 6));
    const bend = gust(time - .38) * 22;
    page.setAttribute('d', `M642 523 Q695 ${460 - lift} 753 ${472 - lift} Q777 ${477 - lift} 804 ${463 - lift} Q784 484 756 484 Q696 481 642 523`);
    grass.setAttribute('d', `M1008 688 Q${1030 + bend} 573 ${1103 + bend} ${596 + bend} Q${1033 + bend} 592 1008 688
      M1059 791 Q${1100 + bend} 713 ${1156 + bend} ${749 + bend} Q1117 ${716 + bend} 1059 791`);
  };
}

export function createClouds(sky, mist) {
  const wind = breeze(mist.parentElement);
  const layers = [sky, mist].map(host => {
    const renderer = new WebGLRenderer({ alpha: true, depth: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
    // 保留上一帧，固定机位下逐帧补采样，减少云顶闪烁。
    renderer.autoClear = false;
    host.append(renderer.domElement);
    return { host, renderer, lost: false };
  });
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const uniforms = {
    volume: { value: billows() }, time: { value: 14 }, phase: { value: 0 }, aspect: { value: 1 },
    foreground: { value: false }, portrait: { value: 0 }, steps: { value: 40 },
  };
  const material = new ShaderMaterial({
    uniforms,
    blending: CustomBlending,
    blendSrc: ConstantAlphaFactor,
    blendDst: OneMinusConstantAlphaFactor,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 screen;
      void main() {
        screen = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }`,
    fragmentShader,
  });
  const plane = new Mesh(new PlaneGeometry(2, 2), material);
  plane.frustumCulled = false;
  scene.add(plane);

  let frame = 0, last = 0;
  let elapsed = 0;
  let enabled = false, visible = false;
  let slowFrames = 0, lowPower = false;
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (last && now - last < 32) return;
    const dt = last ? now - last : 0;
    if (!lowPower) {
      slowFrames = dt > 55 ? slowFrames + 1 : 0;
      if (slowFrames >= 8) {
        lowPower = true;
        resize();
        return;
      }
    }
    elapsed += Math.min(dt, 100) * .001;
    wind(elapsed);
    uniforms.phase.value = (uniforms.phase.value + .618034) % 1;
    material.blendAlpha = last ? .24 : 1;
    for (const layer of layers) {
      if (layer.lost) continue;
      const front = layer.host === mist;
      uniforms.time.value = 14 + elapsed * (front ? 2.6 : 1);
      uniforms.foreground.value = front;
      uniforms.aspect.value = layer.aspect;
      uniforms.steps.value = layer.steps;
      layer.renderer.render(scene, camera);
      if (!last && !layer.lost) layer.host.classList.add('rendered');
    }
    last = now;
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    slowFrames = 0;
    if (enabled && visible && !document.hidden && layers.some(layer => !layer.lost)) frame = requestAnimationFrame(tick);
  }
  function resize() {
    const portrait = matchMedia('(max-width: 740px), (max-aspect-ratio: 4/5)').matches;
    uniforms.portrait.value = Number(portrait);
    for (const layer of layers) {
      const { host, renderer } = layer;
      const w = host.clientWidth, h = host.clientHeight;
      const front = host === mist;
      layer.aspect = (front ? .4 : 1) * w / h;
      layer.steps = front ? (lowPower ? 22 : 34) : lowPower ? 30 : portrait ? 42 : 56;
      const pixels = front ? (lowPower ? 17000 : 52000) : lowPower ? 158000 : portrait ? 240000 : 660000;
      const scale = Math.min(devicePixelRatio, Math.sqrt(pixels / (w * h)));
      renderer.setSize(w * scale, h * scale, false);
      if (!enabled) host.classList.remove('rendered');
    }
    sync();
  }
  for (const layer of layers) {
    function fallback() {
      layer.lost = true;
      layer.host.classList.remove('rendered');
      sync();
    }
    layer.renderer.debug.onShaderError = fallback;
    const canvas = layer.renderer.domElement;
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      fallback();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      layer.lost = false;
      resize();
    });
  }
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(sky);
  const observer = new ResizeObserver(resize);
  observer.observe(sky);
  observer.observe(mist);
  resize();
  return { setEnabled(value) { enabled = value; sync(); } };
}
