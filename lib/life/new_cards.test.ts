// 7차 플레이 때 더한 카드들이 정해진 나이 안에서, 한 인생에 한 번만, 가족 조건을 지켜 나오는지 지킨다.
import { describe, expect, it } from "vitest";
import { simulateLife } from "./simulate";

const N = process.env.DEEP_TEST ? 1500 : 400;
// id: [시작 나이, 끝 나이, 자녀가 있어야 하는지]. 같은 해에 다른 선택이 있으면 어린 시절 카드는 한두 해 밀릴 수 있다(선택 한 해 한 장 규칙)
const CARDS: Record<string, [number, number, boolean]> = {
  early_fav: [7, 9, false], early_want_dog: [8, 10, false], early_dream: [12, 14, false], early_track: [16, 18, false], early_retake: [19, 21, false],
  l3_c_memoir: [72, 92, true], l3_c_last_words: [78, 98, true], l3_c_kid_wedding: [55, 72, true],
  l3_c_lotto: [40, 80, false], l3_c_move_old: [70, 86, false], l3_c_after_job: [62, 74, false],
};

describe("새 카드(7차 플레이)", () => {
  const seen = new Map<string, number>();
  const bad: string[] = [];
  for (let s = 1; s <= N; s++) {
    const l = simulateLife(s);
    const cnt = new Map<string, number>();
    for (const r of l.rows) for (const x of r.story) {
      const c = x.id ? CARDS[x.id] : undefined;
      if (!x.id || !c) continue;
      cnt.set(x.id, (cnt.get(x.id) ?? 0) + 1);
      seen.set(x.id, (seen.get(x.id) ?? 0) + 1);
      if (r.age < c[0] || r.age > c[1]) bad.push(`${s}:${r.age} ${x.id} 나이 밖`);
      if (c[2] && l.births.length === 0) bad.push(`${s}:${r.age} ${x.id} 자녀 없음`);
    }
    for (const [id, n] of cnt) if (n > 1) bad.push(`${s} ${id} ${n}번`);
  }
  it("정해진 나이 안에서만, 한 인생에 한 번만, 자녀 카드는 자녀가 있을 때만 나온다", () => {
    expect(bad.slice(0, 10)).toEqual([]);
  });
  it("모든 새 카드가 실제로 한 번 이상 나온다(등록 누락 방지)", () => {
    // 재수 카드는 대학 준비 중일 때만 나와 자동 인생에서는 드물어 제외
    const missing = Object.keys(CARDS).filter((id) => id !== "early_retake" && !seen.get(id));
    expect(missing).toEqual([]);
  });
});
