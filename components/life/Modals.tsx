"use client";
// 선택 창(전부 화면 가운데 팝업), 내려 둔 결정 띠, 첫 일자리 합격 통지서
import { ChanceChip } from "./play/Chance";
import { Cite, NoteLine } from "@/components/ui";
import type { EventOption, States } from "@/lib/life/events";
import { formatMan } from "@/lib/life/narrate";
import type { Job } from "@/lib/life/simulate";
import { FxChips } from "./play/FxChips";
import { AUTO_PICK_MS, STATE_LABEL } from "./play/pure";
import { useAutoPick } from "./useAutoPick";

export const fxText = (fx: Partial<States>) =>
  (Object.keys(fx) as (keyof States)[]).filter((k) => fx[k]).map((k) => `${STATE_LABEL[k]} ${fx[k]! > 0 ? "▲" : "▼"}`).join(" · ");

/** 선택이 소득·취업 시기를 바꾸는 경우의 한 줄. 사망 위험 배수는 화면에 보이지 않는다 */
export const outText = (o: EventOption) =>
  (o.out ?? []).filter((x) => x.kind === "income" || x.kind === "wait").map((x) => (x.kind === "wait" ? `일을 시작하기까지 +${x.years}년` : `소득 ${(x.mult ?? 1) > 1 ? "▲" : "▼"} ${x.years}년`)).join(" · ");

export interface ChoiceOption { label: string; /** 상태 효과(체력·마음·역량·관계) */ fx?: Partial<States>; /** 통장 변화(만원) */ cash?: number; out?: string; /** 선택지 아래에 붙는 통계 한 줄(통계 문장 + 기관·연도) */ hint?: string; /** 게임 속 확률(%)·오기 보정·"게임 가정" 표시 */ chance?: number; grit?: boolean; prep?: boolean; assumed?: boolean }

interface PanelProps {
  kicker: string;
  title: string;
  body: string;
  note?: { text: string; id: string };
  options: ChoiceOption[];
  defIndex: number;
  /** 자동 결정 막대를 보일지. 큰 갈림길은 항상 false */
  auto: boolean;
  onPick: (i: number) => void;
  onFold?: () => void;
}

function ChoicePanel({ kicker, title, body, note, options, defIndex, auto, onPick, onFold }: PanelProps) {
  const { left, stopped, panelProps, optionsProps } = useAutoPick(auto, AUTO_PICK_MS, () => onPick(defIndex));
  return (
    <div {...panelProps} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-md border-2 border-[#1a1f26] bg-sheet p-5 shadow-[4px_4px_0_#1a1f26] sm:p-7">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-bold text-ink-2">{kicker}</p>
        {onFold && (
          <button type="button" onClick={onFold} aria-label="결정 창을 잠깐 내려 두기. 시간은 계속 흘러요" className="min-h-11 shrink-0 rounded border border-rule px-3 py-0.5 text-sm font-bold text-ink-2 hover:bg-sheet-2 lg:min-h-0 lg:px-2">잠깐 내려 두기</button>
        )}
      </div>
      <h2 className="mt-1 font-sign text-[26px] leading-tight sm:text-[30px]">{title}</h2>
      <p className="mt-3 text-base leading-relaxed sm:text-[17px]">{body}</p>
      {note && <div className="mt-3 rounded bg-sheet-2 px-3 py-2"><NoteLine text={note.text} id={note.id} /></div>}
      <div role="group" aria-label="선택지" className="mt-4 flex flex-col gap-3" {...optionsProps}>
        {options.map((o, i) => (
          <button key={o.label} type="button" onClick={() => onPick(i)} aria-label={`${i + 1}번 ${o.label}${i === defIndex && auto ? " (기본 선택)" : ""}${o.fx ? `. ${fxText(o.fx)}` : ""}${o.chance !== undefined ? `. 게임 속 확률 ${o.chance}%` : ""}${o.out ? `. 결과: ${o.out}` : ""}`} className="flex min-h-11 min-w-0 items-start gap-3 break-words rounded-md border-2 border-[#1a1f26] bg-sheet px-3 py-3 text-left shadow-[3px_3px_0_#1a1f26] hover:bg-sheet-2">
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded border-2 border-[#1a1f26] font-mono text-base font-bold ${auto && i === defIndex ? "bg-sign text-[#1a1f26]" : "bg-sheet-2"}`}>{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-bold leading-snug">{o.label}{auto && i === defIndex && <span className="ml-2 text-[13px] font-bold text-ink-2">기본</span>}</span>
              {(o.fx || o.cash) && <FxChips fx={o.fx} cash={o.cash} size="md" className="mt-1.5" />}
              {o.chance !== undefined && <ChanceChip pct={o.chance} grit={o.grit} prep={o.prep} assumed={o.assumed} />}
              {o.out && <span className="mt-1 block text-[14px] font-bold text-ink-2">결과: {o.out}</span>}
              {o.hint && <span className="mt-1.5 flex items-baseline gap-2 text-[13px] text-ink-2"><b className="shrink-0 rounded-sm bg-open/15 px-1.5 text-[13px] text-open">통계</b><span className="min-w-0">{o.hint}</span></span>}
            </span>
          </button>
        ))}
      </div>
      {auto && (
        <div className="mt-4">
          <div className="h-2.5 overflow-hidden rounded-full border border-[#1a1f26]/40 bg-rule" role="progressbar" aria-label="자동 결정까지 남은 시간" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(left * 100)}>
            <div className={`h-full ${stopped ? "bg-ink-2" : "bg-open"}`} style={{ width: `${left * 100}%` }} />
          </div>
          <p className="mt-1 text-center text-[13px] font-bold text-ink-2">
            {stopped ? "멈췄어요 · 직접 골라 주세요" : `잠시 뒤 ${options[defIndex].label}(으)로 정해져요 · 카드를 누르면 멈춰요`}
          </p>
        </div>
      )}
      <p className="mt-3 hidden text-center text-[13px] text-ink-2 sm:block">키보드: 1~{options.length} 선택</p>
    </div>
  );
}

/** 모든 선택 창: 화면 가운데 팝업. [잠깐 내려 두기]로 접을 수 있다 */
export function ChoiceModal(p: PanelProps) {
  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/50 px-4" role="dialog" aria-modal="true" aria-label={p.title}>
      <ChoicePanel {...p} />
    </div>
  );
}

/** 내려 둔 결정: 화면 아래 띠 */
export function FoldStrip({ title, onOpen }: { title: string; onOpen: () => void }) {
  return (
    <div className="sticky bottom-3 z-20 mt-3 flex justify-center" role="status">
      <div className="flex w-full max-w-xl items-center gap-3 rounded-md border-2 border-[#1a1f26] bg-sign px-4 py-2.5 text-[#1a1f26] shadow-[3px_3px_0_#1a1f26]">
        <p className="min-w-0 flex-1 truncate text-base font-bold">결정을 기다리고 있어요 · {title}</p>
        <button type="button" onClick={onOpen} aria-label={`결정 다시 펼치기: ${title}`} className="min-h-11 shrink-0 rounded border-2 border-[#1a1f26] bg-sheet px-3 py-1 text-sm font-bold lg:min-h-0">다시 펼치기</button>
      </div>
    </div>
  );
}

export function NoticeModal({ age, job, income, onOk, onFold }: { age: number; job: Job; income: number; onOk: () => void; onFold: () => void }) {
  const rows: { k: string; v: string; pct: string; id: string }[] = [
    ...(job.name ? [{ k: "회사", v: job.name, pct: "지어낸 회사 이름", id: "" }] : []),
    { k: "업종", v: job.industry, pct: `청년 취업자의 ${job.pct.industry}%`, id: "work.first_job.industry.dist" },
    { k: "일터 규모", v: job.size, pct: `전체 종사자의 ${job.pct.size}%`, id: "work.firm_size.workers.dist" },
    { k: "고용 형태", v: job.type, pct: `근로자의 ${job.pct.type.toFixed(1)}%`, id: job.type === "상용" ? "work.employment_type.dist" : "work.temp_share.by_size" },
    { k: "첫 월급(세전)", v: formatMan(income), pct: "첫 일자리 월급 분포에 맞춘 값", id: "start.youth.first_job_wage_dist" },
  ];
  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/50 px-4" role="dialog" aria-modal="true" aria-label="합격 통지서">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[3px] border-2 border-[#1a1f26] bg-sheet shadow-[4px_4px_0_#1a1f26]">
        <div className="flex items-center justify-between bg-office px-4 py-1.5 text-sm font-bold text-white dark:text-[#0d0f13]">
          <span className="tracking-[0.3em]">합 격 통 지 서</span>
          <button type="button" onClick={onFold} aria-label="합격 통지서를 잠깐 내려 두기" className="min-h-11 rounded border border-white/60 px-2 py-0.5 tracking-normal lg:min-h-0 dark:border-[#0d0f13]/60">잠깐 내려 두기</button>
        </div>
        <div className="p-5">
          <p className="text-sm font-bold text-ink-2">{age}세, 첫 직장</p>
          <p className="font-sign text-4xl">축하합니다</p>
          <dl className="mt-3 divide-y divide-rule border-y border-rule text-base">
            {rows.map((r, i) => (
              <div key={r.k} className="reveal py-2" style={{ animationDelay: `${300 + i * 500}ms` }}>
                <div className="flex justify-between gap-3"><dt className="shrink-0 text-ink-2">{r.k}</dt><dd className="min-w-0 break-words text-right font-bold">{r.v}</dd></div>
                <p className="text-[13px] text-ink-2">{r.pct}{r.id && <> · <Cite id={r.id} /></>}</p>
              </div>
            ))}
          </dl>
          <button type="button" className="sign-btn mt-4" onClick={onOk}>출근한다</button>
        </div>
      </div>
    </div>
  );
}

/** 방금 고른 선택의 결과: 이걸 보고 나서 다음으로 넘어간다 */
export function ResultModal({ age, text, fx, cash, onOk }: { age: number; text: string; fx?: Partial<States>; cash?: number; onOk: () => void }) {
  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/50 px-4" role="dialog" aria-modal="true" aria-label="선택의 결과">
      <div className="w-full max-w-lg rounded-[3px] border-2 border-[#1a1f26] bg-sheet p-5 shadow-[4px_4px_0_#1a1f26]">
        <p className="text-sm font-bold text-ink-2">{age}세 · 선택의 결과</p>
        <p className="mt-2 break-words text-[17px] leading-relaxed">{text}</p>
        <FxChips fx={fx} cash={cash} size="md" className="mt-3" />
        <button type="button" className="sign-btn mt-4" onClick={onOk} autoFocus>계속</button>
      </div>
    </div>
  );
}
