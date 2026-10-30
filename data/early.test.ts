import { describe, expect, it } from "vitest";
import early from "./early.json";
import type { Datum } from "./types";

const E = early as Datum[];
const get = (id: string) => {
  const d = E.find((x) => x.id === id);
  if (!d) throw new Error("없음: " + id);
  return d;
};
const vals = (id: string) => get(id).values!;
const sum = (id: string) => vals(id).reduce((s, v) => s + v.value, 0);

describe("R18 어린 시절·출생", () => {
  it("분포 합이 100%다", () => {
    for (const id of ["early.care.main_caregiver.dist", "early.care.main_caregiver.dist.employed", "early.siblings.household.dist", "birth.religion.dist"])
      expect(Math.abs(sum(id) - 100), id).toBeLessThanOrEqual(0.3);
  });

  it("영아 어린이집 이용률은 절반을 넘고, 만 3~5세는 어린이집+유치원이 대부분을 차지한다", () => {
    expect(vals("early.daycare.rate.by_group")[0].value).toBeGreaterThan(50);
    expect(vals("early.daycare.rate.by_group")[0].value).toBeLessThan(100);
    const p = vals("early.preschool.share.age3_5");
    expect(p[0].value + p[1].value).toBeGreaterThan(85);
    expect(p[0].value + p[1].value).toBeLessThan(105);
  });

  it("영유아 돌봄은 어머니가 가장 많고, 맞벌이 가정은 조부모 비중이 더 높다", () => {
    const top = [...vals("early.care.main_caregiver.dist")].sort((a, b) => b.value - a.value)[0];
    expect(top.label).toBe("어머니");
    const gp = (id: string) => vals(id).filter((v) => /조부모/.test(v.label)).reduce((s, v) => s + v.value, 0);
    expect(gp("early.care.main_caregiver.dist.employed")).toBeGreaterThan(gp("early.care.main_caregiver.dist"));
  });

  it("수검률·이용률은 0~100% 안이다", () => {
    for (const id of ["early.health_check.rate.by_age", "early.postpartum_center.rate.by_area", "early.parents.dual_income.by_youngest_age", "early.private_edu.rate.by_level", "early.private_edu.rate.elementary_grade"])
      for (const v of vals(id)) { expect(v.value, id).toBeGreaterThan(0); expect(v.value, id).toBeLessThanOrEqual(100); }
  });

  it("시도 순이동은 17곳이고 합이 0에 가깝다(서울은 20대 순유입)", () => {
    for (const id of ["region.migration.net.age20_29.sido", "region.migration.net.age30_39.sido", "region.migration.net.age0_4.sido"]) {
      expect(vals(id)).toHaveLength(17);
      const total = Math.abs(sum(id));
      expect(total, id).toBeLessThan(3000);
    }
    expect(vals("region.migration.net.age20_29.sido").find((v) => v.label === "서울")!.value).toBeGreaterThan(10000);
  });

  it("C·D 등급은 이유를 적었다", () => {
    for (const d of E) if (d.grade === "C" || d.grade === "D") expect(d.note).toMatch(/이유/);
  });
});
