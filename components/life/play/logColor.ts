// 인생 기록의 색 규칙(2026-11-13, intent/second-play-14.md 항목 1).
// 색은 사건 id 표(lib/life/colorTable.ts)로 정하고, 이 파일은 "얼마나 자주 칠하는가"만 정한다.
//  - A등급(결혼, 아이 출생, 사별, 부모 별세, 이혼, 사망)은 언제나 칠한다.
//  - B등급은 최근 10줄 안에 색 줄(A 포함)이 3줄 이하, 바로 앞 줄이 색이면 건너뜀, 한 해에 3줄 이하, 같은 id는 5년에 한 번.
//    우선 표시(첫 취업, 실직)는 창이 꽉 차도 한 칸 더 받는다(연달아 금지는 그대로).
//  - 고른 줄(pick)은 색이 없다.
import type { LogLine } from "@/lib/life/narrate";
import { ruleOf, type Color as C } from "@/lib/life/colorTable";

export type Color = C | null;
type Row = Pick<LogLine, "text" | "tone" | "cash" | "help" | "id" | "age"> & { pick?: boolean; roll?: LogLine["roll"] };

export const WINDOW = 10;
export const WINDOW_MAX = 3;
export const YEAR_MAX = 3;
export const SAME_ID_YEARS = 5;

/** 간격 규칙을 보기 전에, 표가 말하는 색 */
export const rawColor = (l: Row): Color => ruleOf(l)?.c ?? null;

/** 시간 순서 줄(고른 줄 pick은 건너뜀)에 색을 붙인다. 결과 배열은 입력과 같은 길이 */
export function colorFlags(lines: Row[]): Color[] {
  const out: Color[] = [];
  const recent: boolean[] = []; // 최근 줄들이 칠해졌는지(pick 제외)
  const lastAge = new Map<string, number>(); // id → 마지막으로 칠한 나이
  const yearCount = new Map<number, number>(); // 나이 → 그해 칠한 줄 수
  for (const l of lines) {
    if (l.pick) { out.push(null); continue; }
    const r = ruleOf(l);
    let c: Color = r?.c ?? null;
    if (r && r.g === "B") {
      const inWindow = recent.slice(-(WINDOW - 1)).filter(Boolean).length; // 이번 줄 포함 10줄 창
      const limit = WINDOW_MAX + (r.prio ? 1 : 0);
      const ago = l.id !== undefined && lastAge.has(l.id) ? l.age - lastAge.get(l.id)! : Infinity;
      if (recent[recent.length - 1] || inWindow >= limit || (yearCount.get(l.age) ?? 0) >= YEAR_MAX || ago < SAME_ID_YEARS) c = null;
    }
    recent.push(!!c);
    if (c) {
      if (l.id !== undefined) lastAge.set(l.id, l.age);
      yearCount.set(l.age, (yearCount.get(l.age) ?? 0) + 1);
    }
    out.push(c);
  }
  return out;
}
