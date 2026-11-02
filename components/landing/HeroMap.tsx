"use client";

import { useCallback, useMemo } from "react";
import { PixelCanvas } from "@/components/PixelCanvas";
import { drawBubbleMap, HERO_H, HERO_W } from "@/lib/art/hero";
import type { Painter } from "@/lib/art/painter";
import { provinceShares } from "@/lib/landing/provinces";

/** 첫 화면 큰 그림: 한국 점 지도 위의 둥근 버블. 클수록 많이 태어나는 시·도 */
export function HeroMap() {
  const shares = useMemo(() => provinceShares(), []);
  const top = useMemo(() => [...shares].sort((a, b) => b.pct - a.pct).slice(0, 3), [shares]);
  const draw = useCallback((p: Painter, beat: boolean) => drawBubbleMap(p, shares, { beat }), [shares]);
  return (
    <figure className="rounded-md border border-rule bg-sheet p-4">
      <figcaption className="text-sm font-bold">어디서 태어날지, 버블이 클수록 많이 태어나는 곳</figcaption>
      <div className="mx-auto mt-2 max-w-[420px]">
        <PixelCanvas width={HERO_W} height={HERO_H} draw={draw} beatMs={900} label={`시·도별 출생 비중 버블 지도. 가장 큰 곳은 ${top.map((t) => `${t.name} ${t.pct.toFixed(1)}%`).join(", ")}`} />
      </div>
      <p className="mt-1 text-xs text-ink-2">
        {top.map((t) => `${t.name} ${t.pct.toFixed(1)}%`).join(" · ")} · 위치는 대략 · 국가데이터처 · 2025
      </p>
    </figure>
  );
}
