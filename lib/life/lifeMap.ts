// 결말 "인생 지도"(2026-11-18, intent/sixth-play-27.md C9): 태어난 곳과 옮겨 간 곳을 시·도 단위로 이어, 곳마다 몇 해를 살았는지 센다.
// 지금 엔진은 이사를 그리지 않아 대개 한 곳이지만, life.moves에 이사가 생기면 선과 햇수가 저절로 늘어난다.
import type { Life } from "./simulate";

export interface Place { sido: string; years: number }

const sidoOf = (region: string) => region.split(" ")[0];

/** 산 곳을 순서대로(같은 시·도가 이어지면 합친다). 햇수의 합은 사망 나이와 같다 */
export function placesOf(life: Pick<Life, "sido" | "deathAge" | "moves">): Place[] {
  const out: Place[] = [];
  let at = 0;
  let here = life.sido;
  const push = (sido: string, years: number) => {
    if (years <= 0) return;
    const last = out[out.length - 1];
    if (last && last.sido === sido) last.years += years;
    else out.push({ sido, years });
  };
  for (const m of [...life.moves].sort((a, b) => a.age - b.age)) {
    const to = sidoOf(m.to);
    push(here, Math.min(m.age, life.deathAge) - at);
    at = Math.min(Math.max(m.age, at), life.deathAge);
    here = to;
  }
  push(here, life.deathAge - at);
  if (out.length === 0) out.push({ sido: life.sido, years: life.deathAge });
  return out;
}
