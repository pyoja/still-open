"use client";

import { BIRTHS_ID, CLOSES_ID, MARRIAGES_ID, OPENS_ID, perDay, secondsSinceMidnightKST, todayCount } from "@/lib/landing/rates";
import { Cite } from "../ui";
import { useNow } from "./hooks";

const fmt = (n: number) => n.toLocaleString("ko-KR");
const DAY_S = 86400;
const two = (n: number) => String(n).padStart(2, "0");

/** 하루 환산 합계로 거꾸로 센 "몇 분 몇 초에 한 번꼴" */
function periodText(perDayCount: number, unit: string): string {
  const s = DAY_S / perDayCount;
  if (s < 90) return `약 ${Math.round(s)}초에 ${unit}`;
  const m = Math.floor(s / 60);
  const rest = Math.round(s - m * 60);
  return `약 ${m}분${rest >= 5 ? ` ${rest}초` : ""}에 ${unit}`;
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

const ROWS: { id: string; title: string; unit: string; once: string; basis: string }[] = [
  { id: BIRTHS_ID, title: "태어난 아기", unit: "명", once: "한 명꼴", basis: "2025년 출생 통계를 하루로 나눈 값" },
  { id: MARRIAGES_ID, title: "혼인신고", unit: "건", once: "한 건꼴", basis: "2025년 혼인 통계를 하루로 나눈 값" },
  { id: OPENS_ID, title: "새로 문 가게", unit: "곳", once: "한 곳꼴", basis: "100대 생활밀접업종 신규 사업자(명)를 곳으로 읽은 값" },
  { id: CLOSES_ID, title: "문 닫은 가게", unit: "곳", once: "한 곳꼴", basis: "100대 생활밀접업종 폐업 사업자(명)를 곳으로 읽은 값" },
  { id: "family.divorce.count", title: "이혼신고", unit: "건", once: "한 건꼴", basis: "2025년 이혼 통계를 하루로 나눈 값" },
  { id: "military.active_enlistees", title: "현역 입영", unit: "명", once: "한 명꼴", basis: "2025년 현역 입영 인원을 하루로 나눈 값" },
  { id: "events.health.total_deaths", title: "세상을 떠난 사람", unit: "명", once: "한 명꼴", basis: "2025년 전체 사망자를 하루로 나눈 값" },
  { id: "events.health.cancer_deaths", title: "암으로 세상을 떠난 사람", unit: "명", once: "한 명꼴", basis: "2025년 암 사망자(전체 사망 아님)를 하루로 나눈 값" },
];

/** 오늘 0시(한국 시간)부터 지난 시간만큼 올라가는 환산 숫자 3개. 실제 집계가 아니라는 말은 한 줄만 두고, 방법·출처는 펼침 안에 둔다 */
export function TodayCounters() {
  const now = useNow(1000);
  const ready = now > 0;
  const kst = new Date(ready ? now + 9 * 3600_000 : 0);
  const clock = ready ? `${two(kst.getUTCHours())}:${two(kst.getUTCMinutes())}:${two(kst.getUTCSeconds())}` : "–";
  const secs = ready ? secondsSinceMidnightKST(now) : 0;
  return (
    <section aria-label="오늘의 환산 숫자" className="flex flex-col gap-2">
      <div className="grid grid-cols-3 rounded-[3px] border border-rule border-t-[6px] border-t-office bg-sheet">
        <Cell label="오늘 태어난 아기" value={ready ? todayCount(BIRTHS_ID, now) : null} unit="명" />
        <Cell label="오늘 올린 혼인신고" value={ready ? todayCount(MARRIAGES_ID, now) : null} unit="건" />
        <Cell label="오늘 새로 문 연 가게" value={ready ? todayCount(OPENS_ID, now) : null} unit="곳" />
      </div>
      <details className="group text-xs text-ink-2">
        <summary className="cursor-pointer list-none leading-relaxed [&::-webkit-details-marker]:hidden">
          <span aria-hidden className="inline-block group-open:rotate-90">▶</span> 실제 집계가 아니라 공개 통계를 나눈 <b>환산값</b>입니다 · <b className="text-office underline underline-offset-2">{`숫자 ${ROWS.length}가지와 출처 보기`}</b>
        </summary>
        <p className="mt-2 font-mono">오늘 0시부터 한국 시간 {clock}까지</p>
        <div className="mt-2 flex flex-col gap-2">
          {ROWS.map((r) => {
            const pd = perDay(r.id);
            const period = DAY_S / pd;
            return (
              <div key={r.id} className="overflow-hidden rounded-[3px] border border-rule bg-sheet">
                <div className="flex items-start justify-between gap-3 px-3 pt-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink">{r.title}</p>
                    <p className="leading-snug">{periodText(pd, r.once)} · 하루 약 {fmt(Math.round(pd))}{r.unit} · {r.basis}</p>
                  </div>
                  <b className="shrink-0 font-mono text-xl text-ink">{ready ? fmt(todayCount(r.id, now)) : "–"}{r.unit}</b>
                </div>
                <div className="mt-2 h-[3px] bg-rule"><div className="h-full bg-open" style={{ width: `${ready ? (100 * (secs % period)) / period : 0}%` }} /></div>
                <p className="px-3 py-1"><Cite id={r.id} /></p>
              </div>
            );
          })}
        </div>
        <p className="mt-2 leading-relaxed">모두 <b>연간 합계 ÷ 365일</b>을 오늘 0시부터 지난 시간만큼 곱한 값이고, 막대는 다음 한 번까지 남은 시간입니다.</p>
      </details>
    </section>
  );
}
