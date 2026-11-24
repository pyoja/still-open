"use client";

import { useEffect, useRef } from "react";
import { describeScene } from "@/lib/art/describe";
import { GLOW_COLOR, type Painter } from "@/lib/art/painter";
import { drawScene, SCENE_H, SCENE_W, type ArtPath, type SceneState } from "@/lib/art/scenes";

export class CanvasPainter implements Painter {
  readonly width = SCENE_W;
  readonly height = SCENE_H;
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

/** 점 그림 한 장. 상태가 바뀌면 다시 그린다. 정수 배로 키워 번지지 않게 보여 준다. */
/** 분식집과 학원은 아직 전용 그림이 없어 치킨집과 카페 그림을 쓴다 */
const ART_OF: Record<string, ArtPath> = { bunsik: "chicken", academy: "cafe" };
export function PixelScene({ path: rawPath, state, className }: { path: ArtPath | "bunsik" | "academy"; state: SceneState; className?: string }) {
  const path: ArtPath = ART_OF[rawPath] ?? (rawPath as ArtPath);
  const ref = useRef<HTMLCanvasElement>(null);
  const { night, crowd, shutter, lit } = state;
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (ctx) drawScene(new CanvasPainter(ctx), path, { night, crowd, shutter, lit });
  }, [path, night, crowd, shutter, lit]);
  return (
    <canvas
      ref={ref}
      width={SCENE_W}
      height={SCENE_H}
      role="img"
      aria-label={describeScene(path, state)}
      className={className}
      style={{ width: "100%", height: "auto", aspectRatio: "16 / 9", imageRendering: "pixelated" }}
    />
  );
}
