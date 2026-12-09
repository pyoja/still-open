"use client";
// 한국 점 지도 + 내 시·도 위치 점(깜빡임). 근사 좌표 · 시·도 단위 위치 (lib/art/koreamap.ts)
import { useEffect, useRef } from "react";
import { IntFit } from "@/components/IntFit";
import { drawKoreaMap, MAP_H, MAP_W } from "@/lib/art/koreamap";
import type { Painter } from "@/lib/art/painter";

class MapPainter implements Painter {
  readonly width = MAP_W;
  readonly height = MAP_H;
  constructor(private ctx: CanvasRenderingContext2D) {}
  rect(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, w, h);
  }
  glow() {}
}

export function KoreaMap({ sido, label, mark }: { sido: string; label: string; mark?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const p = new MapPainter(ctx);
    const draw = (pulse: boolean) => {
      ctx.clearRect(0, 0, MAP_W, MAP_H);
      drawKoreaMap(p, { sido, pulse, mark });
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(true);
      return;
    }
    let on = false;
    draw(on);
    const id = setInterval(() => draw((on = !on)), 700);
    return () => clearInterval(id);
  }, [sido, mark]);
  return (
    <IntFit w={MAP_W} className="mx-auto w-full max-w-[320px]">
    <canvas
      ref={ref}
      width={MAP_W}
      height={MAP_H}
      role="img"
      aria-label={label}
      className="block w-full"
      style={{ imageRendering: "pixelated" }}
    />
    </IntFit>
  );
}
