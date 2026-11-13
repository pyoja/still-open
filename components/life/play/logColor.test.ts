import { describe, expect, it } from "vitest";
import { colorFlags, rawColor } from "./logColor";

const L = (text: string, tone: "good" | "bad" | "plain" = "plain", cash?: number) => ({ text, tone, cash });

describe("인생 기록 색 규칙", () => {
  it("평범한 줄은 좋은 톤이어도 색이 없다", () => {
    expect(rawColor(L("더위가 조금 풀렸습니다.", "good"))).toBeNull();
    expect(rawColor(L("월급날이라 통장이 잠깐 불었습니다.", "good", 250))).toBeNull();
  });
  it("슬픈 일상(퇴사 쪽지)은 좋은 톤이어도 초록이 되지 않는다", () => {
    expect(rawColor(L("옆자리 동료가 쪽지를 남기고 퇴사했습니다.", "good"))).toBeNull();
  });
  it("특별한 날은 칠한다: 결혼 초록, 이혼 빨강, 큰 돈", () => {
    expect(rawColor(L("결혼식을 올렸습니다.", "good"))).toBe("good");
    expect(rawColor(L("이혼했습니다.", "bad"))).toBe("bad");
    expect(rawColor(L("목돈이 들어왔습니다.", "good", 5000))).toBe("good");
  });
  it("사별이 좋은 톤으로 잘못 붙어 있어도 빨강", () => {
    expect(rawColor(L("배우자와 사별했습니다.", "good"))).toBe("bad");
  });
  it("특별한 줄이 연달아 와도 연속 색 줄이 없고, 10줄에 2줄을 넘지 않는다", () => {
    const lines = Array.from({ length: 12 }, (_, i) => L(i % 2 ? "첫 직장에 합격했습니다." : "결혼식을 올렸습니다.", "good"));
    const f = colorFlags(lines);
    for (let i = 1; i < f.length; i++) expect(f[i] && f[i - 1]).toBeFalsy();
    for (let i = 0; i + 10 <= f.length; i++) expect(f.slice(i, i + 10).filter(Boolean).length).toBeLessThanOrEqual(2);
    expect(f.filter(Boolean).length).toBeGreaterThan(0);
  });
  it("사망 줄은 규칙과 상관없이 칠한다", () => {
    const f = colorFlags([L("결혼식을 올렸습니다.", "good"), L("세상을 떠났습니다.", "bad")]);
    expect(f[1]).toBe("bad");
  });
  it("고른 줄(pick)은 색 계산에서 건너뛴다", () => {
    const f = colorFlags([L("결혼식을 올렸습니다.", "good"), { ...L("결정: 한다"), pick: true }, L("첫 직장에 합격했습니다.", "good")]);
    expect(f).toEqual(["good", null, null]);
  });
});
