// 추모관 예시 카드: 고정 씨앗값으로 실제 일생 엔진을 돌린 결과. 지어낸 숫자가 아니라 엔진 출력이다.
import { toFinishedLife } from "../records/life-store";
import { simulateLife } from "../life/simulate";

export const EXAMPLE_SEEDS = [11, 207, 3141];

export function exampleLives() {
  return EXAMPLE_SEEDS.map((seed) => {
    const f = toFinishedLife(simulateLife(seed));
    return { seed, name: f.name, region: f.region, deathAge: f.deathAge, title: f.title };
  });
}
