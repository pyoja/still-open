"use client";

import { useCallback, useMemo } from "react";
import { PixelCanvas } from "@/components/PixelCanvas";
import { Doc } from "@/components/ui";
import { drawLifeRoom, LIFEROOM_H, LIFEROOM_W, roomCaption, roomItems } from "@/lib/art/lifeRoom";
import type { Painter } from "@/lib/art/painter";
import type { Life } from "@/lib/life/simulate";

/** 결말 "삶이 남긴 방": 이 인생의 기록으로 소품을 채운 방 한 칸 */
export function LeftBehindRoom({ life }: { life: Life }) {
  const items = useMemo(() => roomItems(life), [life]);
  const spouse = life.marriages[life.marriages.length - 1]?.spouseName;
  const who = [
    spouse ? `배우자 ${spouse}` : "",
    ...life.births.map((b) => `자녀 ${b.name}`),
    ...["친구", "동기", "전우", "선배"].map((r) => { const c = life.cast.find((x) => x.role === r); return c ? `${r === "친구" ? "친구" : r === "동기" ? "입사 동기" : r === "전우" ? "군대 전우" : "선배"} ${c.name.replace(/ 선배$/, "")}` : ""; }),
    life.pet ? `반려동물 ${life.cast.find((c) => c.role === "반려")?.name ?? life.pet}` : "",
  ].filter(Boolean);
  const draw = useCallback((p: Painter) => drawLifeRoom(p, items), [items]);
  return (
    <Doc title="삶 이 남 긴 방">
      <PixelCanvas width={LIFEROOM_W} height={LIFEROOM_H} draw={draw} label={roomCaption(items)} className="rounded-md border border-rule" />
      {who.length > 0 && <p className="mt-2 text-sm leading-relaxed text-ink">방에 남은 사람들: {who.join(", ")}</p>}
      <p className="mt-2 text-xs text-ink-2">다닌 회사의 사원증, 가게 간판, 함께한 사람의 사진, 취미와 반려동물까지 이 인생의 기록으로 방을 채웠어요.</p>
    </Doc>
  );
}
