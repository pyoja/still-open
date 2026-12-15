"use client";
// 잠시 멈춤 이정표: 정해진 나이에 시간이 멈추고 지금까지를 한 장으로 돌아본다(2026-12-15)
import { Cite } from "@/components/ui";
import { survivalCurve } from "@/lib/life/facts";
import type { MilestoneRecap } from "./play/pure";

export function MilestoneCard({ recap, sex, onOk }: { recap: MilestoneRecap; sex: "male" | "female"; onOk: () => void }) {
  const alive = survivalCurve(sex)[Math.min(recap.age, 100)];
  const rows: [string, string][] = [["하는 일", recap.job], ["가족", recap.family]];
  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/50 px-4" role="dialog" aria-modal="true" aria-label="여기까지 살았어요">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[3px] border-2 border-[#1a1f26] bg-sheet shadow-[4px_4px_0_#1a1f26]">
        <div className="bg-office px-4 py-1.5 text-sm font-bold tracking-[0.3em] text-white dark:text-[#0d0f13]">잠 시 멈 춤</div>
        <div className="p-5">
          <p className="text-sm font-bold text-ink-2">{recap.age}세</p>
          <p className="font-sign text-4xl">여기까지 살았어요</p>
          <dl className="mt-3 divide-y divide-rule border-y border-rule text-base">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 py-2"><dt className="shrink-0 text-ink-2">{k}</dt><dd className="min-w-0 break-words text-right font-bold">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-2 text-[13px] text-ink-2">같은 해 태어난 한국인 중 {alive.toFixed(0)}%가 {recap.age}세까지 삽니다 · <Cite id={`life.lx.${sex}`} /></p>
          <button type="button" className="sign-btn mt-4" onClick={onOk}>계속 살아간다</button>
        </div>
      </div>
    </div>
  );
}
