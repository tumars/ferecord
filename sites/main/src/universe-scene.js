import { OrthographicCamera, Scene, Vector2, WebGLRenderer } from 'three';
import { createRelief } from './universe-relief.js';
export { createClouds } from './cloud-volume.js';

export function createUniverse(root) {
  const host = root.querySelector('.scene-backdrop');
  const sky = root.querySelector('.sky');
  const flight = root.querySelector('.flight');
  const scene = new Scene();
  const camera = new OrthographicCamera(-.5, .5, .5, -.5, .1, 10);
  camera.position.z = 2;
  const relief = createRelief(root.querySelector('.planet img'));
  scene.add(relief);
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.debug.onShaderError = () => {
    lost = true;
    root.dataset.sceneState = 'fallback';
  };
  host.append(renderer.domElement);

  const current = new Vector2();
  const target = new Vector2();
  let frame = 0;
  let last = 0;
  let lost = false;

  function draw() {
    const { x, y } = current;
    // 远云向后退，近处的纸飞机移动最多。人物和星球围绕共同的中心转动。
    sky.style.setProperty('--far-x', -5 * x + 'px');
    sky.style.setProperty('--far-y', -3 * y + 'px');
    flight.style.setProperty('--near-x', 10 * x + 'px');
    flight.style.setProperty('--near-y', 6 * y + 'px');
    // 对应书脊和草根所在曲面的深度，正交投影中位移约为深度乘以转角。
    const size = host.clientWidth;
    host.parentElement.style.setProperty('--page-x', size * .0095 * x + 'px');
    host.parentElement.style.setProperty('--page-y', size * .0055 * y + 'px');
    host.parentElement.style.setProperty('--grass-x', size * .0035 * x + 'px');
    host.parentElement.style.setProperty('--grass-y', size * .002 * y + 'px');
    if (lost) return;
    relief.material.uniforms.night.value = document.documentElement.dataset.theme === 'night';
    relief.rotation.set(y * .026, x * .045, 0);
    renderer.render(scene, camera);
    if (!lost) root.dataset.sceneState = 'ready';
  }

  function step(now) {
    const elapsed = last ? now - last : 16;
    last = now;
    current.lerp(target, 1 - Math.exp(-elapsed / 100));
    if (current.distanceTo(target) < .001) current.copy(target);
    draw();
    frame = current.equals(target) ? 0 : requestAnimationFrame(step);
  }

  function move(event) {
    if (lost) return;
    if (event) {
      const box = host.getBoundingClientRect();
      target.set(2 * (event.clientX - box.left) / box.width - 1,
        2 * (event.clientY - box.top) / box.height - 1).clampScalar(-1, 1);
    } else target.set(0, 0);
    if (!frame && !current.equals(target)) {
      last = 0;
      frame = requestAnimationFrame(step);
    }
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    current.set(0, 0);
    target.set(0, 0);
    draw();
  }

  function resize() {
    const size = Math.round(host.clientWidth * Math.min(Math.max(devicePixelRatio, 1.5), 2));
    renderer.setSize(size, size, false);
    draw();
  }

  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    lost = true;
    reset();
    root.dataset.sceneState = 'fallback';
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    lost = false;
    resize();
  });
  new ResizeObserver(resize).observe(host);
  return { move, reset, refresh: draw };
}
