// 효과 칩: 나쁜 것(−)은 빨강 ▼, 좋은 것(+)은 초록 ▲. 색과 기호를 함께 쓴다.
import type { States } from "@/lib/life/events";
import { fxChips, fxChipText } from "./pure";

export function FxChips({ fx, size = "sm", className = "" }: { fx: Partial<States> | undefined; size?: "sm" | "md"; className?: string }) {
  const chips = fxChips(fx);
  if (chips.length === 0) return null;
  return (
    <span className={`flex flex-wrap gap-1.5 ${className}`}>
      {chips.map((c) => (
        <span key={c.key} className={`inline-flex items-center gap-1 rounded-full font-bold ${size === "md" ? "px-3 py-1 text-[15px]" : "px-2.5 py-0.5 text-[13px]"} ${c.delta > 0 ? "bg-open/15 text-open" : "bg-seal/15 text-seal"}`}>
          <span aria-hidden="true">{c.delta > 0 ? "▲" : "▼"}</span>
          {fxChipText(c)}
        </span>
      ))}
    </span>
  );
}
