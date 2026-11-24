import { describe, expect, it } from "vitest";
import { createRng } from "../engine/rng";
import { chancePct, chanceWord, GRIT, PREP, type ChanceSpec } from "./chance";
import { BIGCO_CHANCE, EVENTS } from "./events";
import { lifeRun, type Life, type StoryLine } from "./simulate";
import { rollSummary } from "./result";
import { rollTag } from "./shareCards";

const S = (v: number) => ({ health: v, mind: v, skill: v, bond: v });
const spec: ChanceSpec = { base: 65, min: 45, max: 85, bar: "skill", fail: { line: "x", fx: {} } };

describe("게임 속 확률 계산(P1·P2·P3)", () => {
  it("기본 + (막대−50)×0.3, 5% 단위, 항목 범위 안", () => {
    expect(chancePct(spec, S(50), 3, false)).toBe(65);
    expect(chancePct(spec, S(100), 3, false)).toBe(80);
    expect(chancePct(spec, S(0), 3, false)).toBe(50);
    expect(chancePct({ ...spec, base: 5, min: 0, max: 100 }, S(0), 3, false)).toBe(10); // 전체 범위 10~90
  });
  it("형편 분위는 진로 준비에만 ±6%p", () => {
    expect(chancePct(BIGCO_CHANCE, S(50), 5, false)).toBe(40);
    expect(chancePct(BIGCO_CHANCE, S(50), 1, false)).toBe(30);
    expect(chancePct(spec, S(50), 5, false)).toBe(65);
  });
  it(`연속 실패 보정은 +${GRIT}%p이고 90%를 넘지 않는다`, () => {
    expect(chancePct(BIGCO_CHANCE, S(50), 3, true)).toBe(50);
    expect(chancePct(spec, S(100), 3, true)).toBe(90);
  });
  it("말: 70%↑ 가능성 높음 · 40~65% 반반 · 40%↓ 도전", () => {
    expect([chanceWord(70), chanceWord(65), chanceWord(40), chanceWord(35)]).toEqual(["가능성 높음", "반반", "반반", "도전"]);
  });
  it("1만 번 굴리면 보인 확률과 ±1.5%p 안으로 맞는다", () => {
    for (const pct of [10, 35, 65, 90]) {
      const r = createRng(7).fork("chance");
      let ok = 0;
      for (let i = 0; i < 10000; i++) if (r.next() * 100 < pct) ok++;
      expect(Math.abs(ok / 100 - pct)).toBeLessThan(1.5);
    }
  });
});

/** 진로에서 대기업(2)을 고르고, 다시 도전 질문엔 한 번만 retry(그다음엔 다른 길), 이직 제안엔 move를 고르는 인생 */
function drive(seed: number, o: { retry: boolean; move: boolean }) {
  const run = lifeRun(seed, { interactive: true });
  const asked: { id: string; pcts: (number | undefined)[] }[] = [];
  let r = run.next(undefined);
  let retried = 0;
  while (!r.done) {
    const v = r.value;
    if (v.kind === "event") {
      asked.push({ id: v.event.id, pcts: v.event.options.map((x) => x.pct) });
      const pick = v.event.id === "track" ? 2 : v.event.id === "bigco_retry" ? (o.retry && retried++ < 1 ? 0 : 2) : v.event.id === "job_offer" ? (o.move ? 0 : 1) : undefined;
      r = run.next(pick);
    } else r = run.next(v.kind === "decision" ? v.default : undefined);
  }
  return { life: r.value as Life, asked };
}
const lines = (l: Life): StoryLine[] => l.rows.flatMap((x) => x.story);

describe("대기업 준비(P6)", () => {
  const runs = Array.from({ length: 120 }, (_, i) => drive(i + 1, { retry: true, move: false }));
  it("고를 때 기본 선택에는 확률이 없고 대기업에는 있다", () => {
    const t = runs[0].asked.find((a) => a.id === "track")!;
    expect(t.pcts[0]).toBeUndefined();
    expect(t.pcts[2]).toBeGreaterThanOrEqual(10);
  });
  it("합격하면 첫 일자리가 300인 이상, 굴린 줄에는 보인 확률이 남는다", () => {
    let pass = 0;
    for (const { life } of runs) {
      const ls = lines(life);
      const p = ls.find((x) => x.id === "bigco_pass");
      if (p) { pass++; expect(life.job?.size).toBe("300인 이상"); expect(p.roll?.ok).toBe(true); }
      for (const x of ls.filter((y) => y.id === "bigco_fail")) expect(x.roll?.ok).toBe(false);
      // 2026-11-10: 불합격 뒤 해마다 선택하는 구조라 횟수 상한은 없다. 대신 불합격마다 같은 해에 선택 줄이 있어야 한다(선택 없는 입사 방지)
      for (const x of life.rows.filter((r) => r.story.some((y) => y.id === "bigco_fail"))) expect(x.story.some((y) => y.id === "bigco_retry")).toBe(true);
    }
    expect(pass).toBeGreaterThan(20);
    expect(pass).toBeLessThan(100);
  });
  it("첫 도전에 떨어지면 한 번 더 물어보고, 그 선택지에도 확률이 보인다", () => {
    const r = runs.find((x) => x.asked.some((a) => a.id === "bigco_retry"))!;
    const q = r.asked.find((a) => a.id === "bigco_retry")!;
    expect(q.pcts[0]).toBeGreaterThanOrEqual(10);
    expect(q.pcts[1]).toBeUndefined();
  });
});

describe("이직(P6)", () => {
  it("옮긴다를 고르면 확률을 굴려 성공 줄이나 실패 줄이 남는다", () => {
    const offer = EVENTS.find((e) => e.id === "job_offer")!;
    let ok = 0, fail = 0;
    for (let seed = 1; seed <= 150; seed++) {
      for (const x of lines(drive(seed, { retry: false, move: true }).life).filter((y) => y.id === "job_offer")) {
        expect(x.roll).toBeDefined();
        if (x.roll!.ok) { ok++; expect(x.text).toMatch(/^새 직장 .+에 첫 출근을 했습니다\./); } else { fail++; expect(x.text).toBe(offer.options[0].chance!.fail.line); } // 2026-11-06: 어느 회사로 옮겼는지 이름이 보인다
      }
    }
    expect(ok).toBeGreaterThan(fail);
    expect(fail).toBeGreaterThan(0);
  });
});

describe("결과·공유에 굴림 반영(확률 5단계)", () => {
  const life = Array.from({ length: 60 }, (_, i) => drive(i + 1, { retry: true, move: true }).life).find((l) => lines(l).some((x) => x.roll))!;
  it("결과 가계부에 굴린 횟수와 성공 수가 맞게 잡힌다", () => {
    const rs = rollSummary(life);
    const rolled = lines(life).filter((x) => x.roll);
    expect(rs.n).toBe(rolled.length);
    expect(rs.ok).toBe(rolled.filter((x) => x.roll!.ok).length);
  });
  it("굴린 줄의 꼬리말은 확률과 성패를 적는다", () => {
    expect(rollTag({ roll: { pct: 55, ok: true } })).toBe("게임 확률 55% · 성공");
    expect(rollTag({ roll: { pct: 30, ok: false } })).toBe("게임 확률 30% · 실패");
    expect(rollTag({})).toBe("");
  });
});

describe("이직 준비 태도가 이직 확률을 올린다(2026-11-04 결정)", () => {
  it("옮기는 선택에만 +10%p, 범위 90% 안", () => {
    const mv: ChanceSpec = { ...spec, move: true };
    expect(chancePct(mv, S(50), 3, false, true)).toBe(65 + PREP);
    expect(chancePct(spec, S(50), 3, false, true)).toBe(65);
    expect(chancePct(mv, S(100), 3, true, true)).toBe(90);
  });

  it("직장 시기에 이직 준비를 고르면 이직 제안의 옮긴다에 +10%p 칩이 붙는다", () => {
    const pcts = (prep: boolean) => {
      const out: { age: number; pct: number; prep?: boolean }[] = [];
      for (let s = 1; s <= 300 && out.length < 8; s++) {
        const run = lifeRun(s, { interactive: true, focus: () => (prep ? "prep" : "endure") });
        let r = run.next(undefined);
        while (!r.done) {
          const v = r.value;
          if (v.kind === "event") {
            const o = v.event.options.find((x) => x.chance?.move);
            if (o && o.pct !== undefined) out.push({ age: v.age, pct: o.pct, prep: o.prep });
            r = run.next(undefined);
          } else r = run.next(v.kind === "decision" ? v.default : undefined);
        }
      }
      return out;
    };
    const on = pcts(true), off = pcts(false);
    expect(on.length).toBeGreaterThan(0);
    expect(on.every((x) => x.prep)).toBe(true);
    expect(off.every((x) => !x.prep)).toBe(true);
    const avg = (a: { pct: number }[]) => a.reduce((t, x) => t + x.pct, 0) / a.length;
    expect(avg(on)).toBeGreaterThan(avg(off));
  }, 120_000);
});

describe("검진 미루기 위험(12차 N11)", () => {
  const opt = EVENTS.find((e) => e.id === "checkup")!.options[2];
  it("'일 끝낸 뒤 받는다'에만 건강 기준 확률이 있고 정답 선택지가 되지 않는다", () => {
    expect(opt.label).toBe("이번 일을 끝낸 뒤 받는다");
    expect(opt.chance?.bar).toBe("health");
    expect(opt.chance?.fail.fx.health).toBeLessThan(0);
    for (const o of EVENTS.find((e) => e.id === "checkup")!.options.slice(0, 2)) expect(o.chance).toBeUndefined();
  });
  it("건강이 보통이면 75%, 범위는 55~90%", () => {
    const c = opt.chance!;
    expect(chancePct(c, S(50), 3, false)).toBe(75);
    expect(chancePct(c, S(0), 3, false)).toBe(60);
    expect(chancePct(c, S(100), 3, false)).toBe(90);
  });
});
