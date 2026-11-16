// 투자 바꾸기(2026-11-17 16차, intent/fourth-play-28.md 단계 B, D5): 버튼, 크게 오르내린 다음 해 카드, 은퇴 무렵 줄이기 카드, 연간 결산의 투자 줄
import { describe, expect, it } from "vitest";
import { lifeRun, type Answer, type Life } from "./simulate";
import { createRng } from "../engine/rng";
import { yearReturns } from "./invest";
import { P } from "./params";
import { yearSum } from "../../components/life/play/pure";

/** 직접 고르는 판을 끝까지 굴린다. 첫 월급 카드는 firstPay번, 나머지 카드는 기본. 물은 카드를 [나이, id]로 모은다 */
function play(seed: number, o: { firstPay?: number; button?: { age: number; pick: number } } = {}) {
  let age = -1;
  const asked: [number, string][] = [];
  const run = lifeRun(seed, { interactive: true, investPick: () => (o.button && age + 1 === o.button.age ? o.button.pick : undefined) });
  let ans: Answer = undefined;
  for (;;) {
    const r = run.next(ans);
    ans = undefined;
    if (r.done) return { life: r.value as Life, asked };
    const s = r.value;
    if (s.kind === "year") age = s.row.age;
    if (s.kind === "event") {
      asked.push([s.age, s.event.id]);
      if (s.event.id === "first_pay" && o.firstPay !== undefined) ans = o.firstPay;
    }
  }
}

describe("굴리는 법 바꾸기 버튼", () => {
  it("버튼으로 고른 굴리는 법이 다음 해 수익 계산에 쓰인다", () => {
    // 같은 판에서 30세에 지수 펀드(1)와 가상자산(4)을 고르면 30세 전까지는 같고, 30세 투자 손익의 비가 두 자산의 초과 수익률 비와 같다
    let checked = 0;
    for (let seed = 1; seed <= 60 && checked < 3; seed++) {
      const a = play(seed, { button: { age: 30, pick: 1 } }).life;
      const b = play(seed, { button: { age: 30, pick: 4 } }).life;
      const ra = a.rows[30], rb = b.rows[30];
      if (!ra || !rb || !ra.money?.invest || !rb.money?.invest) continue;
      expect(a.rows[29].bank).toBe(b.rows[29].bank);
      expect(a.rows[29].investWay).toBe("예금과 적금");
      expect(ra.investWay).toBe("지수 펀드");
      expect(rb.investWay).toBe("가상자산");
      expect(ra.story.some((l) => l.id === "invest_switch")).toBe(true);
      const ret = yearReturns(createRng(seed).fork("mkt30")).ret;
      const want = (ret.index - P.depositRate) / (ret.crypto - P.depositRate);
      if (Math.abs(rb.money.invest) >= 100) expect(ra.money.invest / rb.money.invest).toBeCloseTo(want, 1);
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });

  it("버튼을 누르지 않은 판은 투자 줄이 없다", () => {
    const { life } = play(7);
    expect(life.rows.every((r) => !r.money?.invest)).toBe(true);
    expect(life.rows.some((r) => r.story.some((l) => l.id === "invest_swing" || l.id === "invest_retire" || l.id === "invest_switch"))).toBe(false);
  });
});

describe("투자 바꾸기 카드", () => {
  it("크게 오르내린 다음 해 카드는 한 판에 3번을 넘지 않고, 줄이기 카드는 한 번, 다른 카드와 같은 해에 겹치지 않는다", () => {
    let swings = 0, retires = 0;
    for (let seed = 1; seed <= 120; seed++) {
      const { asked } = play(seed, { firstPay: 4 }); // 가장 크게 흔들리는 가상자산
      const sw = asked.filter(([, id]) => id === "invest_swing");
      const rt = asked.filter(([, id]) => id === "invest_retire");
      expect(sw.length).toBeLessThanOrEqual(3);
      expect(rt.length).toBeLessThanOrEqual(1);
      for (const [a] of [...sw, ...rt]) expect(asked.filter(([x]) => x === a).length).toBe(1);
      swings += sw.length; retires += rt.length;
    }
    expect(swings).toBeGreaterThan(0);
    expect(retires).toBeGreaterThan(0);
  });

  it("은퇴 무렵 카드를 기본으로 넘기면 다음 해부터 예금만 한다", () => {
    for (let seed = 1; seed <= 60; seed++) {
      const { life, asked } = play(seed, { firstPay: 1 });
      const at = asked.find(([, id]) => id === "invest_retire")?.[0];
      if (at === undefined) continue;
      expect(life.rows[at].investWay).toBe("예금과 적금");
      expect(life.rows.slice(at + 1).every((r) => !r.money?.invest)).toBe(true);
      return;
    }
    throw new Error("줄이기 카드가 나온 판이 없다");
  });
});

describe("연간 결산의 투자 줄", () => {
  it("굴린 돈이 있는 해의 결산에 투자 손익이 나온다", () => {
    const { life } = play(3, { button: { age: 25, pick: 1 } });
    const rows = life.rows.filter((r) => r.money?.invest);
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) expect(yearSum(r)).toMatch(/투자 [+−]\d/);
    const plain = life.rows.find((r) => r.age >= 19 && (r.status === "job" || r.status === "selfemp") && !r.money?.invest);
    if (plain) expect(yearSum(plain)).not.toContain("투자");
  });
});
