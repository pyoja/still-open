import { describe, expect, it } from "vitest";
import { lifeRun, type Life, type YearRow } from "./simulate";

// 이야기 흐름 순서 시험(2026-12-17, 규칙 가).
// 한 해에 결정 창은 하나, 큰일(전역, 졸업, 첫 취업, 결혼, 출산, 창업, 은퇴)도 하나씩만.
// 졸업 이야기가 전역보다 앞서지 않고, 일한 적 있는 사람에게 "첫 취업" 이야기가 나오지 않는다.

const N = Number(process.env.FLOW_N ?? (process.env.DEEP_TEST ? 3000 : 1000));
const SEED0 = 910000;
const BUNDLE: Record<string, string> = { track: "track", major: "track", startup: "startup", shop_kind: "startup" };
const FIRST_JOB_STORY = /^(y_w_first_day|y_w_firstpay|y_w_mistake|y_w_quit_urge|wk_yr_newbie|cast_boss_meet|cast_peer_meet|cu_first_salary)$/;

interface Run { life: Life; windows: Map<number, string[]>; }

function play(seed: number): Run {
  const run = lifeRun(seed, { interactive: true });
  const windows = new Map<number, string[]>();
  let r = run.next(undefined);
  while (!r.done) {
    const v = r.value;
    if (v.kind === "event") {
      const id = v.event.id;
      const key = BUNDLE[id] ?? id;
      const arr = windows.get(v.age) ?? [];
      if (!arr.includes(key)) arr.push(key);
      windows.set(v.age, arr);
      r = run.next(0);
    } else r = run.next(v.kind === "decision" ? v.default : undefined);
  }
  return { life: r.value as Life, windows };
}

/** 한 해에 일어난 큰일 이름들 */
export function bigEvents(rows: YearRow[]): Map<number, string[]> {
  const out = new Map<number, string[]>();
  const add = (age: number, k: string) => out.set(age, [...(out.get(age) ?? []), k]);
  let worked = false;
  let retired = false;
  let startup = false;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const prev = rows[i - 1];
    if (prev?.status === "military" && row.status !== "military") add(row.age, "전역");
    if (prev?.status === "college" && row.status !== "college") add(row.age, "졸업");
    const working = row.status === "job" || row.status === "selfemp";
    if (working && !worked) { worked = true; if (row.status !== "selfemp") add(row.age, "첫취업"); } // 첫 일이 가게면 창업 하나로 센다
    if (row.status === "selfemp" && !startup) { startup = true; add(row.age, "창업"); }
    if (row.status !== "selfemp") startup = false;
    if (row.events.some((e) => e === "결혼" || e === "재혼")) add(row.age, "결혼");
    if (row.events.some((e) => /째 출생$/.test(e))) add(row.age, "출산");
    if (row.status === "retired" && !retired) { retired = true; add(row.age, "은퇴"); }
  }
  return out;
}

describe("이야기 흐름 순서", () => {
  const runs: Run[] = [];
  for (let i = 0; i < N; i++) runs.push(play(SEED0 + i));

  it("한 해에 큰일은 하나까지(졸업과 첫 취업, 전역과 첫 취업은 한 줄기로 본다)", () => {
    const bad: string[] = [];
    runs.forEach((r, i) => {
      for (const [age, list] of bigEvents(r.life.rows)) {
        const rest = list.filter((k) => k !== "첫취업");
        const chain = list.includes("첫취업") && rest.length === 1 && (rest[0] === "전역" || rest[0] === "졸업");
        if (list.length > 1 && !chain) bad.push(`seed ${SEED0 + i} ${age}세 ${list.join("+")}`);
      }
    });
    expect(bad.slice(0, 5)).toEqual([]);
  });

  it("한 해에 결정 창은 하나", () => {
    const bad: string[] = [];
    runs.forEach((r, i) => {
      for (const [age, list] of r.windows) if (list.length > 1) bad.push(`seed ${SEED0 + i} ${age}세 ${list.join("+")}`);
    });
    expect(bad.slice(0, 5)).toEqual([]);
  });

  it("졸업이 전역보다 앞서지 않고, 전역 해에는 결정 창이 없다", () => {
    const bad: string[] = [];
    runs.forEach((r, i) => {
      const big = bigEvents(r.life.rows);
      let discharge = -1;
      for (const [age, list] of big) if (list.includes("전역")) discharge = age;
      for (const [age, list] of big) {
        if (discharge >= 0 && list.includes("졸업") && age <= discharge) bad.push(`seed ${SEED0 + i} 졸업 ${age}세, 전역 ${discharge}세`);
      }
      if (discharge >= 0 && r.windows.has(discharge)) bad.push(`seed ${SEED0 + i} 전역 해 ${discharge}세에 창 ${r.windows.get(discharge)!.join("+")}`);
    });
    expect(bad.slice(0, 5)).toEqual([]);
  });

  it("일한 지 오래된 사람에게 첫 취업 이야기가 없다", () => {
    const bad: string[] = [];
    runs.forEach((r, i) => {
      let first = -1;
      for (const row of r.life.rows) {
        if (first < 0 && (row.status === "job" || row.status === "selfemp")) first = row.age;
        for (const s of row.story) {
          if (!s.id || !FIRST_JOB_STORY.test(s.id)) continue;
          const max = s.id.startsWith("y_w_") ? 3 : 1;
          if (first < 0 || row.age - first > max) bad.push(`seed ${SEED0 + i} ${row.age}세 ${s.id} (첫 일 ${first}세)`);
        }
      }
    });
    expect(bad.slice(0, 5)).toEqual([]);
  });

  it("출산은 결혼한 해가 아니다", () => {
    const bad: string[] = [];
    runs.forEach((r, i) => {
      for (const [age, list] of bigEvents(r.life.rows)) if (list.includes("결혼") && list.includes("출산")) bad.push(`seed ${SEED0 + i} ${age}세`);
    });
    expect(bad.slice(0, 5)).toEqual([]);
  });
});
