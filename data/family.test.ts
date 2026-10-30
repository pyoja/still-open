import { describe, expect, it } from "vitest";
import family from "./family.json";
import type { Datum } from "./types";

const F = family as Datum[];
const get = (id: string) => {
  const d = F.find((x) => x.id === id);
  if (!d) throw new Error("없음: " + id);
  return d;
};
const sum = (id: string) => get(id).values!.reduce((s, v) => s + v.value, 0);

describe("R13 결혼", () => {
  it("평균 초혼 나이는 30대 초반이고 남편이 아내보다 높으며 시·도 17곳이 있다", () => {
    const n = get("family.first_marriage_age.national").values!;
    const h = n.find((v) => v.label === "남편")!.value;
    const w = n.find((v) => v.label === "아내")!.value;
    expect(h).toBeGreaterThan(w);
    expect(w).toBeGreaterThan(28);
    expect(h).toBeLessThan(37);
    expect(get("family.first_marriage_age.husband.sido").values).toHaveLength(17);
    expect(get("family.first_marriage_age.wife.sido").values).toHaveLength(17);
  });

  it("혼인 연령 분포 합이 100%이고 30~34세가 가장 많다", () => {
    for (const id of ["family.first_marriage_age.husband.dist", "family.first_marriage_age.wife.dist"]) {
      expect(Math.abs(sum(id) - 100), id).toBeLessThanOrEqual(0.2);
      expect([...get(id).values!].sort((a, b) => b.value - a.value)[0].label).toBe("30~34세");
    }
  });

  it("혼인 건수와 율이 맞고, 부부 대부분이 둘 다 초혼이다", () => {
    expect(get("family.marriage.count").value!).toBeGreaterThan(100000);
    expect(get("family.marriage.rate").value!).toBeGreaterThan(2);
    expect(get("family.marriage.rate").value!).toBeLessThan(10);
    expect(Math.abs(sum("family.marriage_type.dist") - 100)).toBeLessThanOrEqual(0.2);
    expect(get("family.marriage_type.dist").values![0].value).toBeGreaterThan(70);
    expect(get("family.remarriage_age.national").values![0].value).toBeGreaterThan(40);
  });
});

describe("R13 이혼·가구", () => {
  it("이혼 건수는 혼인 건수보다 적고, 지속 기간·자녀 분포 합이 100%다", () => {
    expect(get("family.divorce.count").value!).toBeLessThan(get("family.marriage.count").value!);
    expect(Math.abs(sum("family.divorce.duration.dist") - 100)).toBeLessThanOrEqual(0.2);
    expect(Math.abs(sum("family.divorce.minor_children.dist") - 100)).toBeLessThanOrEqual(0.2);
    expect(get("family.divorce.duration.dist").values).toHaveLength(5);
  });

  it("1인 가구와 독거노인 가구 비율이 말이 된다", () => {
    expect(get("family.single_household.rate.national").value!).toBeGreaterThan(25);
    expect(get("family.single_household.rate.national").value!).toBeLessThan(50);
    expect(get("family.single_household.rate.sido").values).toHaveLength(17);
    expect(get("family.elderly_alone.rate.national").value!).toBeGreaterThan(5);
    expect(get("family.elderly_alone.rate.sido").values).toHaveLength(17);
    const el = get("family.elderly_alone.rate.sido").values!;
    expect(el.find((v) => v.label === "전남")!.value).toBeGreaterThan(el.find((v) => v.label === "서울")!.value);
  });
});

describe("R13 육아휴직", () => {
  it("어머니 사용률이 아버지보다 훨씬 높고 작은 사업장일수록 낮다", () => {
    const p = get("family.parental_leave.rate.by_parent").values!;
    expect(p.find((v) => v.label === "어머니")!.value).toBeGreaterThan(p.find((v) => v.label === "아버지")!.value * 3);
    const m = get("family.parental_leave.rate.by_size.mother").values!;
    expect(m.find((v) => v.label === "4명 이하")!.value).toBeLessThan(m.find((v) => v.label === "300명 이상")!.value);
    expect(get("family.parental_leave.rate.by_age.mother").values).toHaveLength(4);
    expect(get("family.parental_leave.rate.by_age.father").values).toHaveLength(4);
  });
});
