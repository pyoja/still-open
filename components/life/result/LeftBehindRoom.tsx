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
  const draw = useCallback((p: Painter) => drawLifeRoom(p, items), [items]);
  return (
    <Doc title="삶 이 남 긴 방">
      <PixelCanvas width={LIFEROOM_W} height={LIFEROOM_H} draw={draw} label={roomCaption(items)} className="rounded-md border border-rule" />
      <p className="mt-2 text-xs text-ink-2">다닌 회사의 사원증, 가게 간판, 함께한 사람의 사진, 취미와 반려동물까지 이 인생의 기록으로 방을 채웠어요.</p>
    </Doc>
  );
}
