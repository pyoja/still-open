"use client";
// 인생 기록: 랜덤입사식 채팅창. 연도 머리줄("21세 · 사원 · 1년 차") 아래 번호 줄(1, 2, 3…).
// 큰 좋은 일은 초록 굵게, 나쁜 일은 빨강 굵게, 나머지는 기본 글자색(narrate.ts lineMood). 줄 아래 효과 칩(빨강 ▼ / 초록 ▲). 통계는 초록 "통계" 줄.
// 최근이 아래, 새 줄이 들어오면 자동 스크롤(위로 올려 읽는 중이면 그대로).
import { useEffect, useRef } from "react";
import { NoteLine } from "@/components/ui";
import type { States } from "@/lib/life/events";
import type { LogLine } from "@/lib/life/narrate";
import { FxChips } from "./play/FxChips";

export type UiLine = LogLine & { pick?: boolean; fx?: Partial<States> };

export interface YearGroup { age: number; lines: UiLine[] }

/** 연속한 같은 나이의 줄을 한 묶음으로 */
export function groupByAge(log: UiLine[]): YearGroup[] {
  const out: YearGroup[] = [];
  for (const l of log) {
    const last = out[out.length - 1];
    if (last && last.age === l.age) last.lines.push(l);
    else out.push({ age: l.age, lines: [l] });
  }
  return out;
}

/** log: 지금까지 나온 줄 전체, visible: 그중 화면에 보여 줄 줄 수(순차 표시), heads: 나이 → 머리줄 글 */
export function LifeLog({ log, visible, heads }: { log: UiLine[]; visible?: number; heads?: Record<number, string> }) {
  const box = useRef<HTMLOListElement>(null);
  const nearBottom = useRef(true);
  const shown = visible ?? log.length;
  // 최신이 위, 과거가 아래. 번호는 일어난 순서 그대로(1, 2, 3…)
  const groups = groupByAge(log.slice(0, shown)).reverse();

  useEffect(() => {
    const el = box.current;
    if (el) {
      // 새 이야기는 위에 쌓이므로 스크롤은 맨 위에 둔다
      el.scrollTop = 0;
    }
  }, [shown]);

  return (
    <ol
      ref={box}
      onScroll={(e) => { const el = e.currentTarget; nearBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40; }}
      className="flex h-full min-h-0 flex-col overflow-y-auto overflow-x-hidden px-4 pr-3"
      aria-live="polite"
      aria-label="인생 기록"
      tabIndex={0}
    >
      {groups.length === 0 && <li className="text-base text-ink-2">아직 기록이 없습니다. 아기는 자라는 중입니다.</li>}
      {groups.map((g, gi) => {
        // 한 해 안의 번호는 일어난 순서, 화면에는 최신 줄이 위
        const nums: number[] = [];
        let c = 0;
        g.lines.forEach((l, i) => { if (!l.pick && !l.quiet) nums[i] = ++c; });
        return (
          <li key={gi} className={`py-3 ${gi > 0 ? "border-t-2 border-rule" : ""}`}>
            <p className="mb-1 text-[15px] font-bold text-ink-2">{g.age}세{heads?.[g.age] ? ` · ${heads[g.age]}` : ""}</p>
            <ul className="flex flex-col divide-y divide-rule/70">
              {g.lines.map((l, i) => ({ l, i })).reverse().map(({ l, i }) => {
                if (l.quiet) return <li key={i} className="reveal flex flex-wrap items-center gap-2 py-1.5 text-[13px] text-ink-2" style={{ animationDuration: "0.25s" }}><span>자라며 달라진 것</span><FxChips fx={l.fx} /></li>;
                if (l.pick) return <li key={i} className="reveal py-2 text-[15px] font-bold text-ink-2" style={{ animationDuration: "0.25s" }}>{l.text}</li>;
                const ink = l.mood === "big" ? "font-bold text-open" : l.mood === "bad" ? "font-bold text-seal" : ""; // 색 규칙(S1): 큰 좋은 일 초록 굵게, 나쁜 일 빨강 굵게
                return (
                  <li key={i} className="reveal grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-2 py-2.5" style={{ animationDuration: "0.25s" }}>
                    <span className="pt-0.5 font-mono text-[15px] font-bold text-ink-2" aria-hidden="true">{nums[i]}</span>
                    <div className="min-w-0">
                      <p className={`break-words text-[17px] leading-relaxed ${ink}`}>{l.text}</p>
                      <FxChips fx={l.fx} cash={l.cash} className="mt-1" />
                      {l.note && <NoteLine className="mt-1.5" text={l.note.text} id={l.note.id} />}
                      {l.back && <p className="mt-0.5 text-[12px] text-ink-2">↩ {l.back}</p>}
                      {l.help && <p className="mt-1 text-[13px] text-ink-2">☎ {l.help}</p>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}
