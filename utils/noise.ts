// Simple 2D Pseudo-noise implementation for organic movement
// Based on a simplified permutation table approach

const PERM_SIZE = 256;
const perm = new Uint8Array(PERM_SIZE * 2);

// Initialize permutation table with deterministic randomness for consistent art style
const seed = 12345;
let currentSeed = seed;

function random() {
  const x = Math.sin(currentSeed++) * 10000;
  return x - Math.floor(x);
}

for (let i = 0; i < PERM_SIZE; i++) {
  perm[i] = i;
}

for (let i = PERM_SIZE - 1; i > 0; i--) {
  const j = Math.floor(random() * (i + 1));
  const temp = perm[i];
  perm[i] = perm[j];
  perm[j] = temp;
}

for (let i = 0; i < PERM_SIZE; i++) {
  perm[i + PERM_SIZE] = perm[i];
}

function fade(t: number) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(t: number, a: number, b: number) {
  return a + t * (b - a);
}

function grad(hash: number, x: number, y: number) {
  const h = hash & 15;
  const u = h < 8 ? x : y;
  const v = h < 4 ? y : h === 12 || h === 14 ? x : 0;
  return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
}

export function noise2D(x: number, y: number): number {
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;

  x -= Math.floor(x);
  y -= Math.floor(y);

  const u = fade(x);
  const v = fade(y);

  const A = perm[X] + Y;
  const B = perm[X + 1] + Y;

  return lerp(
    v,
    lerp(u, grad(perm[A], x, y), grad(perm[B], x - 1, y)),
    lerp(u, grad(perm[A + 1], x, y - 1), grad(perm[B + 1], x - 1, y - 1))
  );
}