"use client";

import { useCallback, useMemo } from "react";
import { PixelCanvas } from "@/components/PixelCanvas";
import { Doc } from "@/components/ui";
import { drawLifeRoom, LIFEROOM_H, LIFEROOM_W, roomCaption, roomItems } from "@/lib/art/lifeRoom";
import type { Painter } from "@/lib/art/painter";
import type { Life } from "@/lib/life/simulate";
import { mourners } from "./EndingPixels";

/** 결말 "마지막으로 살던 집"(6차 C10, 옛 이름 삶이 남긴 방): 이 인생의 기록으로 소품을 채운 방 한 칸과 그 안의 사람들 */
export function LeftBehindRoom({ life }: { life: Life }) {
  const items = useMemo(() => roomItems(life), [life]);
  const people = useMemo(() => mourners(life), [life]);
  const who = [
    ...["동기", "전우", "선배"].map((r) => { const c = life.cast.find((x) => x.role === r); return c ? `${r === "친구" ? "친구" : r === "동기" ? "입사 동기" : r === "전우" ? "군대 전우" : "선배"} ${c.name.replace(/ 선배$/, "")}` : ""; }),
    life.pet ? `반려동물 ${life.cast.find((c) => c.role === "반려")?.name ?? life.pet}` : "",
  ].filter(Boolean);
  const draw = useCallback((p: Painter) => drawLifeRoom(p, items, people.map((m, i) => ({ stage: m.stage, sex: m.sex, seed: life.seed + i * 17, gone: m.gone }))), [items, people, life.seed]);
  return (
    <Doc title="마지막으로 살던 집">
      <div>
        <PixelCanvas width={LIFEROOM_W} height={LIFEROOM_H} draw={draw} label={roomCaption(items)} className="w-full rounded-md border border-rule" />
      </div>
      {/* 사람은 방 그림 안에 전신으로 서 있고(9차 N6), 누가 누구인지는 아래 글로 적는다. 빛바랜 쪽이 먼저 떠난 사람 */}
      <p className="mt-2 text-sm leading-relaxed text-ink">방에 선 사람: {people.map((m) => `${m.name ? `${m.name} ` : ""}${m.label}${m.gone ? "(먼저 떠남)" : ""}`).join(", ")}</p>
      {who.length > 0 && <p className="mt-2 text-sm leading-relaxed text-ink">그 밖에 기억 속에 남은 사람들: {who.join(", ")}</p>}
      <p className="mt-2 text-xs text-ink-2">다닌 회사의 사원증, 가게 간판, 함께한 사람의 사진, 취미와 반려동물까지 이 인생의 기록으로 방을 채웠어요.</p>
    </Doc>
  );
}
