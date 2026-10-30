import { describe, expect, it } from "vitest";
import { dist } from "../engine/data";
import { compareHometowns, hometown } from "./hometown";

describe("고향 카드 계산", () => {
  it("인구 1위 곳은 순위 1이고 252곳 중이다", () => {
    const top = [...dist("region.pop.sigungu")].sort((a, b) => b.value - a.value)[0];
    const h = hometown(top.label);
    expect(h.rank).toBe(1);
    expect(h.of).toBe(252);
    expect(h.pop.value).toBe(top.value);
  });

  it("화성시: 출생아·점유율·출산율이 자료와 맞는다", () => {
    const h = hometown("경기 화성시");
    expect(h.births).toBe(8012);
    expect(h.birthShare).toBeGreaterThan(3);
    expect(h.birthShare).toBeLessThan(3.3);
    expect(h.tfr.value).toBeCloseTo(1.091, 3);
    expect(h.sido).toBe("경기");
  });

  it("모든 숫자에 출처 id가 있고 전국 값과 짝이다", () => {
    const h = hometown("경북 영양군");
    for (const p of [h.pop, h.tfr, h.lifeExpectancyMale, h.lifeExpectancyFemale, h.income, h.aptPrice]) {
      expect(p.id).toMatch(/\./);
      expect(Number.isFinite(p.value) && Number.isFinite(p.national)).toBe(true);
    }
    expect(h.rank).toBeGreaterThan(200);
  });

  it("인구 대비 출생아 지수는 100이 전국 평균이고 곳마다 다르다", () => {
    const all = dist("region.pop.sigungu").map((d) => hometown(d.label).birthRateIndex);
    expect(Math.min(...all)).toBeLessThan(100);
    expect(Math.max(...all)).toBeGreaterThan(100);
  });

  it("태어난 곳과 사는 곳이 같으면 비교가 없고, 다르면 배율을 준다", () => {
    expect(compareHometowns("경기 화성시", "경기 화성시")).toBeNull();
    const c = compareHometowns("경북 영양군", "서울 강남구")!;
    expect(c.aptPriceRatio).toBeGreaterThan(1);
    expect(c.popRatio).toBeGreaterThan(1);
  });

  it("없는 곳은 오류", () => {
    expect(() => hometown("없는 시")).toThrow();
  });
});
