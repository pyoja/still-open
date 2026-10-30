"use client";
// 한 해의 사건 선택 창과 첫 일자리 합격 통지서
import { useEffect, useState } from "react";
import { Cite } from "@/components/ui";
import { STATE_NAME, type Ctx, type EventOption, type LifeEvent, type States } from "@/lib/life/events";
import { formatMan } from "@/lib/life/narrate";
import type { Job } from "@/lib/life/simulate";

/** 자동 결정이 켜져 있으면 막대가 줄어든 뒤 기본 선택으로 정해진다 */
function useCountdown(auto: boolean, ms: number, onDone: () => void) {
  const [left, setLeft] = useState(auto ? 1 : 0);
  useEffect(() => {
    if (!auto) return;
    const a = setInterval(() => setLeft((v) => Math.max(0, v - 100 / ms)), 100);
    const b = setTimeout(onDone, ms);
    return () => { clearInterval(a); clearTimeout(b); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto]);
  return left;
}

const fxText = (fx: Partial<States>) =>
  (Object.keys(fx) as (keyof States)[]).filter((k) => fx[k]).map((k) => `${STATE_NAME[k]} ${fx[k]! > 0 ? "▲" : "▼"}`).join(" · ");

/** 선택이 소득·사망 위험·취업 시기를 바꾸는 경우의 한 줄(게임 가정) */
const outText = (o: EventOption) =>
  (o.out ?? []).map((x) => (x.kind === "wait" ? `일을 시작하기까지 +${x.years}년` : `${x.kind === "income" ? "소득" : "사망 위험"} ${(x.mult ?? 1) > 1 ? "▲" : "▼"} ${x.years}년`)).join(" · ");

export function EventModal({ age, event, ctx, auto, onPick }: { age: number; event: LifeEvent; ctx: Ctx; auto: boolean; onPick: (i: number) => void }) {
  const left = useCountdown(auto, 2500, () => onPick(event.def));
  const note = event.note?.(ctx);
  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/50 px-4" role="dialog" aria-modal="true" aria-label={event.title}>
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-md border-2 border-[#1a1f26] bg-sheet p-5 shadow-[4px_4px_0_#1a1f26]">
        <p className="text-xs font-bold text-ink-2">{age}세의 한 해</p>
        <h2 className="mt-1 font-sign text-3xl">{event.title}</h2>
        <p className="mt-2 text-sm leading-relaxed">{event.body}</p>
        {note && <p className="mt-2 rounded bg-sheet-2 px-3 py-2 text-xs text-ink-2">{note.text} · <Cite id={note.id} /></p>}
        <div className="mt-4 flex flex-col gap-2">
          {event.options.map((o, i) => (
            <button key={o.label} type="button" onClick={() => onPick(i)} className={`rounded-md border-2 border-[#1a1f26] px-3 py-2.5 text-left shadow-[3px_3px_0_#1a1f26] ${i === event.def ? "bg-sign text-[#1a1f26]" : "bg-sheet"}`}>
              <span className="block text-sm font-bold">{o.label}</span>
              {fxText(o.fx) && <span className="block text-[11px] opacity-70">{fxText(o.fx)}</span>}
              {outText(o) && <span className="block text-[11px] font-bold opacity-80">결과: {outText(o)} (게임 가정)</span>}
            </button>
          ))}
        </div>
        {auto && (
          <div className="mt-3">
            <div className="h-1.5 overflow-hidden rounded-full bg-rule"><div className="h-full bg-office" style={{ width: `${left * 100}%` }} /></div>
            <p className="mt-1 text-center text-xs text-ink-2">자동 결정: {event.options[event.def].label}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function NoticeModal({ age, job, income, auto, onOk }: { age: number; job: Job; income: number; auto: boolean; onOk: () => void }) {
  const left = useCountdown(auto, 5000, onOk);
  const rows: { k: string; v: string; pct: string; id: string }[] = [
    { k: "업종", v: job.industry, pct: `청년 취업자의 ${job.pct.industry}%`, id: "work.first_job.industry.dist" },
    { k: "일터 규모", v: job.size, pct: `전체 종사자의 ${job.pct.size}%`, id: "work.firm_size.workers.dist" },
    { k: "고용 형태", v: job.type, pct: `근로자의 ${job.pct.type.toFixed(1)}%`, id: job.type === "상용" ? "work.employment_type.dist" : "work.temp_share.by_size" },
    { k: "첫 월급(세전)", v: formatMan(income), pct: "같은 나이대 일자리의 소득 분포에서 뽑은 값", id: "work.wage.median.by_age" },
  ];
  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/50 px-4" role="dialog" aria-modal="true" aria-label="합격 통지서">
      <div className="w-full max-w-md overflow-hidden rounded-[3px] border-2 border-[#1a1f26] bg-sheet shadow-[4px_4px_0_#1a1f26]">
        <div className="bg-office px-4 py-1.5 text-xs font-bold tracking-[0.3em] text-white dark:text-[#0d0f13]">합 격 통 지 서</div>
        <div className="p-5">
          <p className="text-xs font-bold text-ink-2">{age}세, 첫 직장</p>
          <p className="font-sign text-3xl">축하합니다</p>
          <dl className="mt-3 divide-y divide-rule border-y border-rule text-sm">
            {rows.map((r, i) => (
              <div key={r.k} className="reveal py-2" style={{ animationDelay: `${300 + i * 500}ms` }}>
                <div className="flex justify-between gap-3"><dt className="text-ink-2">{r.k}</dt><dd className="text-right font-bold">{r.v}</dd></div>
                <p className="text-[11px] text-ink-2">{r.pct} · <Cite id={r.id} /></p>
              </div>
            ))}
          </dl>
          <button type="button" className="sign-btn mt-4" onClick={onOk}>출근한다</button>
          {auto && <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-rule"><div className="h-full bg-office" style={{ width: `${left * 100}%` }} /></div>}
        </div>
      </div>
    </div>
  );
}
