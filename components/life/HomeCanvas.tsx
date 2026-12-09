"use client";

import { useEffect, useRef } from "react";
import { IntFit } from "@/components/IntFit";
import { drawHome, HOME_H, HOME_W, type HomeArt } from "@/lib/art/home";
import type { Painter } from "@/lib/art/painter";
import { GLOW_COLOR } from "@/lib/art/painter";

class HomePainter implements Painter {
  readonly width = HOME_W;
  readonly height = HOME_H;
  constructor(private ctx: CanvasRenderingContext2D) {}
  rect(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x, y, w, h);
  }
  glow(x: number, y: number, w: number, h: number, a: number) {
    this.ctx.globalAlpha = a;
    this.ctx.fillStyle = GLOW_COLOR;
    this.ctx.fillRect(x, y, w, h);
    this.ctx.globalAlpha = 1;
  }
}

/** 0세 집 장면. 움직임 줄이기 설정이면 한 장면만 그린다. */
export function HomeCanvas({ kind, seed, label }: { kind: HomeArt; seed: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const p = new HomePainter(ctx);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      drawHome(p, kind, 0, seed);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      drawHome(p, kind, now - t0, seed);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [kind, seed]);
  return (
    <IntFit w={HOME_W}>
    <canvas
      ref={ref}
      width={HOME_W}
      height={HOME_H}
      role="img"
      aria-label={label}
      className="block w-full"
      style={{ aspectRatio: "16 / 9", imageRendering: "pixelated" }}
    />
    </IntFit>
  );
}
