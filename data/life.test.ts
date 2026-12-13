import { describe, expect, it } from "vitest";
import birth from "./birth.json";
import life from "./life.json";
import type { Datum } from "./types";

const L = life as Datum[];
const B = birth as Datum[];
const get = (arr: Datum[], id: string) => {
  const d = arr.find((x) => x.id === id);
  if (!d) throw new Error("없음: " + id);
  return d;
};

describe("R10 생명표", () => {
  it("0세부터 100세 이상까지 101칸이고, 생존자는 줄기만 한다", () => {
    for (const sx of ["male", "female"]) {
      const lx = get(L, `life.lx.${sx}`).values!;
      expect(lx).toHaveLength(101);
      expect(lx[0].value).toBe(100000);
      for (let i = 1; i < lx.length; i++) expect(lx[i].value, `${sx} ${lx[i].label}`).toBeLessThanOrEqual(lx[i - 1].value);
      expect(lx[100].value).toBeLessThan(5000);
    }
  });

  it("사망확률은 0~1이고 늙을수록 커지며, 대체로 남성이 더 높다", () => {
    const m = get(L, "life.qx.male").values!;
    const f = get(L, "life.qx.female").values!;
    for (const v of [...m, ...f]) {
      expect(v.value).toBeGreaterThan(0);
      expect(v.value).toBeLessThanOrEqual(1);
    }
    expect(m[90].value).toBeGreaterThan(m[60].value);
    expect(m[60].value).toBeGreaterThan(m[30].value);
    expect(m.filter((v, i) => v.value > f[i].value).length).toBeGreaterThan(80);
  });

  it("기대수명이 말이 되고 여성이 더 길다", () => {
    const m = get(L, "life.expectancy.male").value!;
    const f = get(L, "life.expectancy.female").value!;
    expect(m).toBeGreaterThan(75);
    expect(f).toBeGreaterThan(m);
    expect(f).toBeLessThan(95);
    expect(get(L, "life.remaining_at_65.female").value!).toBeGreaterThan(get(L, "life.remaining_at_65.male").value!);
  });
});

describe("R10 사인별 사망 구성", () => {
  const groups = ["age_0", "age_1_9", "age_10_19", "age_20_29", "age_30_39", "age_40_49", "age_50_59", "age_60_69", "age_70_79", "age_80_84", "age_85_89", "age_90_plus"];
  it("성별 2 × 연령대 10 = 20개이고 합이 100%다", () => {
    for (const sx of ["male", "female"])
      for (const g of groups) {
        const d = get(L, `death.cause.${sx}.${g}`);
        expect(d.values!.length).toBeGreaterThanOrEqual(30);
        expect(d.values!.map((v) => v.label)).not.toContain("그 밖의 원인");
        expect(d.values!.map((v) => v.label.includes("자살") || v.label.includes("타살"))).not.toContain(true); // 게임 안에서 자살과 타살은 다루지 않는다(2026-11-14)
        expect(Math.abs(d.values!.reduce((s, v) => s + v.value, 0) - 100)).toBeLessThanOrEqual(0.2);
        for (const v of d.values!) expect(v.value).toBeGreaterThanOrEqual(0);
      }
  });

  it("나이에 따라 사인이 달라진다(20대는 운수사고, 60대 이상은 암·심장 질환)", () => {
    const share = (id: string, label: string) => get(L, id).values!.find((v) => v.label === label)!.value;
    expect(share("death.cause.male.age_20_29", "운수사고")).toBeGreaterThan(10);
    expect(share("death.cause.male.age_60_69", "암")).toBeGreaterThan(25);
    expect(share("death.cause.female.age_85_89", "심장 질환")).toBeGreaterThan(5);
  });
});

describe("R10 출생", () => {
  it("출산 순위 합이 100%이고 첫째가 가장 많다", () => {
    const o = get(B, "birth.order.dist").values!;
    expect(Math.abs(o.reduce((s, v) => s + v.value, 0) - 100)).toBeLessThanOrEqual(0.2);
    expect(o[0].label).toBe("첫째");
    expect(o[0].value).toBeGreaterThan(o[1].value);
  });

  it("어머니 나이는 30대가 가장 많고 평균이 30대 초중반이다", () => {
    const a = get(B, "birth.mother_age.dist").values!;
    expect(Math.abs(a.reduce((s, v) => s + v.value, 0) - 100)).toBeLessThanOrEqual(0.2);
    expect([...a].sort((x, y) => y.value - x.value)[0].label).toBe("30~34세");
    const avg = get(B, "birth.mother_age.avg").value!;
    expect(avg).toBeGreaterThan(31);
    expect(avg).toBeLessThan(37);
    expect(get(B, "birth.mother_age.avg.sido").values).toHaveLength(17);
  });
});
