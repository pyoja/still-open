"use client";

import Link from "next/link";
import { PATH_NAME } from "@/lib/engine/params";
import { pickPath, shopName } from "@/lib/game/play";
import { useSavedGame } from "./hooks";

/** 화면 아래에 늘 붙어 있는 시작 바 */
export function StartBar() {
  const saved = useSavedGame();
  const cta = "rounded-md border-2 border-[#1a1f26] px-5 py-3 text-center text-base font-extrabold shadow-[3px_3px_0_#1a1f26] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#1a1f26]";
  return (
    <div className="fixed inset-x-0 bottom-3 z-20 flex justify-center px-3">
      <div className="flex w-full max-w-[520px] gap-2 rounded-xl border border-rule bg-sheet/95 p-2 shadow-lg backdrop-blur">
        {saved && (
          <Link href="/play/resume" className={`${cta} flex-1 bg-sheet`}>
            이어서 하기
            <span className="block text-[11px] font-normal text-ink-2">
              {shopName(saved.seed, pickPath(saved.seed))} · {PATH_NAME[pickPath(saved.seed)]} {saved.year}년차
            </span>
          </Link>
        )}
        <Link href="/play" className={`${cta} flex-1 bg-sign text-[#1a1f26]`}>
          창업하기
        </Link>
      </div>
    </div>
  );
}
