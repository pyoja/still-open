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
    for (const { life } of runs) for (const row of life.rows) for (const s of row.story) {
      const x = CHOICE_EXTRAS[s.id ?? ""];
      if (!x || s.roll?.ok === false || row.age < 19) continue; // 19세 전 돈은 문장으로만(2026-11-05 사용자 결정)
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

// 이야기 7단계: 처지를 바꾸는 선택(out). 성공했을 때만 다음 해 처지가 바뀐다.
function playWith(seed: number, want: Record<string, number>) {
  const run = lifeRun(seed, { interactive: true });
  let r = run.next(undefined);
  while (!r.done) {
    const v = r.value;
    if (v.kind === "event") r = run.next(want[v.event.id]);
    else r = run.next(v.kind === "decision" ? v.default : undefined);
  }
  return r.value as Life;
}
const okAt = (l: Life, id: string) => {
  const row = l.rows.find((x) => x.story.some((s) => s.id === id && (!s.roll || s.roll.ok)));
  return row?.age;
};

describe("처지를 바꾸는 선택(이야기 7단계)", () => {
  it("희망퇴직·밀린 월급에서 떠나면 다음 해 구직, 퇴직 전 가게를 열면 다음 해 자영업", () => {
    const cases: [string, number, string][] = [["wkc_early_retire", 0, "seeking"], ["wkc_unpaid_wage", 2, "seeking"], ["l_retire_next", 3, "selfemp"]];
    for (const [id, pick, want] of cases) {
      let hit = 0;
      for (let s = 1; s <= 4000 && hit < 5; s++) { // 희망퇴직 카드는 실직 카드(40~58세)와 겹쳐 드물다(2026-11-14). 60세 정년 뒤 더 드물어 범위를 넓힘(2026-11-17)
        const l = playWith(s, { [id]: pick });
        const a = okAt(l, id);
        if (a === undefined) continue;
        const next = l.rows.find((x) => x.age === a + 1);
        if (!next) continue;
        if (want === "seeking" && next.status === "retired") continue; // 떠난 이듬해가 은퇴 나이면 은퇴가 먼저다
        if (l.rows.find((x) => x.age === a)?.story.some((q) => q.id === "bridge_start")) continue; // 퇴직 뒤 일자리를 막 시작한 해의 카드는 건너뛴다(은퇴 나이를 60 안팎으로 옮긴 뒤 겹치는 해가 생김, 2026-12-17)
        expect(next.status, `${id} seed ${s} age ${a}`).toBe(want);
        hit++;
      }
      expect(hit, id).toBeGreaterThanOrEqual(3);
    }
  }, 400_000);

  it("이직에 성공하면 다음 해 월급이 남았을 때보다 높다", () => {
    let hit = 0, up = 0;
    for (let s = 1; s <= 3000 && hit < 10; s++) { // 반려동물 카드가 생겨 이직 카드가 드물어졌다(2026-11-14): 탐색 범위를 3000으로
      const moved = playWith(s, { wkc_change_job: 0 });
      const a = okAt(moved, "wkc_change_job");
      if (a === undefined) continue;
      const stay = playWith(s, { wkc_change_job: 1 });
      const m = moved.rows.find((x) => x.age === a + 1), st = stay.rows.find((x) => x.age === a + 1);
      if (!m || !st || m.status !== "job" || st.status !== "job") continue;
      if (st.income <= 250) { expect(m.income).toBeGreaterThanOrEqual(st.income); continue; } // 최저임금 환산 월급(2027년 값 약 223.6만 원, 6차 C1) 바닥(승진을 곱한 바닥 포함, C3)에 걸린 사람은 1.1배 인상이 보이지 않는다(2026-11-14)
      hit++;
      if (m.income > st.income) up++;
    }
    expect(hit).toBeGreaterThanOrEqual(3);
    expect(up).toBe(hit);
  }, 400_000);

  it("이직에 성공한 해 근속(tenure)은 0이고 다음 해부터 1로 다시 센다", () => {
    let hit = 0;
    for (let s = 1; s <= 3000 && hit < 3; s++) {
      const moved = playWith(s, { wkc_change_job: 0 });
      const a = okAt(moved, "wkc_change_job");
      if (a === undefined) continue;
      const m = moved.rows.find((x) => x.age === a), n = moved.rows.find((x) => x.age === a + 1);
      if (!m || !n || m.status !== "job" || n.status !== "job") continue;
      expect(m.tenure, `seed ${s} age ${a}`).toBe(0);
      expect(n.tenure, `seed ${s} age ${a + 1}`).toBe(1);
      hit++;
    }
    expect(hit).toBeGreaterThanOrEqual(3);
  }, 400_000);
});
