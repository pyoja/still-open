"use client";

import { useCallback, useMemo, type ReactNode } from "react";
import { PixelCanvas } from "@/components/PixelCanvas";
import { bubbleLayout, drawBubbleMap, HERO_H, HERO_W } from "@/lib/art/hero";
import type { Painter } from "@/lib/art/painter";
import { provinceShares } from "@/lib/landing/provinces";

/** 첫 화면 큰 그림: 왼쪽 버블 지도 + 오른쪽 순위판. 클수록 많이 태어나는 시·도. mark는 신고서에 적힌 시·도 */
export function HeroMap({ mark, children }: { mark?: string; children?: ReactNode }) {
  const shares = useMemo(() => provinceShares(), []);
  const sorted = useMemo(() => [...shares].sort((a, b) => b.pct - a.pct), [shares]);
  const top = sorted.slice(0, 3);
  const rest = 100 - top.reduce((s, t) => s + t.pct, 0);
  const labels = useMemo(() => bubbleLayout(shares).filter((b) => top.some((t) => t.name === b.name)), [shares, top]);
  const draw = useCallback((p: Painter) => drawBubbleMap(p, shares, { mark }), [shares, mark]);
  return (
    <figure className="overflow-hidden rounded-[3px] border border-rule border-t-[6px] border-t-office bg-sheet">
      <figcaption className="flex flex-col gap-0.5 px-4 pb-2 pt-3">
        <b className="font-sign text-[1.4rem] font-normal leading-tight">태어날 동네는 추첨으로 정해져요</b>
        <span className="text-xs text-ink-2">버블이 클수록 뽑힐 확률이 높아요</span>
      </figcaption>
      <div className="grid items-center gap-4 px-4 pb-3 min-[480px]:grid-cols-[200px_1fr]">
        <div className="relative mx-auto w-full max-w-[200px]">
          <PixelCanvas width={HERO_W} height={HERO_H} draw={draw} label={`시·도별 출생 비중 버블 지도. 가장 큰 곳은 ${top.map((t) => `${t.name} ${t.pct.toFixed(1)}%`).join(", ")}`} />
          {labels.map((b) => (
            <span key={b.name} aria-hidden className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-[10px] font-extrabold leading-none text-[#1a1f26]" style={{ left: `${(100 * b.x) / HERO_W}%`, top: `${(100 * b.y) / HERO_H}%` }}>
              {b.name}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          {top.map((t, i) => (
            <div key={t.name} className="flex items-baseline justify-between border-b border-dashed border-rule pb-1">
              <span className="font-bold">{t.name}</span>
              <b className={`font-mono text-office ${i === 0 ? "text-[1.9rem] leading-tight" : "text-xl"}`}>{t.pct.toFixed(1)}%</b>
            </div>
          ))}
          <div className="flex items-baseline justify-between text-sm text-ink-2">
            <span>나머지 {sorted.length - top.length}곳 합계</span>
            <b className="font-mono">{rest.toFixed(1)}%</b>
          </div>
          {mark && sorted.some((s) => s.name === mark) && (
            <p className="text-xs text-seal"><span aria-hidden>●</span> 빨간 버블은 위 출생신고서에 적힌 시·도예요</p>
          )}
        </div>
      </div>
      {children && <div className="border-t border-dashed border-rule px-4 py-3">{children}</div>}
      <p className="border-t border-dashed border-rule px-4 py-1.5 text-[11px] text-ink-2">출처 국가데이터처 2025 출생통계 · 지도 위치는 대략적이에요</p>
    </figure>
  );
}
