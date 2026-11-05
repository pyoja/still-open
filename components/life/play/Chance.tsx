// 게임 속 확률 표시(2026-11-04 결정 P1·P2·P5). 숫자 + 말 + 짧은 바늘 연출. 통계가 아니라 게임 가정이다.
import { chanceWord } from "@/lib/life/chance";

/** 선택지 위 확률 칩: "🎲 35% · 도전" (+ 오기 보정, 통계와 함께 보일 땐 "게임 가정") */
export function ChanceChip({ pct, grit, prep, assumed }: { pct: number; grit?: boolean; prep?: boolean; assumed?: boolean }) {
  return (
    <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[13px] font-bold">
      <span className="rounded-sm border border-[#1a1f26]/50 px-1.5">성공 가능성 {pct}% · {chanceWord(pct)}</span>
      {grit && <span className="rounded-sm bg-open/15 px-1.5 text-open">지난 실패의 오기 +15%p</span>}
      {prep && <span className="rounded-sm bg-open/15 px-1.5 text-open">이직 준비 +10%p</span>}
      {assumed && <span className="font-normal text-ink-2">게임 가정</span>}
    </span>
  );
}
