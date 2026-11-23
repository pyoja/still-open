// 두 번째 걸음마 결정 풀(11차 N1). 정적 검사와 소규모 표본 검사.
import { describe, expect, it } from "vitest";
import { TODDLER_CHOICES, TODDLER_POOL_SIZE } from "./content/toddler_pool";
import { simulateLife } from "./simulate";

describe("두 번째 걸음마 결정 풀", () => {
  it("카드마다 풀 번호가 겹치지 않고 풀 크기와 같은 수다", () => {
    const idx = TODDLER_CHOICES.map((c) => c.when?.early2);
    expect(idx.every((i) => i !== undefined && i >= 0 && i < TODDLER_POOL_SIZE)).toBe(true);
    expect(new Set(idx).size).toBe(TODDLER_CHOICES.length);
    expect(TODDLER_CHOICES.length).toBe(TODDLER_POOL_SIZE);
    for (const c of TODDLER_CHOICES) {
      expect(c.at, c.id).toBeGreaterThanOrEqual(1);
      expect(c.at, c.id).toBeLessThanOrEqual(6);
      expect(c.major, c.id).toBeFalsy();
    }
  });

  it("한 사람에게는 한 장만 나오고, 여러 장이 퍼진다(씨앗 1~150)", () => {
    const ids = new Set(TODDLER_CHOICES.map((c) => c.id));
    const seen = new Map<string, number>();
    for (let s = 1; s <= 150; s++) {
      const l = simulateLife(s);
      const got = new Set(l.rows.filter((r) => r.age <= 8).flatMap((r) => r.story).map((x) => x.id).filter((id): id is string => !!id && ids.has(id)));
      expect(got.size, `seed ${s}`).toBeLessThanOrEqual(1);
      for (const id of got) seen.set(id, (seen.get(id) ?? 0) + 1);
    }
    expect(seen.size).toBeGreaterThanOrEqual(4);
  });

  it("미뤄져도 카드마다 정한 나이 범위를 넘지 않는다(씨앗 1~150)", () => {
    const by = new Map(TODDLER_CHOICES.map((c) => [c.id, c]));
    for (let s = 1; s <= 150; s++) {
      for (const r of simulateLife(s).rows) {
        for (const x of r.story) {
          const c = x.id ? by.get(x.id) : undefined;
          if (c?.ages) expect(r.age, `seed ${s} ${c.id}`).toBeLessThanOrEqual(c.ages[1]);
        }
      }
    }
  });

  it("걸음마 결정을 받은 사람은 첫걸음 줄을 따로 받지 않는다(씨앗 1~300)", () => {
    let walk = 0, step = 0;
    for (let s = 1; s <= 300; s++) {
      const ids = simulateLife(s).rows.flatMap((r) => r.story.map((x) => x.id));
      const a = ids.includes("toddler_walk"), b = ids.includes("c1_first_step");
      expect(a && b, `seed ${s}`).toBe(false);
      if (a) walk++;
      if (b) step++;
    }
    expect(walk).toBeGreaterThan(0);
    expect(step).toBeGreaterThan(0);
  });
});
