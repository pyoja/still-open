// 같은 날 태어난 사람들: 같은 엔진을 자동 결정으로 굴린 다른 인생. 곁에서 평생 함께 흐른다.
import { randomName } from "./names";
import { simulateLife, type BirthOptions, type Life } from "./simulate";

export interface Peer { name: string; life: Life }

/** 내 씨앗값에서 이웃 씨앗 n개를 만든다(항상 같은 사람들) */
export function sameDay(seed: number, opts: BirthOptions = {}, n = 4): Peer[] {
  return Array.from({ length: n }, (_, i) => {
    const s = ((seed * 7919 + (i + 1) * 104729) % 2_000_000_000) + 1;
    const life = simulateLife(s, { ...opts, interactive: false, focus: undefined });
    return { name: randomName(s, life.sex), life };
  });
}
