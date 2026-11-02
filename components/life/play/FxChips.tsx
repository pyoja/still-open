// 효과 칩: 나쁜 것(−)은 빨강 ▼, 좋은 것(+)은 초록 ▲. 색과 기호를 함께 쓴다.
import type { States } from "@/lib/life/events";
import { fxChips, fxChipText } from "./pure";

const man = (n: number) => { const a = Math.abs(n); return a >= 10000 ? `${Math.floor(a / 10000)}억${a % 10000 ? ` ${(a % 10000).toLocaleString("ko-KR")}만` : ""}` : `${a.toLocaleString("ko-KR")}만`; };

export function FxChips({ fx, cash, size = "sm", className = "" }: { fx: Partial<States> | undefined; cash?: number; size?: "sm" | "md"; className?: string }) {
  const chips = fxChips(fx);
  if (chips.length === 0 && !cash) return null;
  return (
    <span className={`flex flex-wrap gap-1.5 ${className}`}>
      {cash ? (
        <span className={`inline-flex items-center gap-1 rounded-full font-bold ${size === "md" ? "px-3 py-1 text-[15px]" : "px-2.5 py-0.5 text-[13px]"} ${cash > 0 ? "bg-open/15 text-open" : "bg-seal/15 text-seal"}`}>
          <span aria-hidden="true">{cash > 0 ? "▲" : "▼"}</span>
          통장 {cash > 0 ? "+" : "−"}{man(cash)} 원
        </span>
      ) : null}
      {chips.map((c) => (
        <span key={c.key} className={`inline-flex items-center gap-1 rounded-full font-bold ${size === "md" ? "px-3 py-1 text-[15px]" : "px-2.5 py-0.5 text-[13px]"} ${c.delta > 0 ? "bg-open/15 text-open" : "bg-seal/15 text-seal"}`}>
          <span aria-hidden="true">{c.delta > 0 ? "▲" : "▼"}</span>
          {fxChipText(c)}
        </span>
      ))}
    </span>
  );
}
