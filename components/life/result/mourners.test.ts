import { describe, expect, it } from "vitest";
import { simulateLife } from "@/lib/life/simulate";
import { mourners } from "./EndingPixels";

describe("장례에 온 사람(6차 C21)", () => {
  const lives = Array.from({ length: 200 }, (_, i) => simulateLife(i + 1));
  it("관계 표시는 4글자 이하이고, 부모님 표시는 사망 나이에 따라 갈린다", () => {
    let goneP = 0, alive = 0;
    for (const l of lives) {
      const m = mourners(l);
      for (const p of m) expect(p.label.length).toBeLessThanOrEqual(4);
      const mo = m.find((p) => p.key === "mother")!;
      if (mo.gone) goneP++; else alive++;
      if (l.deathAge >= 100) expect(mo.gone).toBe(true);
    }
    expect(goneP).toBeGreaterThan(0);
    expect(alive).toBeGreaterThan(0);
  });
});
