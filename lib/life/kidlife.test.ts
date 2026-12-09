// 가족 깊이 M: 아이 기록과 이정표 줄의 약속을 지킨다.
import { describe, expect, it } from "vitest";
import { createRng } from "../engine/rng";
import { drawKidLife, kidMiles, workplace } from "./kidlife";
import { KID_MILE_LINES, KID_RECALL } from "./content/kid_milestones";
import { simulateLife } from "./simulate";

const slots = (t: string) => [...t.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);

describe("아이 기록(kidlife)", () => {
  it("이정표 줄과 되돌아봄 줄은 {자녀} {꿈} {일터} {손주}만 쓴다", () => {
    const all = [...Object.values(KID_MILE_LINES).flat(), ...KID_RECALL.flat()];
    for (const t of all) for (const s of slots(t)) expect(["자녀", "꿈", "일터", "손주"]).toContain(s);
    expect(KID_RECALL).toHaveLength(3); // 꿈 카드 선택지 셋
  });

  it("같은 씨앗이면 같은 아이, 대답은 이정표를 바꾸지 않는다", () => {
    for (let s = 1; s <= 200; s++) {
      const a = drawKidLife(createRng(s), s % 2 ? "male" : "female", "하늘");
      const b = drawKidLife(createRng(s), s % 2 ? "male" : "female", "하늘");
      expect(a).toEqual(b);
      for (let age = 0; age <= 60; age++) {
        const base = kidMiles(a, 1, age);
        for (const ans of [0, 1, 2]) expect(kidMiles({ ...a, answer: ans, askedAt: 40 }, 1, age)).toEqual(base);
      }
      expect(a.jobAge).toBeGreaterThanOrEqual(18);
      if (a.marryAge !== null) expect(a.marryAge).toBeGreaterThan(a.jobAge);
      if (a.army !== null) expect(a.sex).toBe("male");
      expect(workplace(a.job)).not.toBe("");
    }
  });

  it("이정표 줄은 아이 이름을 담고, 되돌아봄은 첫 일자리 줄 바로 뒤에 온다", () => {
    let recall = 0;
    for (let s = 1; s <= 150; s++) {
      const life = simulateLife(s);
      for (const r of life.rows) {
        for (let i = 0; i < r.story.length; i++) {
          const l = r.story[i];
          if (!l.id?.startsWith("km_")) continue;
          expect(l.text).not.toMatch(/\{|\}/);
          expect(life.births.some((b) => l.text.includes(b.name.slice(1))) || (life.grands ?? []).some((g) => l.text.includes(g.name))).toBe(true);
          if (l.id === "km_recall") { recall++; expect(["km_job", "km_pro"]).toContain(r.story[i - 1]?.id); }
        }
      }
    }
    expect(recall).toBeGreaterThan(0);
  });
});
