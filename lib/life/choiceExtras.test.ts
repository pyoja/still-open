// 이야기 5단계: 대표 선택지의 돈·확률·나중 일.
import { describe, expect, it } from "vitest";
import { CHOICES, CHOICE_BY_ID } from "./content";
import { CHOICE_EXTRAS } from "./content/choice_extras";
import { EXPLAIN_END } from "./content/style";
import { lifeRun, type Life, type StoryLine } from "./simulate";

/** 돈·확률·나중 일이 붙은 선택지가 오면 그것을 고르는 인생 */
function play(seed: number) {
  const run = lifeRun(seed, { interactive: true });
  const asked: { id: string; pick: number; pct?: number; cash?: number }[] = [];
  let r = run.next(undefined);
  while (!r.done) {
    const v = r.value;
    if (v.kind === "event") {
      const x = CHOICE_EXTRAS[v.event.id];
      const pick = x ? Number(Object.keys(x)[0]) : undefined;
      if (pick !== undefined) asked.push({ id: v.event.id, pick, pct: v.event.options[pick].pct, cash: v.event.options[pick].cash });
      r = run.next(pick);
    } else r = run.next(v.kind === "decision" ? v.default : undefined);
  }
  return { life: r.value as Life, asked };
}
const lines = (l: Life): StoryLine[] => l.rows.flatMap((x) => x.story);

describe("선택지 돈·확률·나중 일", () => {
  it("대표 선택지 30개(밀린 월급 포함)에 붙어 있고, 기본 선택에는 없다", () => {
    const ids = new Set([...Object.keys(CHOICE_EXTRAS), ...CHOICES.filter((c) => c.options.some((o) => o.chance || o.cash !== undefined || o.later)).map((c) => c.id)]);
    expect(ids.size).toBeGreaterThanOrEqual(30);
    for (const [id, x] of Object.entries(CHOICE_EXTRAS)) {
      const d = CHOICE_BY_ID.get(id);
      expect(d, id).toBeDefined();
      for (const i of Object.keys(x).map(Number)) {
        expect(d!.options[i], `${id}.${i}`).toBeDefined();
        expect(i, `${id}: 기본 선택`).not.toBe(d!.def);
      }
    }
  });

  it("나중 일·실패 줄도 설명으로 끝나지 않는다", () => {
    for (const c of CHOICES) for (const o of c.options) {
      if (o.later) expect(o.later.line).not.toMatch(EXPLAIN_END);
      if (o.chance) expect(o.chance.fail.line).not.toMatch(EXPLAIN_END);
    }
  });

  it("밀린 월급 장면에는 고용노동부 1350 도움 줄이 붙는다", () => {
    expect(CHOICE_BY_ID.get("wkc_unpaid_wage")?.help).toBe("wage");
  });

  const runs = Array.from({ length: 150 }, (_, i) => play(i + 1));

  it("확률이 붙은 선택지는 물을 때 확률이 보이고, 고르면 굴린 줄이 남는다", () => {
    const withPct = runs.flatMap((x) => x.asked).filter((a) => CHOICE_EXTRAS[a.id][a.pick].chance);
    expect(withPct.length).toBeGreaterThan(10);
    for (const a of withPct) expect(a.pct).toBeGreaterThanOrEqual(10);
    let rolled = 0;
    for (const { life } of runs) for (const s of lines(life)) if (s.roll && CHOICE_EXTRAS[s.id ?? ""]) { rolled++; expect(s.roll.pct).toBeGreaterThanOrEqual(10); }
    expect(rolled).toBeGreaterThan(10);
  });

  it("돈이 붙은 선택을 고르면 그 줄에 통장 변화가 붙는다", () => {
    let n = 0;
    for (const { life } of runs) for (const s of lines(life)) {
      const x = CHOICE_EXTRAS[s.id ?? ""];
      if (!x || s.roll?.ok === false) continue;
      const cash = Object.values(x)[0].cash;
      if (cash !== undefined) { n++; expect(s.cash).toBe(cash); }
    }
    expect(n).toBeGreaterThan(10);
  });

  it("나중 일은 몇 해 뒤 한 줄로 온다", () => {
    let n = 0;
    for (const { life } of runs) {
      const ls = life.rows.flatMap((r) => r.story.map((s) => ({ age: r.age, s })));
      for (const { age, s } of ls) {
        if (!s.id?.endsWith("_later") || !CHOICE_EXTRAS[s.id.replace(/_later$/, "")]) continue;
        n++;
        const src = s.id.replace(/_later$/, "");
        const at = ls.find((y) => y.s.id === src)?.age;
        expect(at, s.id).toBeDefined();
        expect(age).toBeGreaterThan(at!);
      }
    }
    expect(n).toBeGreaterThan(5);
  });
});
