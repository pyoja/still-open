// 가운데 맨 위 머리줄: 큰 나이 + 처지 한 줄 / 월 소득 · 통장(가구 자산)
import type { ReactNode } from "react";
import { formatMan } from "@/lib/life/narrate";

export function StandingBar({ age, standing, income, assets, controls, clock }: { age: number; standing: string; income: number; assets: number; controls: ReactNode; clock: ReactNode }) {
  return (
    <section className="flex flex-col gap-2 rounded-md border-2 border-[#1a1f26] bg-sheet px-4 py-3" aria-label="지금 처지">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <div className="flex min-w-0 items-baseline gap-3">
        <p className="font-sign text-5xl leading-none">{age}<span className="text-3xl">세</span></p>
        <p className="min-w-0 break-words text-lg font-bold">{standing}</p>
      </div>
      <dl className="flex gap-6 lg:hidden">{/* 넓은 화면은 왼쪽 칸에 같은 숫자가 있다 */}
        <div><dt className="text-[13px] text-ink-2">월 소득</dt><dd className="text-xl font-bold tabular-nums">{income > 0 ? formatMan(income) : "—"}</dd></div>
        <div><dt className="text-[13px] text-ink-2">통장</dt><dd className="text-xl font-bold tabular-nums">{assets === 0 ? "—" : assets < 0 ? `−${formatMan(-assets)}` : formatMan(assets)}</dd></div>
      </dl>
      </div>
      <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="진행 조절">{controls}</div>
      {clock}
    </section>
  );
}
