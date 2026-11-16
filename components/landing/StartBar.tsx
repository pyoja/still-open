"use client";

import { useMemo } from "react";
import Link from "next/link";
import { BADGES, lifeBook } from "@/lib/life/badges";
import { plainLives } from "@/lib/records/life-store";
import { useLifeRecords } from "./hooks";

// 버튼 모양은 이 둘뿐: 큰 것(h-[60px]) 하나, 작은 것(h-[52px]) 둘. 모서리·테두리·간격은 같고, 그림자는 큰 것만.
const BTN = "flex w-full flex-col items-center justify-center rounded-md border-2 border-[#1a1f26] px-3 text-center font-extrabold dark:border-ink";
// 그림자는 시작 버튼에만 둬서 시작 버튼이 가장 도드라지게 한다
const SHADOW = "shadow-[3px_3px_0_#1a1f26] dark:shadow-[3px_3px_0_var(--color-ink)]";

/** 랜딩의 시작 버튼 줄: 큰 시작 버튼 하나 + 같은 폭 둘(내 기록 · 커스텀 모드) */
export function StartCta() {
  const lives = plainLives(useLifeRecords()); // 커스텀 판은 세지 않는다
  const earned = useMemo(() => lifeBook(lives, 0).earned.length, [lives]);
  return (
    <div className="flex flex-col gap-3">
      <Link id="start-cta" href="/life" className={`${BTN} ${SHADOW} h-[60px] bg-sign text-xl text-[#1a1f26] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#1a1f26]`}>
        ▷ 일생 시작하기
      </Link>
      <div className="grid grid-cols-2 gap-3">
        <Link href="/life/records" className={`${BTN} h-[52px] bg-sheet text-base text-ink active:translate-x-[2px] active:translate-y-[2px]`}>
          내 기록
          <span className="text-xs font-medium text-ink-2">끝낸 인생 {lives.length}번 · 훈장 {earned}/{BADGES.length}</span>
        </Link>
        <Link href="/life/custom" className={`${BTN} h-[52px] bg-sheet text-base text-ink active:translate-x-[2px] active:translate-y-[2px]`}>
          커스텀 모드
          <span className="text-xs font-medium text-ink-2">이름, 성별, 지역, 형편 정하기</span>
        </Link>
      </div>
    </div>
  );
}
