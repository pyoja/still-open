import { describe, expect, it } from "vitest";
import { exampleLives } from "./examples";
import { PROVINCES, provinceShares, sampleBirth } from "./provinces";

describe("시·도 17칸", () => {
  it("17곳이고 칸이 겹치지 않는다", () => {
    expect(PROVINCES).toHaveLength(17);
    expect(new Set(PROVINCES.map((p) => `${p.row},${p.col}`)).size).toBe(17);
  });
  it("출생 비중의 합이 100%다(빠진 시·군·구 없음)", () => {
    const sum = provinceShares().reduce((s, p) => s + p.pct, 0);
    expect(sum).toBeCloseTo(100, 5);
  });
  it("경기가 서울보다 많다", () => {
    const m = Object.fromEntries(provinceShares().map((p) => [p.name, p.pct]));
    expect(m["경기"]).toBeGreaterThan(m["서울"]);
  });
  it("출생신고서 값은 씨앗값이 같으면 같다", () => {
    expect(sampleBirth(5)).toEqual(sampleBirth(5));
    expect(sampleBirth(5).region.length).toBeGreaterThan(0);
  });
});

describe("추모관 예시", () => {
  it("같은 결과를 매번 내고 세 명이다", () => {
    const a = exampleLives();
    expect(a).toHaveLength(3);
    expect(exampleLives()).toEqual(a);
    for (const l of a) expect(l.deathAge).toBeGreaterThan(0);
  });
});
