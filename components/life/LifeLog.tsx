"use client";
// 인생 기록: 랜덤입사식 채팅창. 연도 머리줄("21세 · 사원 · 1년 차") 아래 번호 줄(1, 2, 3…).
// 색: 사건 id 표(lib/life/colorTable.ts)가 정한 전환점만 청록(좋음)/빨강(나쁨), 나머지는 기본색. 간격 규칙은 play/logColor.ts.
// 내 선택은 굵은 "결정: ..." 줄. 효과 칩과 +, − 기호는 보이지 않는다. 근거는 "자료" 줄.
// 최근이 아래, 새 줄이 들어오면 자동 스크롤(위로 올려 읽는 중이면 그대로).
import { Fragment, useEffect, useRef } from "react";
import { cite } from "@/lib/engine/data";
import type { States } from "@/lib/life/events";
import type { LogLine } from "@/lib/life/narrate";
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

/** 아는 사람 이름만 굵게(호칭과 조사는 그대로). 이름이 긴 것부터 찾는다 */
export function boldNames(text: string, names: string[]) {
  const ns = [...new Set(names)].filter((n) => n.length >= 2).sort((a, b) => b.length - a.length);
  if (ns.length === 0) return text;
  const esc = (n: string) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(${ns.map(esc).join("|")})`, "g");
  return text.split(re).map((part, i) => (i % 2 === 1 ? <b key={i}>{part}</b> : <Fragment key={i}>{part}</Fragment>));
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

/** log: 지금까지 나온 줄 전체, visible: 그중 화면에 보여 줄 줄 수(순차 표시), heads: 나이 → 머리줄 글, sums: 나이 → 그해 돈 결산 한 줄 */
export function LifeLog({ log, visible, heads, sums, names = [] }: { log: UiLine[]; visible?: number; heads?: Record<number, string>; sums?: Record<number, string>; names?: string[] }) {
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
            {sums?.[g.age] && <p className="mb-1 break-keep text-[13px] tabular-nums text-ink-2">{sums[g.age]}</p>}
            <ul className="flex flex-col divide-y divide-rule/70">
              {g.lines.map((l, i) => ({ l, i })).reverse().map(({ l, i }) => {
                if (l.pick) return <li key={i} className="reveal py-2 text-[16px] font-bold text-ink" style={{ animationDuration: "0.25s" }}>{l.text}</li>;
                const ink = l.color === "good" ? "font-bold text-[#1f8a7e] dark:text-[#5fd0c0]" : l.color === "bad" ? "font-bold text-seal" : ""; // 특별한 날만
                return (
                  <li key={i} className="reveal grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-2 py-2.5" style={{ animationDuration: "0.25s" }}>
                    <span className="pt-0.5 font-mono text-[15px] font-bold text-ink-2" aria-hidden="true">{nums[i]}</span>
                    <div className="min-w-0">
                      <p className={`break-keep break-words text-[17px] leading-relaxed ${ink}`}>{boldNames(l.text, names)}</p>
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
