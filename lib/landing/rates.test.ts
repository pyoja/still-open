import { describe, expect, it } from "vitest";
import { BIRTHS_ID, MARRIAGES_ID, OPENS_ID, perDay, todayCount, CLOSE_PERIOD_S, CLOSES_PER_DAY, OPEN_PERIOD_S, OPENS_PER_DAY, closesToday, eventAt, opensToday, recentEvents, secondsSinceMidnightKST } from "./rates";

const KST_MIDNIGHT = Date.UTC(2026, 9, 29, 15, 0, 0); // 한국 시간 2026-10-30 00:00

describe("랜딩 환산 숫자", () => {
  it("연 합계 ÷ 365가 하루 값이고, 한 곳당 약 61초·69초 걸린다", () => {
    expect(OPENS_PER_DAY).toBe(1407);
    expect(CLOSES_PER_DAY).toBe(1250);
    expect(Math.round(OPEN_PERIOD_S)).toBe(61);
    expect(Math.round(CLOSE_PERIOD_S)).toBe(69);
  });

  it("한국 시간 0시에 0에서 시작해 하루가 끝나면 하루 값에 닿는다", () => {
    expect(secondsSinceMidnightKST(KST_MIDNIGHT)).toBe(0);
    expect(opensToday(KST_MIDNIGHT)).toBe(0);
    expect(opensToday(KST_MIDNIGHT + 86_399_000)).toBeGreaterThanOrEqual(1405);
    expect(closesToday(KST_MIDNIGHT + 86_399_000)).toBeGreaterThanOrEqual(1248);
  });

  it("시간이 지나면 줄지 않는다", () => {
    let prev = -1;
    for (let t = 0; t < 86_400_000; t += 37_000) {
      const v = opensToday(KST_MIDNIGHT + t);
      expect(v).toBeGreaterThanOrEqual(prev);
      prev = v;
    }
  });

  it("같은 k는 같은 사건이고, 최근 사건은 최신순이며 미래로 새지 않는다", () => {
    expect(eventAt("open", 12345)).toEqual(eventAt("open", 12345));
    const now = KST_MIDNIGHT + 5 * 3600_000;
    const ev = recentEvents(now, 5);
    expect(ev).toHaveLength(5);
    for (let i = 0; i < ev.length; i++) {
      expect(ev[i].at).toBeLessThanOrEqual(now);
      if (i > 0) expect(ev[i].at).toBeLessThanOrEqual(ev[i - 1].at);
    }
    expect(now - ev[0].at).toBeLessThanOrEqual(70_000);
  });

  it("출생·혼인·새 가게 환산 숫자는 0시에 0이고, 하루 값은 연간값 ÷ 365이다", () => {
    for (const id of [BIRTHS_ID, MARRIAGES_ID, OPENS_ID]) expect(todayCount(id, KST_MIDNIGHT)).toBe(0);
    expect(perDay(BIRTHS_ID)).toBeCloseTo(696.8, 1);
    expect(perDay(MARRIAGES_ID)).toBeCloseTo(658.4, 1);
    expect(todayCount(BIRTHS_ID, KST_MIDNIGHT + 12 * 3600_000)).toBe(348);
    expect(todayCount(OPENS_ID, KST_MIDNIGHT + 86_399_000)).toBe(opensToday(KST_MIDNIGHT + 86_399_000));
  });
});
