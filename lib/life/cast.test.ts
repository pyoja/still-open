// 이야기 4단계: 이름 있는 조연과 되돌아봄 줄.
import { describe, expect, it } from "vitest";
import { CAST_ROLES } from "./content/cast";
import { simulateLife } from "./simulate";

const N = 1000;
const lives = Array.from({ length: N }, (_, i) => simulateLife(i + 1));

describe("이름 있는 조연", () => {
  it("같은 씨앗이면 조연 이름이 같다", () => {
    expect(simulateLife(7).cast).toEqual(simulateLife(7).cast);
  });

  it("만난 조연은 한 판 안에서 늘 같은 이름으로 불린다", () => {
    for (const l of lives.slice(0, 200)) {
      for (const c of l.cast) {
        expect(CAST_ROLES).toContain(c.role);
        expect(c.first).toBeLessThanOrEqual(c.last);
        expect(l.rows.some((r) => r.story.some((s) => s.text.includes(c.name)))).toBe(true);
      }
    }
  });

  it("60세 넘게 산 인생의 절반 이상이 조연을 둘 이상 만난다", () => {
    const adults = lives.filter((l) => l.deathAge >= 60);
    const two = adults.filter((l) => l.cast.length >= 2).length / adults.length;
    console.log(`조연 둘 이상: ${(two * 100).toFixed(1)}%`);
    expect(two).toBeGreaterThanOrEqual(0.5);
  });
});

describe("되돌아봄 줄", () => {
  it("되돌아봄 줄에는 지난 일의 나이가 꼬리말로 붙고, 그 나이는 지금보다 앞이다", () => {
    let n = 0;
    for (const l of lives) for (const r of l.rows) for (const s of r.story) {
      if (!s.back) continue;
      n++;
      const m = /^(\d+)세( · |에 )/.exec(s.back);
      expect(m).not.toBeNull();
      expect(Number(m![1])).toBeLessThan(r.age);
      expect(s.back).not.toMatch(/[{}]/);
    }
    console.log(`되돌아봄 줄: 한 판 평균 ${(n / N).toFixed(2)}줄`);
    expect(n / N).toBeGreaterThanOrEqual(1);
  });

  it("돌잡이에서 마이크를 쥔 사람만 마이크 되돌아봄을 겪는다", () => {
    for (const l of lives) {
      const mic = l.rows.find((r) => r.age === 1)?.story.some((s) => s.id === "c1_birthday" && s.variant === 2) ?? false;
      const back = l.rows.some((r) => r.story.some((s) => s.id === "back_dol_mic"));
      if (back) expect(mic).toBe(true);
    }
  });
});
