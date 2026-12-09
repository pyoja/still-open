"use client";

import { useEffect, useRef } from "react";
import { avatarSize, drawAvatar, drawFace, FACE_SIZE, STAGE_LABEL, type Outfit, type Sex, type Stage } from "@/lib/art/avatar";
import { CanvasPainter } from "@/lib/art/canvasPainter";

const BODY_W = 26;
const BODY_H = 34;

/** 신원 카드용 도트 얼굴(face, 기본) 또는 전신. size 는 화면에서의 가로 픽셀 수. */
export function PixelAvatar({
  stage, sex, seed, outfit, size = 96, face = true,
}: {
  stage: Stage;
  sex: Sex;
  seed: number;
  outfit?: Outfit;
  size?: number;
  face?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const w = face ? FACE_SIZE : BODY_W;
  const h = face ? FACE_SIZE : BODY_H;
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const p = new CanvasPainter(ctx, w, h);
    const draw = (t: number) => {
      p.clear();
      if (face) drawFace(p, stage, sex, seed, outfit, t);
      else {
        const s = avatarSize(stage);
        drawAvatar(p, (BODY_W - s.w) >> 1, BODY_H - s.h, stage, sex, seed, outfit, t);
      }
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(0);
      return;
    }
    let raf = 0, last = -1;
    const t0 = performance.now();
    const loop = (now: number) => {
      const t = now - t0;
      const frame = Math.floor(t / 130); // 눈 깜빡임 단위로만 다시 그린다
      if (frame !== last) { last = frame; draw(t); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [stage, sex, seed, outfit, face, w, h]);
  return (
    <canvas
      ref={ref}
      width={w}
      height={h}
      role="img"
      aria-label={`${STAGE_LABEL[stage]} ${sex === "male" ? "남성" : "여성"} 도트 그림`}
      style={{ width: size, height: (size * h) / w, imageRendering: "pixelated" }}
    />
  );
}
