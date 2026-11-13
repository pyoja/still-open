"use client";
// 인생 기록: 랜덤입사식 채팅창. 연도 머리줄("21세 · 사원 · 1년 차") 아래 번호 줄(1, 2, 3…).
// 색: 사건 id 표(lib/life/colorTable.ts)가 정한 전환점만 청록(좋음)/빨강(나쁨), 나머지는 기본색. 간격 규칙은 play/logColor.ts.
// 번호 옆에는 분류 아이콘(가족, 친구와 연애, 학교와 일, 돈과 몸, 마음과 동네)을 회색 한 색으로 둔다(색은 문장에만).
// 내 선택은 굵은 "결정: ..." 줄. 효과 칩과 +, − 기호는 보이지 않는다. 근거는 "자료" 줄.
// 최근이 아래, 새 줄이 들어오면 자동 스크롤(위로 올려 읽는 중이면 그대로).
import { useEffect, useRef, type ReactNode } from "react";
import { cite } from "@/lib/engine/data";
import type { States } from "@/lib/life/events";
import type { LogLine } from "@/lib/life/narrate";
import { GROUP_LABEL, groupOf, type Group } from "@/lib/life/colorTable";
import { colorFlags } from "./play/logColor";

export type UiLine = LogLine & { pick?: boolean; fx?: Partial<States> };


/** 연속한 같은 나이의 줄을 한 묶음으로 */
export function groupByAge<T extends UiLine>(log: T[]): { age: number; lines: T[] }[] {
  const out: { age: number; lines: T[] }[] = [];
  for (const l of log) {
    const last = out[out.length - 1];
    if (last && last.age === l.age) last.lines.push(l);
    else out.push({ age: l.age, lines: [l] });
  }
  return out;
}

/** 분류 아이콘: 12px 픽셀풍 회색 도형. 뜻은 aria-label로 읽힌다 */
const ICON: Record<Group, ReactNode> = {
  family: <path d="M2 7 8 2l6 5v7H2zM6 14V9h4v5" />,                       // 집
  people: <path d="M8 14 2.5 8.5a3.2 3.2 0 0 1 5.5-3.3 3.2 3.2 0 0 1 5.5 3.3z" />, // 하트
  work: <path d="M2 5h12v9H2zM6 5V2h4v3M2 9h12" />,                        // 가방
  money: <path d="M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zM8 5v6M6 7h4M6 9.5h4" />, // 동전
  mind: <path d="M4 12a3 3 0 0 1 0-6 4 4 0 0 1 7.5-1A3.5 3.5 0 0 1 12 12z" />, // 구름
};
function GroupIcon({ group }: { group: Group }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" role="img" aria-label={GROUP_LABEL[group]} className="mt-1 text-ink-2/70" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
      <title>{GROUP_LABEL[group]}</title>
      {ICON[group]}
    </svg>
  );
}

/** 근거 자료 줄: 굵은 "자료" + 회색 본문 + 괄호 출처(monospace) */
function SourceLine({ text, id, className = "" }: { text: string; id: string; className?: string }) {
  const c = cite(id);
  return (
    <p className={`text-[14px] leading-snug text-ink-2 ${className}`}>
      <b className="mr-1.5 text-ink">자료</b>{text} <span className="font-mono text-[13px]">({c.source.split("·")[0].trim()}, {c.year})</span>
    </p>
  );
}

/** log: 지금까지 나온 줄 전체, visible: 그중 화면에 보여 줄 줄 수(순차 표시), heads: 나이 → 머리줄 글 */
export function LifeLog({ log, visible, heads }: { log: UiLine[]; visible?: number; heads?: Record<number, string> }) {
  const box = useRef<HTMLOListElement>(null);
  const nearBottom = useRef(true);
  const shown = visible ?? log.length;
  // 최신이 위, 과거가 아래. 번호는 일어난 순서 그대로(1, 2, 3…)
  const flags = colorFlags(log.slice(0, shown));
  const groups = groupByAge(log.slice(0, shown).map((l, k) => ({ ...l, color: flags[k] }))).reverse();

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
      className="flex h-full min-h-0 flex-col overflow-y-auto overflow-x-hidden px-4 pr-3 [scrollbar-gutter:stable]"
      aria-live="polite"
      aria-label="인생 기록"
      tabIndex={0}
    >
      {groups.length === 0 && <li className="text-base text-ink-2">아직 기록이 없습니다. 아기는 자라는 중입니다.</li>}
      {groups.map((g, gi) => {
        // 한 해 안의 번호는 일어난 순서, 화면에는 최신 줄이 위
        const nums: number[] = [];
        let c = 0;
        g.lines.forEach((l, i) => { if (!l.pick) nums[i] = ++c; });
        return (
          <li key={gi} className={`py-3 ${gi > 0 ? "border-t-2 border-rule" : ""}`}>
            <p className="mb-1 text-[15px] font-bold text-ink-2">{g.age}세{heads?.[g.age] ? ` · ${heads[g.age]}` : ""}</p>
            <ul className="flex flex-col divide-y divide-rule/70">
              {g.lines.map((l, i) => ({ l, i })).reverse().map(({ l, i }) => {
                if (l.pick) return <li key={i} className="reveal py-2 text-[16px] font-bold text-ink" style={{ animationDuration: "0.25s" }}>{l.text}</li>;
                const ink = l.color === "good" ? "font-bold text-[#1f8a7e] dark:text-[#5fd0c0]" : l.color === "bad" ? "font-bold text-seal" : ""; // 특별한 날만
                return (
                  <li key={i} className="reveal grid grid-cols-[1.5rem_1rem_minmax(0,1fr)] gap-x-2 py-2.5" style={{ animationDuration: "0.25s" }}>
                    <span className="pt-0.5 font-mono text-[15px] font-bold text-ink-2" aria-hidden="true">{nums[i]}</span>
                    <GroupIcon group={groupOf(l)} />
                    <div className="min-w-0">
                      <p className={`break-keep break-words text-[17px] leading-relaxed ${ink}`}>{l.text}</p>
                      {l.note && <SourceLine className="mt-1.5" text={l.note.text} id={l.note.id} />}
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
