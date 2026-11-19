"use client";

import { useCallback, useMemo } from "react";
import { PixelCanvas } from "@/components/PixelCanvas";
import { Doc } from "@/components/ui";
import { drawLifeRoom, LIFEROOM_H, LIFEROOM_W, roomCaption, roomItems } from "@/lib/art/lifeRoom";
import type { Painter } from "@/lib/art/painter";
import type { Life } from "@/lib/life/simulate";
import { PixelAvatar } from "../PixelAvatar";
import { mourners } from "./EndingPixels";

/** 결말 "마지막으로 살던 집"(6차 C10, 옛 이름 삶이 남긴 방): 이 인생의 기록으로 소품을 채운 방 한 칸과 그 안의 사람들 */
export function LeftBehindRoom({ life }: { life: Life }) {
  const items = useMemo(() => roomItems(life), [life]);
  const people = useMemo(() => mourners(life), [life]);
  const who = [
    ...["동기", "전우", "선배"].map((r) => { const c = life.cast.find((x) => x.role === r); return c ? `${r === "친구" ? "친구" : r === "동기" ? "입사 동기" : r === "전우" ? "군대 전우" : "선배"} ${c.name.replace(/ 선배$/, "")}` : ""; }),
    life.pet ? `반려동물 ${life.cast.find((c) => c.role === "반려")?.name ?? life.pet}` : "",
  ].filter(Boolean);
  const draw = useCallback((p: Painter) => drawLifeRoom(p, items), [items]);
  return (
    <Doc title="마지막으로 살던 집">
      <div className="relative">
        <PixelCanvas width={LIFEROOM_W} height={LIFEROOM_H} draw={draw} label={roomCaption(items)} className="w-full rounded-md border border-rule" />
        {/* 방 그림 안에 함께한 사람들(2026-11-18 7차 28번) */}
        <ul className="absolute inset-x-2 bottom-2 flex flex-wrap items-end justify-center gap-x-3 gap-y-1" aria-label="집에 함께한 사람들">
        {people.map((p, i) => (
          <li key={p.key} className={`flex flex-col items-center ${p.gone ? "opacity-40 grayscale" : ""}`}>
            <PixelAvatar stage={p.stage} sex={p.sex} seed={life.seed + i * 17} size={people.length > 6 ? 44 : 60} />
            <span className="mt-0.5 block max-w-[80px] rounded bg-sheet/90 px-1.5 text-center text-[11px] leading-tight">{p.name ? `${p.name} ` : ""}{p.label}</span>
          </li>
        ))}
        </ul>
      </div>
      {who.length > 0 && <p className="mt-2 text-sm leading-relaxed text-ink">그 밖에 기억 속에 남은 사람들: {who.join(", ")}</p>}
      <p className="mt-2 text-xs text-ink-2">다닌 회사의 사원증, 가게 간판, 함께한 사람의 사진, 취미와 반려동물까지 이 인생의 기록으로 방을 채웠어요.</p>
    </Doc>
  );
}
