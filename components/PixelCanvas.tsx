"use client";

import { useEffect, useRef } from "react";
import { IntFit } from "./IntFit";
import { GLOW_COLOR, type Painter } from "@/lib/art/painter";

class Ctx2DPainter implements Painter {
  constructor(
    private ctx: CanvasRenderingContext2D,
    readonly width: number,
    readonly height: number,
  ) {}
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

/** 크기가 정해진 점 그림 한 장. draw가 바뀌면 다시 그린다(beat가 있으면 숨 쉬듯 두 모양을 번갈아 그린다). */
export function PixelCanvas({
  width,
  height,
  draw,
  label,
  className,
  beatMs,
}: {
  width: number;
  height: number;
  draw: (p: Painter, beat: boolean) => void;
  label: string;
  className?: string;
  beatMs?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const p = new Ctx2DPainter(ctx, width, height);
    const paint = (beat: boolean) => {
      ctx.clearRect(0, 0, width, height);
      draw(p, beat);
    };
    paint(false);
    if (!beatMs || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let on = false;
    const id = setInterval(() => paint((on = !on)), beatMs);
    return () => clearInterval(id);
  }, [width, height, draw, beatMs]);
  return (
    <IntFit w={width}>
    <canvas
      ref={ref}
      width={width}
      height={height}
      role="img"
      aria-label={label}
      className={`block ${className ?? ""}`}
      style={{ width: "100%", height: "auto", aspectRatio: `${width} / ${height}`, imageRendering: "pixelated" }}
    />
    </IntFit>
  );
}
