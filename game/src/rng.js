// rng.js — deterministic seeded random for painterly textures.
// One job: give every brush stroke the same value on every run, so the
// shop looks identical in the game, in screenshots, and in replays.
export function createSeededRandom(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickFrom(random, list) {
  return list[Math.floor(random() * list.length)];
}

export function rangeRandom(random, min, max) {
  return min + random() * (max - min);
}

// Pre-rolled speckles for dust motes and brush noise: cheap, stable, shared.
export function makeSpeckles(seed, count, width, height) {
  const random = createSeededRandom(seed);
  const dots = [];
  for (let i = 0; i < count; i += 1) {
    dots.push({
      x: random() * width,
      y: random() * height,
      r: 0.6 + random() * 2.2,
      a: 0.05 + random() * 0.22,
      drift: 0.2 + random() * 0.7,
    });
  }
  return dots;
}
