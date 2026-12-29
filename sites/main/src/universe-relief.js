import { Mesh, PlaneGeometry, ShaderMaterial, Texture } from 'three';

// 在 1254 × 1254 插画的正面标出各曲面。中心 x/y、半径 x/y、顶点深度、边缘落差。
const surfaces = [
  [607, 818, 458, 432, 268, 271], // 星球
  [248, 650, 111, 135, 153, 45], // 画架
  [340, 475, 96, 164, 83, 44],   // 背包
  [529, 490, 191, 223, 186, 77], // 衬衫
  [594, 187, 147, 165, 212, 72], // 头
  [799, 373, 176, 162, 203, 62], // 藏狐
  [804, 566, 112, 135, 177, 57],
  [964, 590, 82, 90, 93, 38],    // 尾巴
  [610, 543, 157, 78, 269, 48],  // 书
  [519, 830, 102, 255, 341, 79], // 双腿与靴子
  [658, 806, 82, 250, 322, 76],
];

function reliefGeometry() {
  const grid = new PlaneGeometry(1, 1, 160, 160);
  const { position } = grid.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = (.5 + position.getX(i)) * 1254;
    const y = (.5 - position.getY(i)) * 1254;
    // 共用一张连续曲面，手指、书脊和草坡即使转动也不会裂开。
    let front = 0;
    for (const [cx, cy, rx, ry, top, drop] of surfaces) {
      front = Math.max(front, top - drop * (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
    }
    position.setZ(i, front / 1254);
  }
  grid.computeVertexNormals();
  return grid;
}

export function createRelief(image) {
  const texture = new Texture(image);
  texture.premultiplyAlpha = true;
  texture.needsUpdate = true;
  const material = new ShaderMaterial({
    uniforms: { poster: { value: texture }, night: { value: false } },
    vertexShader: `
      varying vec2 coords;
      varying float bounce;
      void main() {
        coords = uv;
        // 原画已包含主光，只补转动时受光面的变化。
        vec3 sun = normalize(vec3(-.54, .815, .255));
        bounce = dot(normalMatrix * normal - normal, sun);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform sampler2D poster;
      uniform bool night;
      varying vec2 coords;
      varying float bounce;
      void main() {
        vec4 pixel = texture2D(poster, coords, -.4);
        if (pixel.a < .004) discard;
        vec2 p = vec2(coords.x, 1. - coords.y);
        vec3 color = pixel.rgb / pixel.a;
        if (night) {
          float page = length((p - vec2(.51, .41)) / vec2(.20, .14));
          float reader = length((p - vec2(.53, .36)) / vec2(.34, .36));
          color = mix(color, vec3(1., .68, .23), .25 * (1. - smoothstep(.0, 1., page)));
          color = mix(color, vec3(1., .99, .79), .45 * (1. - smoothstep(.0, .52, page)));
          color = mix(color, vec3(.08, .18, .38), .62 * smoothstep(.18, 1.32, reader));
        } else {
          color = mix(vec3(dot(color, vec3(.213, .715, .072))), color, .84);
          float haze = clamp((p.y - .14 * p.x - .624) / .376, 0., 1.);
          color = mix(color, vec3(.75, .87, 1.), .5 * haze);
        }
        gl_FragColor = vec4(clamp(color + bounce * .32, 0., 1.) * pixel.a, pixel.a);
      }`,
  });
  return new Mesh(reliefGeometry(), material);
}
