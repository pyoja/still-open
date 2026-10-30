"use client";

import Link from "next/link";
import { PATH_NAME } from "@/lib/engine/params";
import { pickPath, shopName } from "@/lib/game/play";
import { useSavedGame } from "./hooks";

const cta =
  "block rounded-md border-2 border-[#1a1f26] px-5 py-3.5 text-center text-lg font-extrabold shadow-[3px_3px_0_#1a1f26] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#1a1f26]";

/** 숫자 아래에 놓는 큰 시작 버튼. 하던 판이 있으면 이어서 하기가 함께 나온다. */
export function StartCta() {
  const saved = useSavedGame();
  const path = saved ? pickPath(saved.seed) : null;
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Link href="/life" className={`${cta} flex-1 bg-sign text-[#1a1f26]`}>
        일생 시작하기 <span className="text-xs font-bold">(시험판)</span>
        <span className="block text-xs font-normal">태어나서 죽을 때까지 · 무료 · 가입 없음</span>
      </Link>
      <Link href="/play" className={`${cta} flex-1 bg-sheet`}>
        창업하기
        <span className="block text-xs font-normal text-ink-2">가게 편 · 약 10분</span>
      </Link>
      {saved && path && (
        <Link href="/play/resume" className={`${cta} flex-1 bg-sheet`}>
          이어서 하기
          <span className="block text-xs font-normal text-ink-2">
            {shopName(saved.seed, path)} · {PATH_NAME[path]} {saved.year}년차
          </span>
        </Link>
      )}
    </div>
  );
}
