import { describe, expect, it } from "vitest";
import region from "./region.json";
import type { Datum } from "./types";

const by = (id: string) => (region as Datum[]).find((d) => d.id === id)!;
const dist = (id: string) => by(id).values!;

describe("R9 지역: 시·군·구 인구와 출생", () => {
  it("시·군·구 합이 전국 값과 같다(빠진 곳·겹친 곳이 없다)", () => {
    const sum = (id: string) => dist(id).reduce((s, v) => s + v.value, 0);
    expect(sum("region.pop.sigungu")).toBe(by("region.pop.total").value);
    expect(sum("region.births.sigungu")).toBe(by("region.births.total").value);
  });

  it("인구·출생·출산율이 같은 단위 이름을 쓰고 중복이 없다", () => {
    const names = (id: string) => dist(id).map((v) => v.label);
    expect(new Set(names("region.pop.sigungu")).size).toBe(by("region.units.count").value);
    expect(names("region.births.sigungu").sort()).toEqual(names("region.pop.sigungu").sort());
    for (const l of names("region.tfr.sigungu")) expect(names("region.pop.sigungu")).toContain(l);
  });

  it("출생 룰렛이 쓸 대표 지역이 들어 있고 값이 말이 된다", () => {
    const births = Object.fromEntries(dist("region.births.sigungu").map((v) => [v.label, v.value]));
    for (const l of ["서울 강남구", "인천 부평구", "경기 화성시", "경기 수원시 영통구", "경북 울릉군"]) expect(births[l], l).toBeGreaterThan(0);
    for (const v of dist("region.tfr.sigungu")) expect(v.value, v.label).toBeGreaterThan(0.1);
    for (const v of dist("region.tfr.sigungu")) expect(v.value, v.label).toBeLessThan(3);
    expect(by("region.births.total").value).toBeGreaterThan(200_000);
  });

  it("지금 사는 사람과 지금 태어나는 아기의 순서가 다르다(기준이 의미 있다)", () => {
    const topPop = [...dist("region.pop.sigungu")].sort((a, b) => b.value - a.value)[0].label;
    const topBirth = [...dist("region.births.sigungu")].sort((a, b) => b.value - a.value)[0].label;
    expect(topPop.length).toBeGreaterThan(0);
    expect(topBirth).toBe("경기 화성시");
  });
});

import region2 from "./region2.json";
const by2 = (id: string) => (region2 as Datum[]).find((d) => d.id === id)!;

describe("R9 지역 2: 시·도 기대수명·소득·집값·출생성비", () => {
  it("17개 시·도가 모두 있고 같은 순서다", () => {
    for (const id of ["region.life_expectancy.male.sido", "region.life_expectancy.female.sido", "region.household_income.sido", "region.apt_price.sido", "region.sex_ratio.sido"]) {
      expect(by2(id).values!.map((v) => v.label), id).toEqual(["서울", "부산", "대구", "인천", "광주", "대전", "울산", "세종", "경기", "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주"]);
    }
  });

  it("여성이 남성보다 오래 살고, 값이 말이 된다", () => {
    const m = by2("region.life_expectancy.male.sido").values!;
    const f = by2("region.life_expectancy.female.sido").values!;
    m.forEach((v, i) => {
      expect(f[i].value, v.label).toBeGreaterThan(v.value);
      expect(v.value).toBeGreaterThan(70);
      expect(f[i].value).toBeLessThan(95);
    });
  });

  it("소득·집값·출생성비 범위", () => {
    for (const v of by2("region.household_income.sido").values!) expect(v.value, v.label).toBeGreaterThan(4000);
    for (const v of by2("region.household_income.sido").values!) expect(v.value, v.label).toBeLessThan(15000);
    const apt = Object.fromEntries(by2("region.apt_price.sido").values!.map((v) => [v.label, v.value]));
    expect(apt["서울"]).toBeGreaterThan(apt["전남"]);
    for (const v of by2("region.sex_ratio.sido").values!) {
      expect(v.value, v.label).toBeGreaterThan(98);
      expect(v.value, v.label).toBeLessThan(115);
    }
  });
});
