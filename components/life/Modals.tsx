"use client";
// 선택 창(중앙 모달 / 화면 아래 카드), 내려 둔 결정 띠, 첫 일자리 합격 통지서
import { Cite, NoteLine } from "@/components/ui";
import { STATE_NAME, type EventOption, type States } from "@/lib/life/events";
import { formatMan } from "@/lib/life/narrate";
import type { Job } from "@/lib/life/simulate";
import { useAutoPick } from "./useAutoPick";

export const fxText = (fx: Partial<States>) =>
  (Object.keys(fx) as (keyof States)[]).filter((k) => fx[k]).map((k) => `${STATE_NAME[k]} ${fx[k]! > 0 ? "▲" : "▼"}`).join(" · ");

/** 선택이 소득·사망 위험·취업 시기를 바꾸는 경우의 한 줄(게임 가정) */
export const outText = (o: EventOption) =>
  (o.out ?? []).map((x) => (x.kind === "wait" ? `일을 시작하기까지 +${x.years}년` : `${x.kind === "income" ? "소득" : "사망 위험"} ${(x.mult ?? 1) > 1 ? "▲" : "▼"} ${x.years}년`)).join(" · ");

export interface ChoiceOption { label: string; sub?: string; out?: string; /** 선택지 아래에 붙는 자료 한 줄(통계 문장 + 기관·연도) */ hint?: string }

interface PanelProps {
  variant: "modal" | "card";
  kicker: string;
  title: string;
  body: string;
  note?: { text: string; id: string };
  options: ChoiceOption[];
  defIndex: number;
  auto: boolean;
  onPick: (i: number) => void;
  onFold?: () => void;
}

function ChoicePanel({ variant, kicker, title, body, note, options, defIndex, auto, onPick, onFold }: PanelProps) {
  const ms = variant === "modal" ? 6000 : 5000;
  const { left, stopped, panelProps, optionsProps } = useAutoPick(auto, ms, () => onPick(defIndex));
  const isCard = variant === "card";
  return (
    <div {...panelProps} className={`w-full overflow-y-auto rounded-md border-2 border-[#1a1f26] bg-sheet shadow-[4px_4px_0_#1a1f26] ${isCard ? "max-h-[46vh] max-w-xl p-4" : "max-h-[92vh] max-w-md p-5"}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-bold text-ink-2">{kicker}</p>
        {onFold && (
          <button type="button" onClick={onFold} aria-label="결정 창을 잠깐 내려 두기. 시간은 계속 흘러요" className="min-h-11 shrink-0 rounded border border-rule px-3 py-0.5 text-xs font-bold text-ink-2 hover:bg-sheet-2 lg:min-h-0 lg:px-2">잠깐 내려 두기</button>
        )}
      </div>
      <h2 className={`mt-1 font-sign ${isCard ? "text-2xl" : "text-3xl"}`}>{title}</h2>
      <p className="mt-2 text-sm leading-relaxed">{body}</p>
      {note && <div className="mt-2 rounded bg-sheet-2 px-3 py-2"><NoteLine text={note.text} id={note.id} /></div>}
      <div role="group" aria-label="선택지" className={`mt-3 flex flex-col gap-2 ${isCard && options.length > 1 ? "sm:grid sm:grid-cols-2" : ""}`} {...optionsProps}>
        {options.map((o, i) => (
          <button key={o.label} type="button" onClick={() => onPick(i)} aria-label={`${i + 1}번 ${o.label}${i === defIndex ? " (기본 선택)" : ""}${o.sub ? `. ${o.sub}` : ""}${o.out ? `. 결과: ${o.out}` : ""}`} className={`min-h-11 min-w-0 break-words rounded-md border-2 border-[#1a1f26] px-3 py-2.5 text-left shadow-[3px_3px_0_#1a1f26] ${i === defIndex ? "bg-sign text-[#1a1f26]" : "bg-sheet"}`}>
            <span className="block text-sm font-bold"><span className="mr-1.5 font-mono text-xs opacity-60">{i + 1}</span>{o.label}{i === defIndex && <span className="ml-1.5 text-[10px] font-bold opacity-70">기본</span>}</span>
            {o.sub && <span className="block text-[11px] opacity-70">{o.sub}</span>}
            {o.out && <span className="block text-[11px] font-bold opacity-80">결과: {o.out} (게임 가정)</span>}
            {o.hint && <span className="block text-[11px] opacity-80"><b className="mr-1 text-open">자료</b>{o.hint}</span>}
          </button>
        ))}
      </div>
      {auto && (
        <div className="mt-3">
          <div className="h-2.5 overflow-hidden rounded-full border border-[#1a1f26]/40 bg-rule" role="progressbar" aria-label="자동 결정까지 남은 시간" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(left * 100)}>
            <div className={`h-full ${stopped ? "bg-ink-2" : "bg-open"}`} style={{ width: `${left * 100}%` }} />
          </div>
          <p className="mt-1 text-center text-xs font-bold text-ink-2">
            {stopped ? "멈췄어요 · 직접 골라 주세요" : `잠시 뒤 ${options[defIndex].label}(으)로 정해져요 · 카드를 누르면 멈춰요`}
          </p>
        </div>
      )}
      <p className="mt-2 hidden text-center text-[11px] text-ink-2 sm:block">키보드: 1~{options.length} 선택</p>
    </div>
  );
}

/** 큰 갈림길: 화면 가운데 모달. [잠깐 내려 두기]로 접을 수 있다 */
export function ChoiceModal(p: Omit<PanelProps, "variant">) {
  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/50 px-4" role="dialog" aria-modal="true" aria-label={p.title}>
      <ChoicePanel {...p} variant="modal" />
    </div>
  );
}

/** 일반 사건: 화면 아래 고정 카드. 뒤의 기록·상태를 가리지 않는다 */
export function ChoiceCard(p: Omit<PanelProps, "variant" | "onFold">) {
  return (
    // sticky: 흐름 안에서 자기 높이만큼 자리를 차지해 기록·게이지를 가리지 않고, 화면 아래에 붙어 따라온다
    <div className="sticky bottom-3 z-20 mt-3 flex justify-center" role="region" aria-label={`사건: ${p.title}`}>
      <ChoicePanel {...p} variant="card" />
    </div>
  );
}

/** 내려 둔 결정: 화면 아래 띠 */
export function FoldStrip({ title, onOpen }: { title: string; onOpen: () => void }) {
  return (
    <div className="sticky bottom-3 z-20 mt-3 flex justify-center" role="status">
      <div className="flex w-full max-w-xl items-center gap-3 rounded-md border-2 border-[#1a1f26] bg-sign px-4 py-2.5 text-[#1a1f26] shadow-[3px_3px_0_#1a1f26]">
        <p className="min-w-0 flex-1 truncate text-sm font-bold">결정을 기다리고 있어요 · {title}</p>
        <button type="button" onClick={onOpen} aria-label={`결정 다시 펼치기: ${title}`} className="min-h-11 shrink-0 rounded border-2 border-[#1a1f26] bg-sheet px-3 py-1 text-sm font-bold lg:min-h-0">다시 펼치기</button>
      </div>
    </div>
  );
}

export function NoticeModal({ age, job, income, auto, onOk, onFold }: { age: number; job: Job; income: number; auto: boolean; onOk: () => void; onFold: () => void }) {
  const { left, stopped, panelProps } = useAutoPick(auto, 5000, onOk);
  const rows: { k: string; v: string; pct: string; id: string }[] = [
    { k: "업종", v: job.industry, pct: `청년 취업자의 ${job.pct.industry}%`, id: "work.first_job.industry.dist" },
    { k: "일터 규모", v: job.size, pct: `전체 종사자의 ${job.pct.size}%`, id: "work.firm_size.workers.dist" },
    { k: "고용 형태", v: job.type, pct: `근로자의 ${job.pct.type.toFixed(1)}%`, id: job.type === "상용" ? "work.employment_type.dist" : "work.temp_share.by_size" },
    { k: "첫 월급(세전)", v: formatMan(income), pct: "같은 나이대 일자리의 소득 분포에서 뽑은 값", id: "work.wage.median.by_age" },
  ];
  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/50 px-4" role="dialog" aria-modal="true" aria-label="합격 통지서">
      <div {...panelProps} className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[3px] border-2 border-[#1a1f26] bg-sheet shadow-[4px_4px_0_#1a1f26]">
        <div className="flex items-center justify-between bg-office px-4 py-1.5 text-xs font-bold text-white dark:text-[#0d0f13]">
          <span className="tracking-[0.3em]">합 격 통 지 서</span>
          <button type="button" onClick={onFold} aria-label="합격 통지서를 잠깐 내려 두기" className="min-h-11 rounded border border-white/60 px-2 py-0.5 tracking-normal lg:min-h-0 dark:border-[#0d0f13]/60">잠깐 내려 두기</button>
        </div>
        <div className="p-5">
          <p className="text-xs font-bold text-ink-2">{age}세, 첫 직장</p>
          <p className="font-sign text-3xl">축하합니다</p>
          <dl className="mt-3 divide-y divide-rule border-y border-rule text-sm">
            {rows.map((r, i) => (
              <div key={r.k} className="reveal py-2" style={{ animationDelay: `${300 + i * 500}ms` }}>
                <div className="flex justify-between gap-3"><dt className="shrink-0 text-ink-2">{r.k}</dt><dd className="min-w-0 break-words text-right font-bold">{r.v}</dd></div>
                <p className="text-[11px] text-ink-2">{r.pct} · <Cite id={r.id} /></p>
              </div>
            ))}
          </dl>
          <button type="button" className="sign-btn mt-4" onClick={onOk}>출근한다</button>
          {auto && (
            <div className="mt-3">
              <div className="h-2.5 overflow-hidden rounded-full border border-[#1a1f26]/40 bg-rule" role="progressbar" aria-label="자동 출근까지 남은 시간" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(left * 100)}><div className={`h-full ${stopped ? "bg-ink-2" : "bg-open"}`} style={{ width: `${left * 100}%` }} /></div>
              <p className="mt-1 text-center text-xs text-ink-2">{stopped ? "멈췄어요 · 직접 눌러 주세요" : "잠시 뒤 출근해요 · 카드를 누르면 멈춰요"}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
