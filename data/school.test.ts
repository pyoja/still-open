import { describe, expect, it } from "vitest";
import school from "./school.json";
import type { Datum } from "./types";

const get = (id: string) => {
  const d = (school as Datum[]).find((x) => x.id === id);
  if (!d) throw new Error("없음: " + id);
  return d;
};

describe("R11 학교·사교육·군 복무", () => {
  it("사교육은 초등이 가장 많이 받고 고등이 가장 비싸다", () => {
    const p = get("school.tutoring.participation").values!;
    expect(p[0].value).toBeGreaterThan(p[2].value);
    const c = get("school.tutoring.monthly_cost").values!;
    expect(c[2].value).toBeGreaterThan(c[0].value);
    expect(get("school.tutoring.participation.avg").value).toBeGreaterThan(50);
  });

  it("소득이 높을수록 사교육비가 커지고, 소득 구간 비중의 합이 100%다", () => {
    const by = get("school.tutoring.monthly_cost.by_income").values!;
    for (let i = 1; i < by.length; i++) expect(by[i].value, by[i].label).toBeGreaterThan(by[i - 1].value);
    const dist = get("school.household_income.dist").values!;
    expect(dist).toHaveLength(8);
    expect(Math.abs(dist.reduce((s, v) => s + v.value, 0) - 100)).toBeLessThanOrEqual(0.2);
  });

  it("서울이 읍·면보다 사교육비가 크다", () => {
    const a = Object.fromEntries(get("school.tutoring.monthly_cost.by_area").values!.map((v) => [v.label, v.value]));
    expect(a["서울"]).toBeGreaterThan(a["읍·면 지역"]);
  });

  it("군 복무 기간과 입영 신체등급", () => {
    const m = Object.fromEntries(get("military.service_months").values!.map((v) => [v.label, v.value]));
    expect(m["육군·해병대"]).toBe(18);
    expect(m["공군"]).toBeGreaterThan(m["해군"]);
    expect(Math.abs(get("military.enlistee_grade.dist").values!.reduce((s, v) => s + v.value, 0) - 100)).toBeLessThanOrEqual(1);
    expect(get("military.active_enlistees").value).toBeGreaterThan(50000);
  });

  it("학교폭력 피해응답률은 초등이 가장 높다(기사 인용 C등급)", () => {
    const v = get("school.violence.victim_rate");
    expect(v.grade).toBe("C");
    expect(v.values![0].value).toBeGreaterThan(v.values![2].value);
  });
});
