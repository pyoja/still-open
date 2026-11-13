// 첫 중대 결정 풀, 같은 주제 사건 억제, 슬픈 줄의 톤(intent/realism-popup-salary.md D, G, E). 정적 검사 위주라 빠르다.
import { describe, expect, it } from "vitest";
import { EARLY_CHOICES, EARLY_POOL_SIZE } from "./content/early_pool";
import { CHOICES, STORIES } from "./content";
import { simulateLife } from "./simulate";
import { ARC_EVENTS, EVENTS, LIFE_MAX, TOPICS } from "./events";

describe("첫 중대 결정 풀", () => {
  it("풀은 8가지 이상이고 번호가 겹치지 않는다", () => {
    expect(EARLY_POOL_SIZE).toBeGreaterThanOrEqual(8);
    const idx = EARLY_CHOICES.map((c) => c.when?.early);
    expect(new Set(idx).size).toBe(EARLY_CHOICES.length);
    for (const c of EARLY_CHOICES) {
      expect(c.major, c.id).toBe(true);
      expect(c.at, c.id).toBeGreaterThanOrEqual(1);
      expect(c.at, c.id).toBeLessThanOrEqual(5);
    }
  });

  it("씨앗 1~1000의 첫 중대 결정은 6가지 이상이고 한 가지가 14%를 넘지 않는다(앞 12%는 표본 오차 감안)", () => {
    const ids = new Set(EARLY_CHOICES.map((c) => c.id));
    const first = new Map<string, number>();
    for (let s = 1; s <= 1000; s++) {
      const l = simulateLife(s);
      const f = l.rows.filter((r) => r.age <= 6).flatMap((r) => r.story).find((x) => x.id && ids.has(x.id));
      if (f) first.set(f.id!, (first.get(f.id!) ?? 0) + 1);
    }
    expect(first.size).toBeGreaterThanOrEqual(6);
    for (const [id, n] of first) expect(n / 1000, id).toBeLessThanOrEqual(0.14);
  });
});

describe("같은 주제 사건 억제", () => {
  it("술자리 사건과 이차 회식 선택은 한 인생에 한 번만 나온다(씨앗 1~300)", () => {
    const ids = new Set(TOPICS.filter((t) => t.max === 1).flatMap((t) => t.ids)); // 집 묶음은 세 번까지라 뺀다
    for (const [k, v] of Object.entries(LIFE_MAX)) if (v === 1) ids.add(k);
    for (let s = 1; s <= 300; s++) {
      const l = simulateLife(s);
      const n = new Map<string, number>();
      for (const r of l.rows) for (const x of r.story) if (x.id && ids.has(x.id)) n.set(x.id, (n.get(x.id) ?? 0) + 1);
      for (const [id, c] of n) expect(c, `seed ${s} ${id}`).toBeLessThanOrEqual(1);
      const drink = ["drinking", "wkc_hoesik", "y_c_dinner_second"].reduce((a, id) => a + (n.get(id) ?? 0), 0);
      expect(drink, `seed ${s} 술 묶음`).toBeLessThanOrEqual(1);
    }
  });
});

// 퇴사, 이별, 떠남을 다루는 줄이 좋은 톤(초록)이면 슬픈 줄에 + 부호와 초록이 붙는다(2026-11-13 사용자: 동료 퇴사 줄에 +).
const SAD = /퇴사|이별|떠났|사별|이혼|작별|세상을/; // 돌아가며, 떠나지 않았다, 그만두었다처럼 슬픔이 아닌 쓰임이 많은 낱말은 뺐다
describe("슬픈 줄의 톤", () => {
  it("퇴사, 이별, 떠남이 든 줄은 good 톤이 아니다", () => {
    const bad: string[] = [];
    for (const d of STORIES) d.variants.forEach((v, i) => { if (SAD.test(v) && (d.vtone ? d.vtone[i] : d.tone) === "good") bad.push(`${d.id}#${i}`); });
    for (const c of CHOICES) c.options.forEach((o, i) => { if (SAD.test(o.line) && o.tone === "good" && !ALLOW.has(`${c.id}.${i}`)) bad.push(`${c.id}.o${i}`); });
    for (const e of [...EVENTS, ...Object.values(ARC_EVENTS)]) e.options.forEach((o, i) => { if (SAD.test(o.line) && o.tone === "good" && !ALLOW.has(`${e.id}.${i}`)) bad.push(`${e.id}.o${i}`); });
    expect(bad).toEqual([]);
  });
});
/** 떠남을 말하지만 실제로는 좋은 일(독립, 이직, 극복)인 줄 */
const ALLOW = new Set<string>([]);
