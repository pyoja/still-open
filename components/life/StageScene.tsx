"use client";

import { useEffect, useMemo, useRef } from "react";
import { CanvasPainter } from "@/lib/art/canvasPainter";
import { pickScene, sceneLabel, type SceneInput } from "@/lib/art/family";
import type { HomeArt } from "@/lib/art/home";
import { IntFit } from "@/components/IntFit";
import { drawStage, STAGE_H, STAGE_W } from "@/lib/art/stage";

/** 가운데 장면(가족·집). 나이·상태·가족 구성으로 장면과 인물이 정해진다. 움직임 줄이기 설정이면 한 장면만 그린다. */
export function StageScene({
  input, seed, home, caption,
}: {
  input: SceneInput;
  seed: number;
  home: HomeArt;
  caption?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const plan = useMemo(
    () => pickScene(input),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [input.age, input.status, input.marital, input.children, input.ownerHome, input.siblings, input.parents, input.grandchildren, input.sex, input.biz, input.pet],
  );
  const owner = input.ownerHome;
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const p = new CanvasPainter(ctx, STAGE_W, STAGE_H);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      drawStage(p, plan, 0, seed, home, owner);
      return;
    }
    let raf = 0, last = -1;
    const t0 = performance.now();
    const loop = (now: number) => {
      const t = now - t0;
      const frame = Math.floor(t / 100); // 초당 10번만 다시 그린다
      if (frame !== last) { last = frame; drawStage(p, plan, t, seed, home, owner); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [plan, seed, home, owner]);
  return (
    <figure className="m-0">
      <IntFit w={STAGE_W}>
      <canvas
        ref={ref}
        width={STAGE_W}
        height={STAGE_H}
        role="img"
        aria-label={sceneLabel(plan)}
        className="block w-full"
        style={{ aspectRatio: "16 / 9", imageRendering: "pixelated" }}
      />
      </IntFit>
      {caption ? <figcaption className="mt-1 text-center text-xs text-muted">{caption}</figcaption> : null}
    </figure>
  );
}
