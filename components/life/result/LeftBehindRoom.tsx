"use client";

import { useEffect, useMemo, useRef } from "react";
import { IntFit } from "@/components/IntFit";
import { Doc } from "@/components/ui";
import { CanvasPainter } from "@/lib/art/canvasPainter";
import { drawLifeRoom, LIFEROOM_H, LIFEROOM_W, roomCaption, roomItems } from "@/lib/art/lifeRoom";
import type { Life } from "@/lib/life/simulate";
import { mourners } from "./EndingPixels";

/** 결말 "마지막으로 살던 집"(6차 C10, 옛 이름 삶이 남긴 방): 이 인생의 기록으로 소품을 채운 방 한 칸과 그 안의 사람들. 반려동물은 움직인다(11차 N5) */
export function LeftBehindRoom({ life }: { life: Life }) {
  const items = useMemo(() => roomItems(life), [life]);
  const people = useMemo(() => mourners(life), [life]);
  const ref = useRef<HTMLCanvasElement>(null);
  const who = [
    ...["동기", "전우", "선배"].map((r) => { const c = life.cast.find((x) => x.role === r); return c ? `${r === "친구" ? "친구" : r === "동기" ? "입사 동기" : r === "전우" ? "군대 전우" : "선배"} ${c.name.replace(/ 선배$/, "")}` : ""; }),
    life.pet ? `반려동물 ${life.cast.find((c) => c.role === "반려")?.name ?? life.pet}` : "",
  ].filter(Boolean);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const p = new CanvasPainter(ctx, LIFEROOM_W, LIFEROOM_H);
    const room = people.map((m, i) => ({ stage: m.stage, sex: m.sex, seed: life.seed + i * 17, gone: m.gone }));
    const paint = (t: number) => { p.clear(); drawLifeRoom(p, items, room, t); };
    // 움직임 줄이기 설정이거나 반려동물이 없으면 한 장만 그린다
    if (!items.pet || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { paint(0); return; }
    let raf = 0, last = -1;
    const t0 = performance.now();
    const loop = (now: number) => {
      const t = now - t0;
      const frame = Math.floor(t / 100); // 초당 10번만 다시 그린다
      if (frame !== last) { last = frame; paint(t); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [items, people, life.seed]);
  return (
    <Doc title="마지막으로 살던 집">
      <div>
        <IntFit w={LIFEROOM_W}><canvas ref={ref} width={LIFEROOM_W} height={LIFEROOM_H} role="img" aria-label={roomCaption(items)} className="block w-full" style={{ imageRendering: "pixelated" }} /></IntFit>
      </div>
      {/* 사람은 방 그림 안에 전신으로 서 있고(9차 N6), 누가 누구인지는 아래 글로 적는다 */}
      <p className="mt-2 text-sm leading-relaxed text-ink">방에 선 사람: {people.map((m) => `${m.name ? `${m.name} ` : ""}${m.label}`).join(", ")}</p>
      {who.length > 0 && <p className="mt-2 text-sm leading-relaxed text-ink">그 밖에 기억 속에 남은 사람들: {who.join(", ")}</p>}
      <p className="mt-2 text-xs text-ink-2">벽과 선반의 소품은 이 인생에서 다닌 일터, 함께한 사람, 취미로 채웠어요.</p>
    </Doc>
  );
}
