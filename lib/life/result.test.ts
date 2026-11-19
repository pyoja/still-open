import { describe, expect, it } from "vitest";
import { lifeTitle } from "./ending";
import { daysLived, farewellLine, goodMoments, assetCurve, assetQuintile, compareTable, ENDING_RATE, endingRarity, funeralLine, ledger, lifetimeIncome, lostThings, pickScenes, rankAmong, shareHook, traitChips, turningPoints, unlivedLives } from "./result";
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

describe("공유 후크: 출발선 → 도착선 → 희귀도", () => {
  it("결말 비율 표가 실제로 굴린 1천 판과 크게 어긋나지 않는다(게임 안 비율)", () => {
    const count = new Map<string, number>();
    for (const l of lives) { const t = lifeTitle(l).title; count.set(t, (count.get(t) ?? 0) + 1); }
    const sum = Object.values(ENDING_RATE).reduce((a, b) => a + b, 0);
    expect(sum).toBeGreaterThan(97);
    expect(sum).toBeLessThanOrEqual(100.5);
    // 실제로 굴린 분포의 최다 결말이 15%(표본 오차 3%p 포함 18%) 안이어야 한다(2026-11-19 10차 8순위)
    expect(Math.max(...[...count.values()].map((c) => (c / N) * 100))).toBeLessThanOrEqual(18);
    for (const t of new Set([...count.keys(), ...Object.keys(ENDING_RATE)])) {
      const p = ENDING_RATE[t] ?? 0;
      const got = ((count.get(t) ?? 0) / N) * 100;
      // 표본 오차의 4배(최소 3%p) 안. 표에 없는 결말은 1천 판에서 2% 이하여야 한다(1% 미만으로 표시하므로)
      const tol = Math.max(3, 4 * 100 * Math.sqrt(((p / 100) * (1 - p / 100)) / N));
      if (t in ENDING_RATE) expect(Math.abs(got - p), t).toBeLessThanOrEqual(tol);
      else expect(got, `표에 없는 결말 ${t}`).toBeLessThanOrEqual(2);
    }
  });
  it("가장 흔한 결말이 15%를 넘지 않는다(2026-11-19 10차 8순위)", () => {
    expect(Math.max(...Object.values(ENDING_RATE))).toBeLessThanOrEqual(15);
  });
  it("표에 없는 결말과 1% 미만은 안전하게 표시한다", () => {
    expect(endingRarity("아직 없는 결말")).toBe("이 결말은 게임 속 100판 중 1판도 안 됨");
    expect(endingRarity("아직 없는 결말")).not.toMatch(/NaN|undefined/);
    for (const t of Object.keys(ENDING_RATE)) expect(endingRarity(t)).toMatch(/^이 결말은 게임 속 100판 중 (\d+판|1판도 안 됨)$/);
  });
  it("자산 분위는 1~5, 자산이 많을수록 낮아지지 않는다", () => {
    let prev = 0;
    for (const a of [-50000, 0, 1000, 5000, 20000, 40000, 90000, 500000]) {
      const q = assetQuintile(a);
      expect(q).toBeGreaterThanOrEqual(Math.max(1, prev));
      expect(q).toBeLessThanOrEqual(5);
      prev = q;
    }
    expect(assetQuintile(-1)).toBe(1);
    expect(assetQuintile(1e7)).toBe(5);
  });
  it("한 줄은 출발, 도착, 희귀도 순이고 짧다", () => {
    for (const l of lives.slice(0, 300)) {
      const h = shareHook(l, lifeTitle(l).title);
      expect(h.text).toBe(`${h.start} → ${h.end} → ${h.rare}`);
      expect(h.start).toContain("집에서 태어나");
      expect(h.end).toMatch(l.deathAge < 20 ? /세에 떠남$/ : /^(내 집에서 )?자산 .+로 마침$/);
      expect(h.text).not.toMatch(/NaN|undefined/);
      expect(h.text.length).toBeLessThanOrEqual(80);
    }
  });
});

describe("마지막 장면(2026-11-17 5차)", () => {
  it("좋은 날은 5개 이하이고 나이 순서이며, 마지막 인사와 살아온 날수가 비지 않는다", () => {
    for (const l of lives) {
      const m = goodMoments(l);
      expect(m.length).toBeLessThanOrEqual(5);
      expect(m.map((x) => x.age)).toEqual([...m.map((x) => x.age)].sort((a, b) => a - b));
      expect(farewellLine(l).length).toBeGreaterThan(5);
      expect(daysLived(l)).toBeGreaterThanOrEqual(0);
    }
  });
});
