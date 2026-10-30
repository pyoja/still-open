import { describe, expect, it } from "vitest";
import { lifeTitle } from "./ending";
import { assetCurve, compareTable, funeralLine, ledger, lifetimeIncome, lostThings, pickScenes, rankAmong, traitChips, turningPoints, unlivedLives } from "./result";
import { simulateLife } from "./simulate";
import { narrate, type LogLine } from "./narrate";

const N = 1000;
const lives = Array.from({ length: N }, (_, i) => simulateLife(i + 1));

function logOf(l: ReturnType<typeof simulateLife>): LogLine[] {
  return l.rows.flatMap((r, i) => narrate(i ? l.rows[i - 1] : null, r, l.rows.slice(0, i).some((x) => x.status === "job")));
}

describe("결과 화면 계산 (1천 판)", () => {
  it("숫자가 NaN 이 아니고 문장이 비어 있지 않다", () => {
    for (const l of lives) {
      const g = ledger(l);
      for (const v of [g.totalIncome, g.workYears, g.seekYears, g.lastAssets, ...Object.values(g.avgState)]) expect(Number.isFinite(v)).toBe(true);
      expect(g.notes.length).toBe(4);
      expect(funeralLine(l).length).toBeGreaterThan(5);
      for (const c of compareTable(l)) expect(`${c.mine}${c.national}`).not.toMatch(/NaN|undefined/);
      for (const x of lostThings(l)) expect(`${x.text}${x.note?.text ?? ""}`).not.toMatch(/NaN|undefined/);
      expect(unlivedLives(l)).toHaveLength(3);
      expect(lifeTitle(l).title.length).toBeGreaterThan(2);
    }
  });
  it("재산 곡선 길이는 19세 이후 해 수와 같고 값이 유한하다", () => {
    for (const l of lives) {
      const c = assetCurve(l);
      expect(c.length).toBe(l.rows.filter((r) => r.age >= 19).length);
      for (const p of c) { expect(Number.isFinite(p.mine)).toBe(true); expect(p.median).toBeGreaterThan(0); }
    }
  });
  it("특징 칩은 항상 서로 다른 3개", () => {
    for (const l of lives) { const t = traitChips(l); expect(t).toHaveLength(3); expect(new Set(t).size).toBe(3); }
  });
  it("인생을 가른 일은 20세 넘는 인생에서 3개, 나이순", () => {
    for (const l of lives.filter((x) => x.deathAge >= 40)) {
      const t = turningPoints(l);
      expect(t).toHaveLength(3);
      expect(t[0].age).toBeLessThanOrEqual(t[2].age);
      for (const x of t) { expect(x.text.length).toBeGreaterThan(1); expect(x.score).not.toBeNaN(); }
    }
  });
  it("등수는 1~전체 범위", () => {
    for (let i = 0; i < 200; i++) {
      const l = lives[i];
      const peers = lives.slice(i + 1, i + 5).map((p) => ({ deathAge: p.deathAge, income: lifetimeIncome(p) }));
      const r = rankAmong(l, peers);
      expect(r.total).toBe(5);
      for (const v of [r.incomeRank, r.ageRank]) { expect(v).toBeGreaterThanOrEqual(1); expect(v).toBeLessThanOrEqual(5); }
    }
  });
  it("떠오른 장면은 최대 10줄", () => {
    for (let i = 0; i < 200; i++) {
      const s = pickScenes(logOf(lives[i]));
      expect(s.length).toBeLessThanOrEqual(10);
      for (let j = 1; j < s.length; j++) expect(s[j].age).toBeGreaterThanOrEqual(s[j - 1].age);
    }
  });
});
