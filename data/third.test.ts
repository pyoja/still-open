import { describe, expect, it } from "vitest";
import third from "./third.json";
import type { Datum } from "./types";

const get = (id: string) => {
  const d = (third as Datum[]).find((x) => x.id === id);
  if (!d) throw new Error("없음: " + id);
  return d;
};

describe("R12 3차 플레이: 군 저축, 반려동물, 결혼, 맞벌이", () => {
  it("병 월급은 계급이 오를수록 많고 병장이 150만 원이다", () => {
    const p = get("military.pay.monthly").values!;
    for (let i = 1; i < p.length; i++) expect(p[i].value).toBeGreaterThan(p[i - 1].value);
    expect(p[3].value).toBe(150);
  });

  it("장병내일준비적금: 정부 지원금은 월 55만 원, 18개월 예시는 원금과 매칭이 같다", () => {
    expect(get("military.tomorrow_support.monthly").value).toBe(55);
    const e = get("military.savings.example_total").values!;
    expect(e[0].value).toBe(e[1].value);
  });

  it("저축 가정은 D등급이고 이유가 적혀 있다", () => {
    const d = get("military.savings.game_rate");
    expect(d.grade).toBe("D");
    expect(d.note.length).toBeGreaterThan(30);
  });

  it("반려동물은 개가 가장 많고, 종류별 월 양육비는 개가 고양이보다 많다", () => {
    const s = get("pet.species.share").values!;
    expect(s[0].label).toBe("개");
    expect(Math.max(...s.map((v) => v.value))).toBe(s[0].value);
    const c = get("pet.cost.monthly").values!;
    expect(c[0].value).toBeGreaterThan(c[1].value);
    expect(get("pet.household.rate").value).toBeGreaterThan(20);
  });

  it("관상어 수명은 개보다 짧고 앵무새는 길다(가정값 D)", () => {
    const l = Object.fromEntries(get("pet.lifespan.small").values!.map((v) => [v.label, v.value]));
    expect(l["물고기"]).toBeLessThan(l["토끼"]);
    expect(l["앵무새"]).toBeGreaterThan(l["토끼"]);
    expect(get("pet.lifespan.small").grade).toBe("D");
  });

  it("결혼과 맞벌이 값이 들어 있다", () => {
    expect(get("marriage.cohab_agree").value!).toBeGreaterThan(get("marriage.must_marry").value!);
    expect(get("marriage.dating_months").value!).toBeGreaterThan(6);
    expect(get("household.dual_income_rate").value!).toBeGreaterThan(40);
    expect(get("household.single_earner.husband_share").grade).toBe("D");
  });
});
