// 해마다 카드를 뽑는다. 뽑기는 선택과 무관하다 — 같은 씨앗값이면 어떤 선택을 해도 같은 해에 같은 카드가 나온다
// ("이 선택이 없었다면"을 같은 씨앗으로 다시 굴려 비교하기 위해).
import type { Rng } from "../engine/rng";
import type { Path } from "../engine/params";
import { CARDS, type Card } from "./cards";

export const P_CARD = 1; // 해마다 한 장(한 판이 너무 짧지 않게: 70%일 때 중앙값 약 3분, 1.0이면 약 4분)

export function drawCard(rng: Rng, path: Path, used: ReadonlySet<string>, year = 1): Card | null {
  if (!rng.chance(P_CARD)) return null;
  const pool = CARDS.filter((c) => c.paths.includes(path) && !used.has(c.id) && (c.minYear ?? 1) <= year);
  if (pool.length === 0) return null;
  return pool[rng.int(0, pool.length - 1)];
}
