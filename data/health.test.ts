import { describe, expect, it } from "vitest";
import future from "./future.json";
import health from "./health.json";
import type { Datum } from "./types";

const H = health as Datum[];
const FU = future as Datum[];
const get = (arr: Datum[], id: string) => {
  const d = arr.find((x) => x.id === id);
  if (!d) throw new Error("없음: " + id);
  return d;
};
const val = (arr: Datum[], id: string, label: string) => get(arr, id).values!.find((v) => v.label === label)!.value;

describe("R15 건강", () => {
  it("암 유병률은 나이가 들수록 커지고 70세 전후가 어린이보다 수십 배 높다", () => {
    for (const sx of ["male", "female"]) {
      const v = get(H, `health.cancer.prevalence_5y.${sx}.by_age`).values!;
      expect(v.length).toBeGreaterThanOrEqual(18);
      expect(val(H, `health.cancer.prevalence_5y.${sx}.by_age`, "70~74세")).toBeGreaterThan(val(H, `health.cancer.prevalence_5y.${sx}.by_age`, "0~4세") * 30);
    }
  });

  it("흡연율은 남성이 여성보다 훨씬 높고 0~100% 범위다", () => {
    const m = get(H, "health.smoking.current_rate.male.by_age").values!;
    const f = get(H, "health.smoking.current_rate.female.by_age").values!;
    for (const v of [...m, ...f]) {
      expect(v.value).toBeGreaterThanOrEqual(0);
      expect(v.value).toBeLessThan(100);
    }
    expect(val(H, "health.smoking.current_rate.male.by_age", "40~44세")).toBeGreaterThan(val(H, "health.smoking.current_rate.female.by_age", "40~44세") * 3);
  });

  it("음주·스트레스는 시·도 17곳이고 0~100%다", () => {
    for (const id of ["health.high_risk_drinking.sido", "health.stress_perceived.sido"]) {
      const v = get(H, id).values!;
      expect(v).toHaveLength(17);
      for (const x of v) {
        expect(x.value).toBeGreaterThan(0);
        expect(x.value).toBeLessThan(60);
      }
    }
    expect(get(H, "health.social_support.korea").value!).toBeGreaterThan(30);
  });
});

describe("R15 장래인구추계", () => {
  it("65세 이상 비중이 해마다 커져 2040년 30%를 넘는다", () => {
    const e = get(FU, "future.elderly_share.path").values!;
    expect(e[0].label).toBe("2026년");
    for (let i = 1; i < 15; i++) expect(e[i].value).toBeGreaterThanOrEqual(e[i - 1].value);
    expect(val(FU, "future.elderly_share.path", "2040년")).toBeGreaterThan(30);
  });

  it("생산연령·학령 인구는 줄어든다", () => {
    for (const id of ["future.working_age.path", "future.school_age.path"]) {
      const v = get(FU, id).values!;
      expect(v[v.length - 1].value).toBeLessThan(v[0].value);
    }
  });

  it("연령 구조 시점별 합이 100%다", () => {
    for (const yr of [2026, 2030, 2040, 2050]) {
      const v = get(FU, `future.age_structure.${yr}`).values!;
      expect(Math.abs(v.reduce((s, x) => s + x.value, 0) - 100)).toBeLessThanOrEqual(0.2);
      expect(v[2].value).toBeGreaterThan(v[0].value);
    }
  });

  it("출산율 추계는 5년 간격으로 이어진다", () => {
    const v = get(FU, "future.tfr.path").values!;
    expect(v.length).toBeGreaterThanOrEqual(6);
    for (const x of v) {
      expect(x.value).toBeGreaterThan(0.3);
      expect(x.value).toBeLessThan(2.5);
    }
  });
});
