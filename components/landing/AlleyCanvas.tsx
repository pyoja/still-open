"use client";

import { useEffect, useRef, useState } from "react";
import { IntFit } from "@/components/IntFit";
import { ALLEY_H, ALLEY_W, drawAlley } from "@/lib/art/alley";
import { CanvasPainter } from "../PixelScene";
import { useReducedMotion } from "./hooks";

/** 골목의 하루. 12프레임으로 그리고, 탭이 안 보이면 멈추고, 움직임 줄이기면 정지 그림 + "움직임 켜기". */
export function AlleyCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [forced, setForced] = useState(false);
  const animate = !reduced || forced;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const painter = new CanvasPainter(ctx);
    const hour = new Date().getHours();
    const night = hour < 6 || hour >= 19;
    if (!animate) {
      drawAlley(painter, 3000, night); // 모든 가게가 문을 연 한 장면
      return;
    }
    let id = 0;
    let last = 0;
    const loop = (now: number) => {
      if (now - last > 1000 / 12 && !document.hidden) {
        last = now;
        drawAlley(painter, Date.now(), night);
      }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [animate]);

  return (
    <div>
      <IntFit w={ALLEY_W}>
      <canvas
        ref={ref}
        width={ALLEY_W}
        height={ALLEY_H}
        role="img"
        aria-label="움직이는 도트 그림: 골목의 가게들, 걷는 사람들, 배달 오토바이. 가게 하나가 셔터를 내리고 불이 꺼졌다가 공사를 거쳐 새 가게로 문을 엽니다."
        className="block w-full"
        style={{ aspectRatio: "16 / 9", imageRendering: "pixelated" }}
      />
      </IntFit>
      {!animate && (
        <button type="button" onClick={() => setForced(true)} className="mt-2 text-xs text-ink-2 underline underline-offset-4">
          움직임 켜기
        </button>
      )}
    </div>
  );
}
