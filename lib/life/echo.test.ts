// 고른 것이 보이게(2026-11-12, intent/choice-payoff-share-rare.md 범위 1): 모든 선택지는 1~3년 안에 그 선택을 이어받는 줄(메아리)을 갖는다.
// 메아리는 둘 중 하나다. (1) 선택지의 나중 일(later, 1~3년 뒤 반드시 온다) (2) 선택지가 남긴 기억 태그를 3년 안쪽부터 받는 이야기 줄이나 선택.
import { describe, expect, it } from "vitest";
import { CHOICES, CHOICE_BY_ID, STORIES } from "./content";
import { ECHO_LATERS } from "./content/echo";
import { EXPLAIN_END, MAX_SENTENCE_LEN, MAX_SENTENCES } from "./content/style";
import { lifeRun, type Life } from "./simulate";

/** 메아리가 없어도 되는 선택지와 이유 */
const ALLOW = new Map<string, string>([
  ["l_pension_timing.1", "연금 수령을 미루면 결과(첫 입금)가 몇 해 뒤에야 온다. 나중 일이 5년 뒤로 정해져 있다(choice_extras.ts)"],
]);

/** 기억 태그를 받는 이야기 줄과 선택(받기 시작하는 해가 3년 안쪽인 것만) */
const takers = (tag: string) => [...STORIES, ...CHOICES].filter((d) => d.when?.mem === tag && (d.when.memAgo?.[0] ?? 0) <= 3);
const echoOf = (o: (typeof CHOICES)[number]["options"][number]) => (o.later && o.later.after >= 1 && o.later.after <= 3) || (o.mem ?? []).some((t) => takers(t).length > 0);

describe("선택 메아리(정적 검사)", () => {
  it("메아리 없는 선택지가 0개다(허용 목록 제외)", () => {
    const miss: string[] = [];
    for (const c of CHOICES) c.options.forEach((o, i) => { if (!echoOf(o) && !ALLOW.has(`${c.id}.${i}`)) miss.push(`${c.id}.${i} ${o.label}`); });
    expect(miss).toEqual([]);
  });

  it("메아리 표의 선택지는 모두 있고, 다른 나중 일에 가려지지 않는다", () => {
    for (const [id, m] of Object.entries(ECHO_LATERS)) {
      const c = CHOICE_BY_ID.get(id);
      expect(c, id).toBeDefined();
      for (const i of Object.keys(m).map(Number)) expect(c!.options[i]?.later, `${id}.${i}`).toBe(m[i]);
    }
  });

  it("메아리 줄은 효과와 돈 없이 한 줄 한두 문장, 습니다 체로 끝난다", () => {
    const split = (t: string) => t.split(/(?<=[가-힣)}"”'’][.?!])\s+/);
    for (const [id, m] of Object.entries(ECHO_LATERS)) for (const [i, x] of Object.entries(m)) {
      const at = `${id}.${i}`;
      expect(x.fx, at).toBeUndefined();
      expect(x.cash, at).toBeUndefined();
      expect(x.line, at).toMatch(/습니다\.$/);
      expect(x.line, at).not.toMatch(EXPLAIN_END);
      expect(x.line, at).not.toMatch(/아내|남편|배우자|어머니|아버지|출근|퇴근|신병|생활관|불침번|훈련소|공장/);
      const ss = split(x.line);
      expect(ss.length, at).toBeLessThanOrEqual(MAX_SENTENCES);
      for (const s of ss) expect(s.length, at).toBeLessThanOrEqual(MAX_SENTENCE_LEN);
    }
  });
});

/** 선택이 오면 씨앗에 따라 아무 선택지나 고르는 인생. 고른 선택(이야기 선택만)을 나이와 함께 남긴다 */
function playRandom(seed: number) {
  let r32 = seed * 2654435761 >>> 0;
  const rnd = () => { r32 = (Math.imul(r32, 1664525) + 1013904223) >>> 0; return r32 / 2 ** 32; };
  const run = lifeRun(seed, { interactive: true });
  const picks: { id: string; pick: number; age: number }[] = [];
  let r = run.next(undefined);
  while (!r.done) {
    const v = r.value;
    if (v.kind === "event" && CHOICE_BY_ID.has(v.event.id)) {
      const pick = Math.floor(rnd() * v.event.options.length);
      picks.push({ id: v.event.id, pick, age: v.age });
      r = run.next(pick);
    } else r = run.next(v.kind === "decision" ? v.default : undefined);
  }
  return { life: r.value as Life, picks };
}

describe("선택 메아리(1천 판)", () => {
  it("고른 뒤 3년 안에 메아리가 오는 비율이 95% 이상이다(실패한 확률 선택, 3년 안 사망, 군 복무로 밀린 해 제외)", () => {
    const tagOf = new Map(STORIES.map((d) => [d.id, d.when?.mem]));
    let n = 0, hit = 0;
    const missBy = new Map<string, number>(), totBy = new Map<string, number>();
    for (let s = 1; s <= 1000; s++) {
      const { life, picks } = playRandom(s);
      const rowAt = new Map(life.rows.map((x) => [x.age, x]));
      for (const p of picks) {
        const line = rowAt.get(p.age)?.story.find((x) => x.id === p.id);
        if (!line || line.roll?.ok === false) continue; // 실패한 선택은 실패 줄이 곧 결과다
        if (ALLOW.has(`${p.id}.${p.pick}`)) continue;
        const win = [1, 2, 3].map((k) => rowAt.get(p.age + k));
        if (win.some((x) => !x || x.status === "military")) continue;
        const o = CHOICE_BY_ID.get(p.id)!.options[p.pick];
        const tags = new Set(o.mem ?? []);
        n++; totBy.set(`${p.id}.${p.pick}`, (totBy.get(`${p.id}.${p.pick}`) ?? 0) + 1);
        const ok = win.some((x) => x!.story.some((y) => y.id === `${p.id}_later` || (y.id !== undefined && tags.has(tagOf.get(y.id) ?? "")) || (y.id !== undefined && tags.has(CHOICE_BY_ID.get(y.id)?.when?.mem ?? ""))));
        if (ok) hit++; else missBy.set(`${p.id}.${p.pick}`, (missBy.get(`${p.id}.${p.pick}`) ?? 0) + 1);
      }
    }
    const rate = hit / n;
    console.log(`선택 ${n}번 중 3년 안 메아리 ${hit}번(${(rate * 100).toFixed(1)}%). 빠진 것 많은 순: ${[...missBy].sort((a, b) => b[1] - a[1]).filter(([k, v]) => v / totBy.get(k)! > 0.1).map(([k, v]) => `${k}=${v}/${totBy.get(k)}`).join(", ")}`);
    expect(n).toBeGreaterThan(3000);
    expect(rate).toBeGreaterThanOrEqual(0.95);
  }, 600_000);
});
