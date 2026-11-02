"use client";

import { BIRTHS_ID, MARRIAGES_ID, OPENS_ID, perDay, todayCount } from "@/lib/landing/rates";
import { Cite } from "../ui";
import { useNow } from "./hooks";

const fmt = (n: number) => n.toLocaleString("ko-KR");

/** 출생신고서 번호 칩. 오늘 0시부터 태어난 아기 수(환산값)가 번호가 된다 */
export function SerialChip() {
  const now = useNow(60_000);
  const n = now > 0 ? todayCount(BIRTHS_ID, now) + 1 : null;
  const year = new Date(now > 0 ? now + 9 * 3600_000 : 0).getUTCFullYear();
  return (
    <span className="w-max max-w-full rounded-full border border-office bg-sheet px-3 py-0.5 font-mono text-xs text-office">
      출생신고서 · {n === null ? "제 – 호" : `제${year}-${String(n).padStart(5, "0")}호`} (환산값)
    </span>
  );
}

function Cell({ label, value, unit }: { label: string; value: number | null; unit: string }) {
  return (
    <div className="min-w-0 border-l border-rule px-3 py-2 first:border-l-0">
      <p className="flex items-baseline gap-1 font-mono text-2xl font-bold tabular-nums sm:text-[2rem] sm:leading-tight">
        {value === null ? <span aria-hidden>–</span> : <span key={value} className="roll">{fmt(value)}</span>}
        <span className="font-sans text-xs font-bold text-ink-2">{unit}</span>
      </p>
      <p className="text-xs leading-snug text-ink-2">{label}</p>
    </div>
  );
}

/** 오늘 0시(한국 시간)부터 지난 시간만큼 올라가는 환산 숫자 3개. 실제 집계가 아니라는 말과 출처를 늘 붙인다 */
export function TodayCounters() {
  const now = useNow(1000);
  const ready = now > 0;
  return (
    <section aria-label="오늘의 환산 숫자" className="flex flex-col gap-2">
      <div className="grid grid-cols-3 rounded-[3px] border border-rule border-t-[6px] border-t-office bg-sheet">
        <Cell label="오늘 태어난 아기" value={ready ? todayCount(BIRTHS_ID, now) : null} unit="명" />
        <Cell label="오늘 올린 혼인신고" value={ready ? todayCount(MARRIAGES_ID, now) : null} unit="건" />
        <Cell label="오늘 새로 문 연 가게" value={ready ? todayCount(OPENS_ID, now) : null} unit="곳" />
      </div>
      <p className="text-xs leading-relaxed text-ink-2">
        오늘 0시부터 지금까지, 2025년 통계를 하루로 나눈 <b>환산값</b>입니다(실제 집계 아님).
      </p>
      <details className="text-xs text-ink-2">
        <summary className="cursor-pointer">환산 방법과 출처</summary>
        <p className="mt-1 leading-relaxed">
          모두 <b>연간 합계 ÷ 365일</b>을 오늘 0시(한국 시간)부터 지난 시간만큼 곱한 값입니다. 하루 환산은 출생 약 {fmt(Math.round(perDay(BIRTHS_ID)))}명, 혼인 약 {fmt(Math.round(perDay(MARRIAGES_ID)))}건, 새 가게 약 {fmt(Math.round(perDay(OPENS_ID)))}곳입니다. 새 가게는 100대 생활밀접업종의 신규 사업자(명)를 &ldquo;곳&rdquo;으로 읽은 값입니다.
          <br />
          <Cite id={BIRTHS_ID} /> · <Cite id={MARRIAGES_ID} /> · <Cite id={OPENS_ID} />
        </p>
      </details>
    </section>
  );
}
