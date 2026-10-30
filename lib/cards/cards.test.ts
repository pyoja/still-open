import { describe, expect, it } from "vitest";
import { PATHS } from "../engine/params";
import { loadAll } from "../../data/load";
import { CARDS } from "./cards";

const allData = loadAll().map((x) => x.datum);
const ids = new Set(allData.map((e) => e.id));
const text = (c: (typeof CARDS)[number]) =>
  [c.title, c.stat, c.situation, c.note ?? "", ...c.choices.flatMap((x) => [x.label, ...x.chips])].join(" ");

describe("사건 카드", () => {
  it("40장이고 id가 겹치지 않는다", () => {
    expect(CARDS).toHaveLength(40);
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(40);
  });

  it("길마다 전용 카드 7장, 만날 수 있는 카드는 16장 이상이다", () => {
    for (const p of PATHS) {
      expect(CARDS.filter((c) => c.paths.length === 1 && c.paths[0] === p)).toHaveLength(7);
      expect(CARDS.filter((c) => c.paths.includes(p)).length).toBeGreaterThanOrEqual(16);
    }
  });

  it("통계 띠는 데이터에 있는 id를 최소 하나 인용한다", () => {
    for (const c of CARDS) {
      expect(c.ids.length, c.id).toBeGreaterThan(0);
      for (const id of c.ids) expect(ids.has(id), `${c.id} → ${id}`).toBe(true);
    }
  });

  it("선택지는 2~4개이고 칩이 있다", () => {
    for (const c of CARDS) {
      expect(c.choices.length, c.id).toBeGreaterThanOrEqual(2);
      expect(c.choices.length, c.id).toBeLessThanOrEqual(4);
      for (const x of c.choices) expect(x.chips.length, `${c.id}/${x.label}`).toBeGreaterThan(0);
    }
  });

  it("실제 브랜드를 쓰지 않는다", () => {
    const banned = /배달의민족|배민|쿠팡|네이버|카카오|토스|스타벅스|ChatGPT|OpenAI|구글|애플|인스타|유튜브/;
    for (const c of CARDS) expect(banned.test(text(c)), c.id).toBe(false);
  });

  it("조롱·훈계 말투를 쓰지 않는다", () => {
    const rude = /망했|한심|멍청|바보|~해라|하세요!|실패자/;
    for (const c of CARDS) expect(rude.test(text(c)), c.id).toBe(false);
  });

  it("기사·2차 자료 근거를 쓰는 카드는 단서(note)를 붙인다", () => {
    for (const c of CARDS) {
      const grades = c.ids.map((id) => allData.find((e) => e.id === id)!);
      if (grades.some((g) => g.grade === "C" || g.grade === "D")) expect(c.note, c.id).toBeTruthy();
    }
  });

  it("효과 숫자가 터무니없지 않다", () => {
    for (const c of CARDS)
      for (const x of c.choices) {
        const e = x.effect;
        expect(Math.abs(e.rev ?? 0), c.id).toBeLessThanOrEqual(0.25);
        expect(Math.abs(e.cash ?? 0), c.id).toBeLessThanOrEqual(1000 * 10_000);
        expect(Math.abs(e.stamina ?? 0), c.id).toBeLessThanOrEqual(40);
      }
  });
});
