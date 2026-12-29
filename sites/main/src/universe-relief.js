import { BufferGeometry, Group, Mesh, PlaneGeometry, ShaderMaterial, Texture } from 'three';

// 正投影沿用原图的 1200 × 800 坐标。各层用椭圆抛物面描述正面起伏。
// 名称、中心 x/y、横纵半径、顶点深度、从顶点到边缘的落差。
const surfaces = [
  ['planet', 565, 565, 325, 239, 197, 220],
  ['easel', 348, 352, 125, 155, 4, 15],
  ['backpack', 453, 296, 66, 108, 70, 30],
  ['reader', 561, 286, 132, 177, 98, 52],
  ['reader', 599, 140, 77, 95, 125, 36],
  ['fox', 754, 287, 115, 129, 88, 35],
  ['fox', 825, 378, 68, 62, 59, 26],
  ['book', 612, 320, 72, 39, 141, 47],
  ['boots', 563, 534, 59, 122, 230, 75],
  ['boots', 619, 506, 47, 115, 221, 70],
  ['flower', 731, 507, 44, 71, 184, 55],
];

// 这三件悬空物体四周均为透明像素，可以单独绕各自的中心移动。
const islands = [
  { name: 'star', bounds: [665, 0, 760, 105], center: [713, 48, 196] },
  { name: 'blueMoon', bounds: [785, 80, 845, 150], center: [810, 112, -173], radius: 23 },
  { name: 'sandMoon', bounds: [750, 120, 785, 165], center: [772, 145, -65], radius: 15 },
];

function floatingObject({ name, bounds, center, radius }, material) {
  const [left, top, right, bottom] = bounds;
  const [cx, cy, z] = center;
  const w = right - left, h = bottom - top;
  const geometry = new PlaneGeometry(w, h, w / 5, h / 5);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = left + w / 2 + position.getX(i) - cx;
    const y = cy - top - h / 2 + position.getY(i);
    const depth = radius ? Math.sqrt(Math.max(0, radius ** 2 - x * x - y * y))
      : 20 - .45 * (Math.abs(x) + Math.abs(y));
    position.setXYZ(i, x, y, depth);
    uv.setXY(i, (x + cx) / 1200, 1 - (cy - y) / 800);
  }
  const object = new Mesh(geometry, material);
  object.name = name;
  object.position.set(cx - 600, 400 - cy, z);
  return object;
}

function buildLayers(material) {
  const group = new Group();
  group.scale.setScalar(1 / 800);
  const steps = 160;
  const grid = new PlaneGeometry(800, 800, steps, steps);
  const { position, uv } = grid.attributes;
  const layers = new Map();
  function layer(name) {
    if (!layers.has(name)) layers.set(name, []);
    return layers.get(name);
  }

  // 同一网格点只取最靠前的表面。相邻物体共享接缝的三维坐标，
  // 转动时书仍在手中，靴子和画架不会脱离星球。
  for (let i = 0; i < position.count; i++) {
    const x = 600 + position.getX(i);
    const y = 400 - position.getY(i);
    let front = -Infinity;
    let name;
    for (const [part, cx, cy, rx, ry, top, drop] of surfaces) {
      const depth = top - drop * (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2);
      if (depth > front) { front = depth; name = part; }
    }
    position.setZ(i, front);
    uv.setX(i, x / 1200);
    if (x === 1000 || y === 800) continue;
    if (islands.some(({ bounds: [left, top, right, bottom] }) =>
      x >= left && x < right && y >= top && y < bottom)) continue;
    const next = i + steps + 1;
    layer(name).push(i, next, i + 1, next, next + 1, i + 1);
  }

  for (const [name, indices] of layers) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', position);
    geometry.setAttribute('uv', uv);
    geometry.setIndex(indices);
    const object = new Mesh(geometry, material);
    object.name = name;
    group.add(object);
  }
  for (const island of islands) group.add(floatingObject(island, material));
  return group;
}

export function createRelief(image) {
  const texture = new Texture(image);
  const material = new ShaderMaterial({
    uniforms: { poster: { value: texture }, night: { value: 0 } },
    alphaToCoverage: true,
    vertexShader: `
      varying vec2 coords;
      void main() {
        coords = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform sampler2D poster;
      uniform float night;
      varying vec2 coords;
      void main() {
        vec4 pixel = texture2D(poster, coords, -.4);
        if (pixel.a < .15) discard;
        float grey = dot(pixel.rgb, vec3(.213, .715, .072));
        vec3 color = mix(vec3(grey), pixel.rgb, mix(.78, .66, night));
        gl_FragColor = vec4(mix(color, color * .8964 - .04, night), pixel.a);
      }`,
  });
  const group = buildLayers(material);
  const star = group.getObjectByName('star');
  const blue = group.getObjectByName('blueMoon');
  const sand = group.getObjectByName('sandMoon');
  return {
    group, star, texture,
    update(time, pointer, night, effects) {
      material.uniforms.night.value = night;
      group.rotation.y = pointer.x * .095 + .017 * Math.sin(time * .48)
        + .039 * (effects.tibi - effects.huahai);
      group.rotation.x = -.055 * pointer.y + .011 * Math.sin(time * .61) - .035 * effects.movebits;
      star.position.y = 352 + 7 * Math.sin(time * 1.1);
      star.rotation.y = .3 * Math.sin(time * .75);
      blue.position.x = 210 + 13 * Math.sin(time * .54);
      blue.position.y = 288 + 8 * Math.cos(time * .54);
      sand.position.x = 172 - 7 * Math.sin(time * .8);
      sand.position.y = 255 - 5 * Math.cos(time * .8);
    },
  };
}
