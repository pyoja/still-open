"use client";
// 인생 기록: 나이 + 문장(80억식). 같은 나이의 줄은 한 묶음으로, 해가 바뀌면 구분선.
// 좋은 일 ▲ 초록 · 나쁜 일 ▼ 빨강(색과 기호를 함께 써서 색만으로 뜻을 전하지 않는다). 세로 스크롤만, 긴 문장은 줄바꿈.
import { useEffect, useRef } from "react";
import { NoteLine } from "@/components/ui";
import type { LogLine } from "@/lib/life/narrate";

export type UiLine = LogLine & { pick?: boolean };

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

const MARK = { good: "▲", bad: "▼", plain: "" } as const;
const SR = { good: "좋은 일: ", bad: "나쁜 일: ", plain: "" } as const;

export function LifeLog({ log }: { log: UiLine[] }) {
  const box = useRef<HTMLOListElement>(null);
  const nearBottom = useRef(true);
  const groups = groupByAge(log);

  // 새 줄이 들어오면 맨 아래로(읽던 위치를 올려 둔 경우는 그대로 둔다)
  useEffect(() => {
    const el = box.current;
    if (el && nearBottom.current) el.scrollTop = el.scrollHeight;
  }, [log.length]);

  return (
    <ol
      ref={box}
      onScroll={(e) => { const el = e.currentTarget; nearBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40; }}
      className="flex max-h-[min(420px,50vh)] min-h-[160px] flex-col overflow-y-auto overflow-x-hidden pr-1"
      aria-live="polite"
      aria-label="인생 기록"
      tabIndex={0}
    >
      {groups.length === 0 && <li className="text-sm text-ink-2">아직 기록이 없습니다. 아기는 자라는 중입니다.</li>}
      {groups.map((g, gi) => (
        <li key={gi} className={`grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-2 py-2 ${gi > 0 ? "border-t border-rule" : ""}`}>
          <span className="pt-0.5 font-mono text-xs font-bold text-ink-2">{g.age}세</span>
          <ul className="flex min-w-0 flex-col gap-1.5">
            {g.lines.map((l, i) => (
              <li key={i} className="reveal min-w-0 break-words text-sm leading-snug" style={{ animationDuration: "0.25s" }}>
                {l.pick ? (
                  <span className="text-xs text-ink-2">{l.text}</span>
                ) : (
                  <span className={l.tone === "good" ? "font-semibold text-open" : l.tone === "bad" ? "font-semibold text-seal" : ""}>
                    {MARK[l.tone] && <span aria-hidden="true" className="mr-1 text-xs">{MARK[l.tone]}</span>}
                    <span className="sr-only">{SR[l.tone]}</span>
                    {l.text}
                  </span>
                )}
                {l.note && <NoteLine className="mt-0.5" text={l.note.text} id={l.note.id} />}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
