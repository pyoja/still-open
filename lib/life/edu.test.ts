import { describe, expect, it } from "vitest";
import { bandOf, eduBig, eduSummary, eduIncome, enterLine, csatLine, gradLine, majorLine, MAJORS } from "./edu";
import { simulateLife } from "./simulate";

describe("수능과 대학", () => {
  it("대학에 다닌 인생에는 학력이 남고, 안 다닌 인생에는 없다", () => {
    for (let seed = 1; seed <= 150; seed++) {
      const l = simulateLife(seed);
      const went = l.rows.some((r) => r.status === "college");
      expect(l.edu !== null).toBe(went);
      if (went) expect(l.rows.some((r) => r.edu)).toBe(true);
    }
  });
  it("학교가 높고 학위가 높을수록 소득 배율과 대기업 가중치가 커진다", () => {
    const e = (tier: 0 | 1 | 2 | 3 | 4, degree: 0 | 1 | 2 = 0) => ({ tier, major: "사회" as const, degree });
    expect(eduIncome(e(0))).toBeGreaterThan(eduIncome(e(1)));
    expect(eduIncome(e(1))).toBeGreaterThan(eduIncome(e(3)));
    expect(eduIncome(e(3))).toBeGreaterThan(eduIncome(null));
    expect(eduIncome(e(2, 1))).toBeGreaterThan(eduIncome(e(2, 0)));
    expect(eduBig(e(0))).toBeGreaterThan(eduBig(e(2)));
    expect(eduBig(e(2, 2))).toBeGreaterThan(eduBig(e(2, 0)));
    expect(eduBig(e(3))).toBeGreaterThan(eduBig(null));
  });
  it("점수대는 z가 높을수록 위쪽이다", () => {
    expect(bandOf(2.5)).toBe(0);
    expect(bandOf(1)).toBe(1);
    expect(bandOf(0.6)).toBe(2);
    expect(bandOf(-0.3)).toBe(3);
    expect(bandOf(-2)).toBe(4);
  });
  it("이야기 줄은 변주가 3개 이상이고 가운뎃점이 없다", () => {
    for (const band of [0, 1, 2, 3, 4] as const) {
      const set = new Set(Array.from({ length: 12 }, (_, n) => csatLine(band, "sat", n)));
      expect(set.size).toBeGreaterThanOrEqual(3);
      const set2 = new Set(Array.from({ length: 12 }, (_, n) => enterLine(band, n)));
      expect(set2.size).toBeGreaterThanOrEqual(3);
    }
    expect(new Set(Array.from({ length: 12 }, (_, n) => csatLine(2, "none", n))).size).toBeGreaterThanOrEqual(3);
    for (const m of MAJORS) expect(new Set(Array.from({ length: 12 }, (_, n) => majorLine(m, n))).size).toBeGreaterThanOrEqual(3);
    for (const k of ["work", "master", "phd", "bigco"] as const) {
      const lines = Array.from({ length: 12 }, (_, n) => gradLine(k, n));
      expect(new Set(lines).size).toBeGreaterThanOrEqual(3);
      expect(lines.every((x) => !x.includes("·"))).toBe(true);
    }
  });
});

describe("최종 학력 한 줄", () => {
  it("학력별 표기", () => {
    expect(eduSummary(null)).toBe("고졸");
    expect(eduSummary({ tier: 4, major: "사회", degree: 0 })).toBe("전문대 졸업");
    expect(eduSummary({ tier: 0, major: "공학", degree: 1 })).toBe("SKY 석사");
    expect(eduSummary({ tier: 2, major: "인문", degree: 0 })).toBe("수도권 학사");
  });
});
