// 가운데 맨 위 머리줄(2026-11-15 랜덤입사게임처럼): "34세 대리 / 한빛전자 6년 차 | 월급(세후) 약 395만 / 통장 2,936만"
import type { ReactNode } from "react";
import { formatMan } from "@/lib/life/narrate";

export function StandingBar({ age, standing, place, net, netLabel = "월급(세후)", bank, controls, clock }: { age: number; standing: string; place?: string; net: number; netLabel?: string; bank: number; controls: ReactNode; clock: ReactNode }) {
  return (
    <section className="flex flex-col gap-2 rounded-md border-2 border-[#1a1f26] bg-sheet px-4 py-3" aria-label="지금 처지">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <div className="flex min-w-0 items-baseline gap-3">
            <p className="font-sign text-5xl leading-none">{age}<span className="text-3xl">세</span></p>
            <p className="min-w-0 break-words text-xl font-bold">{standing}</p>
          </div>
          {place && <p className="mt-1 break-keep text-[15px] text-ink-2">{place}</p>}
        </div>
        <dl className="flex gap-6 text-right">
          <div><dt className="text-[13px] text-ink-2">{netLabel}</dt><dd className="text-xl font-bold tabular-nums">{net > 0 ? `약 ${formatMan(net)}` : "—"}</dd></div>
          <div><dt className="text-[13px] text-ink-2">통장</dt><dd className="text-xl font-bold tabular-nums">{bank === 0 ? "—" : bank < 0 ? `−${formatMan(-bank)}` : formatMan(bank)}</dd></div>
        </dl>
      </div>
      <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="진행 조절">{controls}</div>
      {clock}
    </section>
  );
}
