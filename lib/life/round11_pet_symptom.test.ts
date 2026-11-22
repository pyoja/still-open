// 11차 N3(반려동물 중간 줄과 떠난 뒤 줄)와 N4(병으로 죽기 전 증상 줄)
import { describe, expect, it } from "vitest";
import { PET_GRIEF, PET_KINDS, PET_MID } from "./content/pet_cards";
import { simulateLife } from "./simulate";

describe("반려동물 중간 줄과 떠난 뒤 줄", () => {
  it("종류마다 중간 줄 3개와 떠난 뒤 줄 2개이고, 개와 고양이 말은 다른 종에 없다", () => {
    for (const k of PET_KINDS) {
      expect(PET_MID[k].length, k).toBe(3);
      expect(PET_GRIEF[k].length, k).toBe(2);
      if (k !== "강아지" && k !== "고양이") for (const t of [...PET_MID[k], ...PET_GRIEF[k]]) expect(t, `${k}: ${t}`).not.toMatch(/산책|털|목줄/);
      for (const t of [...PET_MID[k], ...PET_GRIEF[k]]) expect(t, t).not.toMatch(/\d/);
    }
  });
  it("중간 줄은 들인 뒤 떠나기 전에, 떠난 뒤 줄은 떠난 다음 두 해에만 나온다(씨앗 1~400)", () => {
    let mid = 0, grief = 0;
    for (let s = 1; s <= 400; s++) {
      const l = simulateLife(s);
      const ids = (id: string) => l.rows.filter((r) => r.story.some((x) => x.id === id)).map((r) => r.age);
      const adopt = ids("fm_pet_adopt")[0], leave = ids("pet_leave")[0];
      for (const a of ids("pet_mid")) { mid++; expect(a, `seed ${s}`).toBeGreaterThan(adopt); if (leave !== undefined) expect(a, `seed ${s}`).toBeLessThan(leave); }
      const g = ids("pet_grief");
      for (const a of g) { grief++; expect(leave, `seed ${s} 떠나지 않았는데 떠난 뒤 줄`).toBeDefined(); expect([leave + 1, leave + 2], `seed ${s}`).toContain(a); }
    }
    expect(mid).toBeGreaterThan(0);
    expect(grief).toBeGreaterThan(0);
  });
});

describe("병으로 죽기 전 증상 줄", () => {
  it("증상 줄은 죽은 해의 한두 해 앞 줄에만 붙고, 사고와 마음의 병에는 붙지 않는다(씨앗 1~600)", () => {
    let n = 0;
    for (let s = 1; s <= 600; s++) {
      const l = simulateLife(s);
      const last = l.rows[l.rows.length - 1].age;
      for (const r of l.rows) if (r.story.some((x) => x.id === "pre_symptom")) {
        n++;
        expect(r.age, `seed ${s}`).toBeGreaterThanOrEqual(last - 2);
        expect(r.age, `seed ${s}`).toBeLessThan(last + 1);
        expect(["운수사고", "낙상(추락)", "익사", "화재", "중독", "그 밖의 사고", "정신 및 행동 장애"], `seed ${s} ${l.cause}`).not.toContain(l.cause);
      }
    }
    expect(n).toBeGreaterThan(20);
  });
});
