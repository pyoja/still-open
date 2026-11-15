// 회사 이름, 상사, 첫날 장면, 취업 뒤 이야기 줄, 돈 굴리기(2026-11-15 intent/career-money-realism.md D, E, B2)
import { describe, expect, it } from "vitest";
import { bossOf, FIRST_DAY_LINES, QUIRKS, tierOf, workplaceName } from "./workplace";
import { DONGI_HEAD, DONGI_NEWS, MIN_WAGE_LINES, RAISE_HEAD, RETIRE_PREP, SEVERANCE_HEAD } from "./content/career_lines";
import { assetStats, investGain, MIXES } from "./invest";
import { ARC_EVENTS } from "./events";

describe("일터 이름과 이야기 줄", () => {
  it("이야기 줄에는 숫자가 없고 줄마다 변형이 3개 이상이다", () => {
    const sets = [...Object.values(FIRST_DAY_LINES), QUIRKS, DONGI_HEAD, DONGI_NEWS, RAISE_HEAD, MIN_WAGE_LINES, RETIRE_PREP, SEVERANCE_HEAD];
    for (const set of sets) {
      expect(set.length).toBeGreaterThanOrEqual(3);
      for (const t of set) expect(t).not.toMatch(/[0-9]/);
    }
  });
  it("같은 씨앗이면 같은 이름이고, 규모에 따라 모양이 다르다", () => {
    expect(workplaceName(7, "제조업", "5~49인")).toBe(workplaceName(7, "제조업", "5~49인"));
    expect(workplaceName(7, "제조업", "5~49인").startsWith("(주)")).toBe(true);
    expect(workplaceName(7, "숙박 및 음식점업", "5인 미만")).not.toMatch(/^\(주\)/);
  });
  it("일터 구분과 상사가 정해진다", () => {
    expect(tierOf("제조업", "300인 이상")).toBe("대기업");
    expect(tierOf("공공 행정 국방 및 사회보장 행정", "300인 이상")).toBe("공기업");
    expect(tierOf("숙박 및 음식점업", "5인 미만")).toBe("동네 일터");
    const b = bossOf(3, "x", "5인 미만", "숙박 및 음식점업");
    expect(b.title).toBe("사장");
    expect(b.name.length).toBeGreaterThanOrEqual(2);
  });
});

describe("첫 월급 카드의 돈 굴리기", () => {
  it("카드 선택지 수와 비중 표가 같고, 기본(예금)은 비중이 없다", () => {
    const ev = ARC_EVENTS.first_pay;
    expect(ev.options.length).toBe(MIXES.length);
    expect(Object.keys(MIXES[ev.def])).toHaveLength(0);
    for (const m of MIXES) expect(Object.values(m).reduce((s, v) => s + v, 0)).toBeLessThanOrEqual(1);
  });
  it("예금만이면 더 번 돈이 0이고, 통장이 마이너스면 굴리지 않는다", () => {
    const ret = { index: 0.2, stock: 0.2, global: 0.2, crypto: 0.2 };
    expect(investGain(1000, {}, ret, 0.03)).toBe(0);
    expect(investGain(-1000, { index: 0.5 }, ret, 0.03)).toBe(0);
    expect(investGain(1000, { index: 0.5 }, ret, 0.03)).toBe(85);
  });
  it("자산 통계가 지난 해들에서 나온다(떨어진 해가 있다)", () => {
    for (const a of ["index", "stock", "global", "crypto"] as const) {
      const t = assetStats(a);
      expect(t.n).toBeGreaterThan(10);
      expect(t.down).toBeGreaterThan(0);
      expect(t.worst).toBeLessThan(0);
    }
  });
});
