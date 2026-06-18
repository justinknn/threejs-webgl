import * as THREE from 'three';

const perm = new Uint8Array(512);
const grad3 = [
  [1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0],
  [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
  [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1],
];

function fade(t) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a, b, t) {
  return a + t * (b - a);
}

function dot2(g, x, y) {
  return g[0] * x + g[1] * y;
}

(function init() {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
})();

export function noise2D(x, y) {
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;
  x -= Math.floor(x);
  y -= Math.floor(y);
  const u = fade(x);
  const v = fade(y);
  const aa = perm[X] + Y;
  const ab = perm[X + 1] + Y;
  const g00 = grad3[perm[aa] % 12];
  const g10 = grad3[perm[ab] % 12];
  const g01 = grad3[perm[aa + 1] % 12];
  const g11 = grad3[perm[ab + 1] % 12];
  return lerp(
    lerp(dot2(g00, x, y), dot2(g10, x - 1, y), u),
    lerp(dot2(g01, x, y - 1), dot2(g11, x - 1, y - 1), u),
    v,
  );
}

export function fbm(x, y, octaves = 4) {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  for (let i = 0; i < octaves; i++) {
    value += amplitude * noise2D(x * frequency, y * frequency);
    amplitude *= 0.5;
    frequency *= 2;
  }
  return value;
}

export function getTerrainHeight(x, z) {
  const scale = 0.025;
  let h = fbm(x * scale, z * scale, 5) * 8;
  h += fbm(x * scale * 2.5 + 100, z * scale * 2.5, 3) * 3;
  const riverDist = Math.abs(x + 2);
  const riverValley = Math.exp(-riverDist * riverDist * 0.008) * -3;
  h += riverValley;
  const caveArea = Math.hypot(x - 35, z + 25);
  if (caveArea < 12) h = Math.min(h, -1.5 + caveArea * 0.1);
  return Math.max(h, -2);
}

export function isInRiver(x, z) {
  return Math.abs(x + 2) < 5 && Math.abs(z) < 80;
}

export function isWalkable(x, z) {
  const h = getTerrainHeight(x, z);
  if (isInRiver(x, z) && h < -0.5) return false;
  return true;
}
