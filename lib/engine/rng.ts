// 씨앗값 기반 난수 하나만 쓴다(Math.random 금지). 같은 씨앗값 → 같은 수열 → 같은 인생.
export interface Rng {
  next(): number; // [0, 1)
  chance(p: number): boolean;
  int(min: number, max: number): number; // min 이상 max 이하
  normal(mean: number, sd: number): number;
  pickWeighted<T>(items: readonly T[], weights: readonly number[]): T;
  fork(tag: string): Rng; // 이름이 같으면 항상 같은 하위 난수
}

function hash(seed: number, tag: string): number {
  let h = (seed ^ 0x9e3779b9) >>> 0;
  for (let i = 0; i < tag.length; i++) h = Math.imul(h ^ tag.charCodeAt(i), 0x85ebca6b) >>> 0;
  return (h ^ (h >>> 13)) >>> 0;
}

export function createRng(seed: number): Rng {
  let a = seed >>> 0; // mulberry32
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rng: Rng = {
    next,
    chance: (p) => next() < p,
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    normal: (mean, sd) => {
      const u = 1 - next(); // (0, 1]
      const v = next();
      return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    },
    pickWeighted: (items, weights) => {
      const total = weights.reduce((s, w) => s + w, 0);
      let r = next() * total;
      for (let i = 0; i < items.length; i++) {
        r -= weights[i];
        if (r < 0) return items[i];
      }
      return items[items.length - 1];
    },
    fork: (tag) => createRng(hash(seed, tag)),
  };
  return rng;
}
