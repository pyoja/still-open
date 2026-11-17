import { describe, expect, it } from "vitest";
import { createRng } from "@/lib/engine/rng";
import { causeKind, deathLines } from "./cause";
import { simulateLife } from "./simulate";

describe("6차 플레이 1단계(글과 화면)", () => {
  it("신경계 질환 마지막 장면에는 뇌혈관 질환이라는 말이 없다", () => {
    expect(causeKind("신경계 질환", 70)).toBe("nerve");
    for (let s = 1; s <= 30; s++) {
      const [a, b] = deathLines("신경계 질환", 70, createRng(s));
      expect(a + b).not.toContain("뇌혈관");
    }
  });
  it("폐업 줄에는 폐업 이유가 들어가고 '흔한 다음 길'은 없다", () => {
    let closed = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const life = simulateLife(seed);
      for (const r of life.rows) for (const s of r.story) {
        if (s.id === "shop_close" && s.text.startsWith("가게가 문을 닫았습니다")) { closed++; expect(s.text).toContain("폐업 이유"); expect(s.text).not.toContain("흔한 다음 길"); }
      }
    }
    expect(closed).toBeGreaterThan(0);
  });
});
