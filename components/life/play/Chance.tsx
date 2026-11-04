// 게임 속 확률 표시(2026-11-04 결정 P1·P2·P5). 숫자 + 말 + 짧은 바늘 연출. 통계가 아니라 게임 가정이다.
import { chanceWord } from "@/lib/life/chance";

/** 선택지 위 확률 칩: "🎲 35% · 도전" (+ 오기 보정, 통계와 함께 보일 땐 "게임 가정") */
export function ChanceChip({ pct, grit, prep, assumed }: { pct: number; grit?: boolean; prep?: boolean; assumed?: boolean }) {
  return (
    <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[13px] font-bold">
      <span className="rounded-sm border border-[#1a1f26]/50 px-1.5">🎲 {pct}% · {chanceWord(pct)}</span>
      {grit && <span className="rounded-sm bg-open/15 px-1.5 text-open">지난 실패의 오기 +15%p</span>}
      {prep && <span className="rounded-sm bg-open/15 px-1.5 text-open">이직 준비 +10%p</span>}
      {assumed && <span className="font-normal text-ink-2">게임 가정</span>}
    </span>
  );
}

/** 굴린 결과: 성공 칸(초록)과 실패 칸(회색) 위에서 바늘이 0.6초 움직여 멈춘다 */
export function RollBar({ pct, ok }: { pct: number; ok: boolean }) {
  const at = ok ? pct / 2 : pct + (100 - pct) / 2; // 바늘이 멈추는 자리(성공이면 성공 칸 가운데)
  return (
    <div className="mt-1.5 flex items-center gap-2 text-[13px] font-bold" aria-label={`게임 속 확률 ${pct}%, ${ok ? "성공" : "실패"}`}>
      <span className="relative h-2.5 w-28 shrink-0 overflow-hidden rounded-full border border-[#1a1f26]/40 bg-rule" aria-hidden="true">
        <span className="absolute inset-y-0 left-0 bg-open/60" style={{ width: `${pct}%` }} />
        <span className="needle absolute inset-y-0 w-0.5 bg-ink" style={{ left: `${at}%` }} />
      </span>
      <span className={ok ? "text-open" : "text-seal"}>🎲 {pct}% {ok ? "성공" : "실패"}</span>
    </div>
  );
}
