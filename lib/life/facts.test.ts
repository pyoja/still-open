import { describe, expect, it } from "vitest";
import { dist } from "../engine/data";
import { areaKind, birthFacts, familyOf, regionCount, under5Death } from "./facts";
import { P } from "./params";
import { QX } from "./tables";

describe("출생 신고서 계산", () => {
  it("5세 전 사망 확률은 생명표 0~4세 사망확률로 계산하고 0.1~2% 사이다", () => {
    for (const sex of ["male", "female"] as const) {
      const direct = 1 - (1 - QX[sex][0]) * (1 - QX[sex][1]) * (1 - QX[sex][2]) * (1 - QX[sex][3]) * (1 - QX[sex][4]);
      expect(under5Death(sex)).toBeCloseTo(100 * direct, 10);
      expect(under5Death(sex)).toBeGreaterThan(QX[sex][0] * 100); // 첫 돌 전보다 크다
      expect(under5Death(sex)).toBeLessThan(2);
    }
  });

  it("같은 씨앗값이면 형제·부모 나이가 늘 같고, 아버지는 어머니보다 spouseAgeGap세 많다", () => {
    for (const seed of [1, 7, 42, 999, 123456]) {
      const a = familyOf(seed, "female");
      expect(familyOf(seed, "female")).toEqual(a);
      expect(a.fatherAge).toBe(Math.round(a.motherAge + P.spouseAgeGap));
      expect(a.older).toHaveLength(a.order - 1);
      expect(a.motherAge).toBeGreaterThanOrEqual(20 + (a.older.at(-1)?.age ?? 0));
      expect(a.month).toBeGreaterThanOrEqual(1);
      expect(a.month).toBeLessThanOrEqual(12);
    }
  });

  it("출산 순위는 birth.order.dist를 따른다(첫째가 가장 많다)", () => {
    const cnt = [0, 0, 0, 0, 0];
    for (let s = 1; s <= 2000; s++) cnt[familyOf(s, "male").order]++;
    expect(cnt[1]).toBeGreaterThan(cnt[2]);
    expect(cnt[2]).toBeGreaterThan(cnt[3]);
    expect(cnt[1] / 2000).toBeGreaterThan(dist("birth.order.dist")[0].value / 100 - 0.05);
    expect(cnt[1] / 2000).toBeLessThan(dist("birth.order.dist")[0].value / 100 + 0.05);
  });

  it("형제 호칭은 아기의 성별에 맞다", () => {
    for (let s = 1; s < 300; s++) {
      for (const sib of familyOf(s, "male").older) expect(["형", "누나"]).toContain(sib.term);
      for (const sib of familyOf(s, "female").older) expect(["오빠", "언니"]).toContain(sib.term);
    }
  });

  it("동네 유형은 군이면 농어촌, 광역시·서울이면 대도시다", () => {
    expect(areaKind("경북 의성군")).toBe("농어촌");
    expect(areaKind("서울 송파구")).toBe("대도시");
    expect(areaKind("경기 화성시")).toBe("중소도시");
  });

  it("시·도 비중은 시·군·구 합이고 1/N 꼴과 맞는다", () => {
    for (const seed of [3, 30, 300]) {
      const f = birthFacts(seed);
      expect(f.sidoShare.pct).toBeGreaterThan(0);
      expect(f.sidoShare.pct).toBeLessThan(100);
      expect(f.sidoShare.pct).toBeGreaterThanOrEqual(f.probability);
      expect(f.sidoShare.oneIn).toBe(Math.round(100 / f.sidoShare.pct));
      expect(f.sigungu).toBe(f.region.split(" ").slice(1).join(" "));
      expect(f.compare.length).toBeGreaterThanOrEqual(4);
      expect(f.under5.pct).toBeCloseTo(under5Death(f.sex), 10);
    }
  });

  it("시·도 비중을 모든 시·도에서 합치면 100%다", () => {
    const src = dist("region.births.sigungu");
    const total = src.reduce((s, d) => s + d.value, 0);
    const sidos = new Set(src.map((d) => d.label.split(" ")[0]));
    let sum = 0;
    for (const sd of sidos) sum += src.filter((d) => d.label.startsWith(sd + " ")).reduce((s, d) => s + d.value, 0);
    expect(sum).toBe(total);
    expect(sidos.size).toBe(17);
  });
  it("신고서 칸에 쓰는 성비·형제 비율이 모든 씨앗에서 나온다", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const f = birthFacts(seed);
      expect(f.sexRatio.mine).toBeGreaterThan(90);
      expect(f.orderShare.pct).toBeGreaterThan(0);
    }
  });
});

describe("태어날 동네 수", () => {
  it("첫 화면 큰 숫자가 쓰는 시·군·구 수는 252곳", () => {
    expect(regionCount()).toBe(252);
  });
});
