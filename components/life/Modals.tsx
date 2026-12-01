"use client";
// 선택 창(전부 화면 가운데 팝업), 내려 둔 결정 띠, 첫 일자리 합격 통지서
import { useState } from "react";
import { Cite } from "@/components/ui";
import { cite } from "@/lib/engine/data";
import type { EventOption, States } from "@/lib/life/events";
import { formatMan } from "@/lib/life/narrate";
import type { Job } from "@/lib/life/simulate";
import { AUTO_PICK_MS, fxHint, STATE_LABEL } from "./play/pure";
import { useAutoPick } from "./useAutoPick";

export const fxText = (fx: Partial<States>) =>
  (Object.keys(fx) as (keyof States)[]).filter((k) => fx[k]).map((k) => `${STATE_LABEL[k]} ${fx[k]! > 0 ? "▲" : "▼"}`).join(" · ");

/** 선택이 소득·취업 시기를 바꾸는 경우의 한 줄. 사망 위험 배수는 화면에 보이지 않는다 */
export const outText = (o: EventOption) =>
  (o.out ?? []).filter((x) => x.kind === "income" || x.kind === "wait").map((x) => (x.kind === "wait" ? `일을 시작하기까지 +${x.years}년` : `소득 ${(x.mult ?? 1) > 1 ? "▲" : "▼"} ${x.years}년`)).join(" · ");

export interface ChoiceOption { label: string; /** 상태 효과(체력·마음·역량·관계) */ fx?: Partial<States>; /** 통장 변화(만원) */ cash?: number; out?: string; /** 선택지 아래에 붙는 통계 한 줄(통계 문장 + 기관·연도) */ hint?: string }

interface PanelProps {
  /** 맨 위 라벨: "중대 결정" 또는 "N세의 한 해" */
  kicker: string;
  /** "나이 · 연도" */
  when: string;
  title: string;
  body: string;
  note?: { text: string; id: string; /** 통계가 왜 여기 나왔는지 한 줄 설명(있을 때만) */ why?: string };
  options: ChoiceOption[];
  defIndex: number;
  /** 자동 결정 막대를 보일지. 큰 갈림길은 항상 false */
  auto: boolean;
  /** 이름 입력칸이 있는 카드(반려동물)면 두 번째 값으로 입력한 이름을 돌려준다 */
  onPick: (i: number, name?: string) => void;
  /** 이름 입력칸: 처음 채워 둘 이름과 글자 수 제한 */
  nameField?: { label: string; def: string; max: number };
  onFold?: () => void;
  /** "이제부터 결정을 자동으로 맡기기". 일반 사건 창에서만 넘긴다 */
  onAutoAll?: () => void;
}

function ChoicePanel({ kicker, when, title, body, note, options, defIndex, auto, onPick: pickRaw, nameField, onFold, onAutoAll }: PanelProps) {
  const [name, setName] = useState(nameField?.def ?? "");
  const onPick = (i: number) => pickRaw(i, nameField ? name : undefined);
  const { left, stopped, panelProps, optionsProps } = useAutoPick(auto, AUTO_PICK_MS, () => onPick(defIndex));
  const c = note ? cite(note.id) : null;
  // 돈이 드는 선택지가 하나라도 있는 카드는 공짜 선택지에 "비용 없음"을 붙여 줄 모양을 맞춘다(2026-11-19 8차 플레이)
  const anyCost = options.some((o) => (o.cash ?? 0) < 0);
  return (
    <div {...panelProps} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[3px] border border-rule border-t-[6px] border-t-office bg-sheet p-5 shadow-[0_8px_28px_rgba(0,0,0,0.28)] sm:p-7">
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 text-sm font-bold text-ink-2"><span className="rounded-sm bg-office px-2 py-0.5 tracking-[0.15em] text-white dark:text-[#0d0f13]">{kicker}</span> <span className="ml-1.5 font-mono font-medium">{when}</span></p>
        {onFold && (
          <button type="button" onClick={onFold} aria-label="결정 창을 잠깐 내려 두기. 시간은 계속 흘러요" className="min-h-11 shrink-0 rounded border border-rule px-3 py-0.5 text-sm font-bold text-ink-2 hover:bg-sheet-2 lg:min-h-0 lg:px-2">잠깐 내려 두기</button>
        )}
      </div>
      <h2 className="mt-3 font-sign text-[28px] leading-tight sm:text-[32px]">{title}</h2>
      <p className="mt-3 text-base leading-relaxed sm:text-[17px]">{body}</p>
      {note && c && (
        <div className="mt-4 rounded-[3px] border border-rule border-l-4 border-l-[#2a9d8f] bg-[#2a9d8f]/10 px-4 py-3 text-[14px] leading-snug">
          <p className="text-[12px] font-bold tracking-[0.2em] text-[#1f8a7e] dark:text-[#5fd0c0]">자료</p>
          <p className="mt-1 text-[15px]">{note.text}</p>
          {note.why && <p className="mt-1 text-ink-2">{note.why}</p>}
          <p className="mt-1 font-mono text-[13px] text-ink-2">({c.source.split("·")[0].trim()}, {c.year})</p>
        </div>
      )}
      {nameField && (
        <label className="mt-4 flex items-center gap-3 text-[15px] font-bold">
          <span className="shrink-0">{nameField.label}</span>
          <input type="text" value={name} maxLength={nameField.max} onChange={(e) => setName(e.target.value)} aria-label={`${nameField.label} 입력, 최대 ${nameField.max}글자`} className="min-h-11 min-w-0 flex-1 rounded-[3px] border border-rule bg-sheet px-3 py-2 text-[17px] font-bold" />
        </label>
      )}
      <div role="group" aria-label="선택지" className="mt-4 flex flex-col gap-2.5" {...optionsProps}>
        {options.map((o, i) => { const fh = fxHint(o.fx); return (
          <button key={o.label} type="button" onClick={() => onPick(i)} aria-label={`${i + 1}번 ${o.label}${i === defIndex && auto ? " (기본 선택)" : ""}${fh ? `. ${fh.replace(/↑/g, "오름").replace(/↓/g, "내림")}` : ""}${o.out ? `. 결과: ${o.out}` : ""}`} className="flex min-h-11 min-w-0 items-center gap-3 break-words rounded-[3px] border border-rule bg-sheet px-3 py-3 text-left hover:border-office hover:bg-sheet-2">
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border border-ink-2 font-mono text-base font-bold ${auto && i === defIndex ? "bg-sign text-[#1a1f26]" : "bg-sheet-2"}`}>{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-bold leading-snug">{o.label}{auto && i === defIndex && <span className="ml-2 text-[13px] font-bold text-ink-2">기본</span>}</span>
              {fh && <span className="mt-0.5 block font-mono text-[13px] font-bold leading-snug text-ink-2" aria-hidden>{fh}</span>}
              {(o.out || o.hint || anyCost) && <span className="mt-0.5 block text-[13px] leading-snug text-ink-2">{[(o.cash ?? 0) < 0 ? `통장 −${Math.abs(o.cash as number).toLocaleString("ko-KR")}만 원` : anyCost ? "비용 없음" : undefined, o.out, o.hint].filter(Boolean).join(" · ")}</span>}
            </span>
          </button>
        ); })}
      </div>
      {onAutoAll && (
        <button type="button" onClick={onAutoAll} className="mt-4 min-h-11 w-full rounded-md border border-rule px-3 py-2 text-sm font-bold text-ink-2 hover:bg-sheet-2 lg:min-h-0">이제부터 결정을 자동으로 맡기기</button>
      )}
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
  const young = age <= 29; // 서른 넘어 나오는 통지서는 새 일터라 "첫"이라 하지 않는다
  const rows: { k: string; v: string; pct: string; id: string }[] = [
    ...(job.name ? [{ k: "회사", v: job.name, pct: "", id: "" }] : []),
    { k: "업종", v: job.industry, pct: `청년 취업자의 ${job.pct.industry}%`, id: "work.first_job.industry.dist" },
    { k: "일터 규모", v: job.size, pct: `전체 종사자의 ${job.pct.size}%`, id: "work.firm_size.workers.dist" },
    { k: "고용 형태", v: job.type, pct: `근로자의 ${job.pct.type.toFixed(1)}%`, id: job.type === "상용" ? "work.employment_type.dist" : "work.temp_share.by_size" },
    young ? { k: "첫 월급(세전)", v: formatMan(income), pct: "일터 규모별 25~29세 월급 통계에 맞춘 값", id: "work.wage.by_size.25_29" } : { k: "월급(세전)", v: formatMan(income), pct: "나이대 월급 통계에 학력과 경력을 더해 정한 값", id: "work.wage.by_size.25_29" },
  ];
  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/50 px-4" role="dialog" aria-modal="true" aria-label="합격 통지서">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[3px] border-2 border-[#1a1f26] bg-sheet shadow-[4px_4px_0_#1a1f26]">
        <div className="flex items-center justify-between bg-office px-4 py-1.5 text-sm font-bold text-white dark:text-[#0d0f13]">
          <span className="tracking-[0.3em]">합 격 통 지 서</span>
          <button type="button" onClick={onFold} aria-label="합격 통지서를 잠깐 내려 두기" className="min-h-11 rounded border border-white/60 px-2 py-0.5 tracking-normal lg:min-h-0 dark:border-[#0d0f13]/60">잠깐 내려 두기</button>
        </div>
        <div className="p-5">
          <p className="text-sm font-bold text-ink-2">{age}세, {young ? "첫 직장" : "새 일터"}</p>
          <p className="font-sign text-4xl">축하합니다</p>
          <dl className="mt-3 divide-y divide-rule border-y border-rule text-base">
            {rows.map((r, i) => (
              <div key={r.k} className="reveal py-2" style={{ animationDelay: `${300 + i * 500}ms` }}>
                <div className="flex justify-between gap-3"><dt className="shrink-0 text-ink-2">{r.k}</dt><dd className="min-w-0 break-words text-right font-bold">{r.v}</dd></div>
                {(r.pct || r.id) && <p className="text-[13px] text-ink-2">{r.pct}{r.id && <> · <Cite id={r.id} /></>}</p>}
              </div>
            ))}
          </dl>
          <button type="button" className="sign-btn mt-4" onClick={onOk}>출근한다</button>
        </div>
      </div>
    </div>
  );
}
