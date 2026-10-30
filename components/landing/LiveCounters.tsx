"use client";

import { CLOSES_ID, OPENS_ID, OPENS_PER_DAY, CLOSES_PER_DAY, CLOSE_PERIOD_S, OPEN_PERIOD_S, ago, closesToday, eventText, opensToday, recentEvents } from "@/lib/landing/rates";
import { Cite } from "../ui";
import { useNow } from "./hooks";

const fmt = (n: number) => n.toLocaleString("ko-KR");

function Counter({ label, value, tone }: { label: string; value: number | null; tone: "open" | "close" }) {
  const color = tone === "open" ? "text-open" : "text-seal";
  return (
    <div className="rounded-md border border-rule bg-sheet px-4 py-3">
      <p className="text-xs text-ink-2">{label}</p>
      <p className={`flex items-baseline gap-1 font-mono text-4xl font-bold tabular-nums ${color}`}>
        {value === null ? <span aria-hidden>–</span> : <span key={value} className="roll">{fmt(value)}</span>}
        <span className="text-base font-bold">곳 {tone === "open" ? "▲" : "▼"}</span>
      </p>
    </div>
  );
}

/** 오늘 0시부터 문 연 곳·닫은 곳(환산값)과 "방금" 줄. 실제 속도는 61초·69초에 1곳이라 숫자는 천천히 올라간다. */
export function LiveCounters() {
  const now = useNow(1000);
  const ready = now > 0;
  const events = ready ? recentEvents(now, 3) : [];
  return (
    <section aria-label="오늘 문을 열고 닫은 가게">
      <div className="grid grid-cols-2 gap-3">
        <Counter label="오늘 0시부터 새로 문 연 곳" value={ready ? opensToday(now) : null} tone="open" />
        <Counter label="오늘 0시부터 문 닫은 곳" value={ready ? closesToday(now) : null} tone="close" />
      </div>
      <ul className="mt-3 flex flex-col gap-1 text-sm" aria-live="off">
        {(ready ? events : [null, null, null]).map((e, i) => (
          <li key={e ? `${e.type}${e.at}` : i} className={`flex items-center gap-2 ${i === 0 ? "font-bold" : "text-ink-2"}`}>
            <span className={`inline-block h-2 w-2 rounded-full ${e ? (e.type === "open" ? "bg-open" : "bg-seal") : "bg-rule"} ${i === 0 && e ? "pulse" : ""}`} />
            {e ? (
              <>
                <span className="w-12 shrink-0 text-xs text-ink-2">{ago(now, e.at)}</span>
                <span>{eventText(e)}</span>
              </>
            ) : (
              <span className="text-ink-2">…</span>
            )}
          </li>
        ))}
      </ul>
      <details className="mt-3 text-xs text-ink-2">
        <summary className="cursor-pointer">환산 방법과 출처</summary>
        <p className="mt-1 leading-relaxed">
          2025년 한 해 동안 100대 생활밀접업종에서 새로 사업자등록한 {fmt(OPENS_PER_DAY * 365)}곳과 폐업한 {fmt(CLOSES_PER_DAY * 365)}곳을 365일로 나눠(하루 약 {fmt(OPENS_PER_DAY)}곳, {fmt(CLOSES_PER_DAY)}곳) 오늘 0시(한국 시간)부터 지난 시간만큼 곱한 <b>환산값</b>입니다. 실제 집계가 아닙니다. 통계대로면 새 가게는 약 {Math.round(OPEN_PERIOD_S)}초, 폐업은 약 {Math.round(CLOSE_PERIOD_S)}초에 한 곳이라 숫자가 천천히 올라갑니다.
          <br />
          &ldquo;방금&rdquo; 줄은 이 비율과 실제 지역 비중으로 만든 <b>연출</b>이며 실제 가게가 아닙니다.
          <br />
          <Cite id={OPENS_ID} /> · <Cite id={CLOSES_ID} />
        </p>
      </details>
    </section>
  );
}
