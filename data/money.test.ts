import { describe, expect, it } from "vitest";
import money from "./money.json";
import type { Datum } from "./types";

const M = money as Datum[];
const get = (id: string) => {
  const d = M.find((x) => x.id === id);
  if (!d) throw new Error("없음: " + id);
  return d;
};
const val = (id: string, label: string) => get(id).values!.find((v) => v.label === label)!.value;
const sum = (id: string) => get(id).values!.reduce((s, v) => s + v.value, 0);

describe("R14 집", () => {
  it("주택 소유율은 젊을수록 낮고 중년 이후 40%대다", () => {
    const own = get("money.homeownership.by_age").values!;
    expect(own).toHaveLength(12);
    expect(own[0].value).toBeLessThan(10);
    expect(own[3].value).toBeGreaterThan(own[1].value);
    expect(own[6].value).toBeGreaterThan(35);
    expect(own.every((v) => v.value > 0 && v.value < 100)).toBe(true);
  });

  it("소유 건수 구성과 점유 형태 분포 합이 100%다", () => {
    expect(Math.abs(sum("money.homeownership.count.dist") - 100)).toBeLessThanOrEqual(0.2);
    expect(get("money.homeownership.count.dist").values![0].value).toBeGreaterThan(70);
    for (const id of ["money.tenure.dist", "money.tenure.dist.low", "money.tenure.dist.mid", "money.tenure.dist.high"])
      expect(Math.abs(sum(id) - 100), id).toBeLessThanOrEqual(0.5);
  });

  it("소득이 높을수록 자가 비중이 크다", () => {
    expect(val("money.tenure.dist.high", "자가")).toBeGreaterThan(val("money.tenure.dist.mid", "자가"));
    expect(val("money.tenure.dist.mid", "자가")).toBeGreaterThan(val("money.tenure.dist.low", "자가"));
  });

  it("주택보급률은 시·도 16곳 이상이고 서울이 100%를 밑돈다", () => {
    expect(get("money.housing_supply.sido").values!.length).toBeGreaterThanOrEqual(16);
    expect(val("money.housing_supply.sido", "서울")).toBeLessThan(100);
  });
});

describe("R14 돈", () => {
  it("평균 자산은 50대가 가장 많고 평균이 중앙값보다 크다", () => {
    const avg = get("money.asset.avg.by_age").values!;
    const med = get("money.asset.median.by_age").values!;
    expect([...avg].sort((a, b) => b.value - a.value)[0].label).toBe("50~59세");
    avg.forEach((v, i) => expect(v.value).toBeGreaterThan(med[i].value));
    expect(get("money.asset.avg.all").value!).toBeGreaterThan(get("money.asset.median.all").value!);
  });

  it("부채는 40대가 가장 많고 보유율은 0~100%다", () => {
    expect([...get("money.debt.avg.by_age").values!].sort((a, b) => b.value - a.value)[0].label).toBe("40~49세");
    for (const v of get("money.debt.holding_rate.by_age").values!) {
      expect(v.value).toBeGreaterThan(0);
      expect(v.value).toBeLessThan(100);
    }
  });

  it("가구 소득 구간 분포 합이 100%다", () => {
    expect(Math.abs(sum("money.household_income.dist") - 100)).toBeLessThanOrEqual(0.5);
    expect(get("money.household_income.dist").values).toHaveLength(6);
  });

  it("예금 금리와 물가 상승률이 말이 되는 범위다", () => {
    const dep = get("money.deposit_rate.annual").values!;
    expect(dep.length).toBeGreaterThanOrEqual(10);
    for (const v of dep) {
      expect(v.value).toBeGreaterThan(0);
      expect(v.value).toBeLessThan(8);
    }
    const inf = get("money.inflation.annual").values!;
    expect(inf).toHaveLength(10);
    for (const v of inf) {
      expect(v.value).toBeGreaterThan(-1);
      expect(v.value).toBeLessThan(10);
    }
    expect(val("money.inflation.annual", "2022년")).toBeGreaterThan(4);
    const cpi = get("money.cpi.2020base").values!;
    expect(cpi.find((v) => v.label === "2020년")!.value).toBe(100);
  });
});
