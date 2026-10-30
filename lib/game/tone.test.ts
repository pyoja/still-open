import { describe, expect, it } from "vitest";
import { CARDS } from "../cards/cards";
import { chipTone } from "./tone";

describe("칩 색", () => {
  it("올라가면 좋은 말은 ▲가 초록, 올라가면 나쁜 말은 ▲가 빨강", () => {
    expect(chipTone("매출 ▲")).toBe("good");
    expect(chipTone("체력 ▼▼")).toBe("bad");
    expect(chipTone("비용 ▲")).toBe("bad");
    expect(chipTone("빚 ▼")).toBe("good");
    expect(chipTone("이전 비용 ▲")).toBe("bad");
    expect(chipTone("변화 없음")).toBe("neutral");
  });

  it("카드 칩의 ▲▼ 방향이 실제 효과와 모순되지 않는다(통장·매출·체력)", () => {
    const sign = (chip: string) => (chip.includes("▲") ? 1 : -1);
    for (const c of CARDS)
      for (const x of c.choices)
        for (const chip of x.chips) {
          if (!/[▲▼]/.test(chip)) continue;
          const m = /^(통장|체력)/.exec(chip);
          if (!m) continue;
          const v = m[1] === "통장" ? x.effect.cash : x.effect.stamina;
          if (v === undefined || v === 0) continue;
          expect(Math.sign(v), `${c.id} / ${x.label} / ${chip}`).toBe(sign(chip));
        }
  });
});
