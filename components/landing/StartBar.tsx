"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

/** 오늘 날짜 기반 씨앗값(YYYYMMDD를 해시) */
function todaySeed(): number {
  const d = new Date();
  const Y = d.getFullYear();
  const M = String(d.getMonth() + 1).padStart(2, "0");
  const D = String(d.getDate()).padStart(2, "0");
  const num = Number(`${Y}${M}${D}`);
  return ((num * 7919 + 104729) % 2_000_000_000) + 1;
}

/** 랜딩의 시작 버튼 (일생 시작하기 + 오늘의 인생) */
export function StartCta() {
  const [seed, setSeed] = useState<number | null>(null);

  useEffect(() => {
    setSeed(todaySeed());
  }, []);

  return (
    <div className="flex flex-col gap-2.5 sm:max-w-md sm:flex-row">
      <Link
        href="/life"
        className="block flex-1 rounded-md border-2 border-[#1a1f26] bg-sign px-5 py-4 text-center text-xl font-extrabold text-[#1a1f26] shadow-[3px_3px_0_#1a1f26] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#1a1f26]"
      >
        일생 시작하기
      </Link>
      <Link
        href={seed ? `/life?seed=${seed}` : "/life"}
        className="block flex-1 rounded-md border-2 border-[#1a1f26] bg-sheet px-4 py-4 text-center text-base font-bold text-ink shadow-[3px_3px_0_#1a1f26] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_#1a1f26]"
        title="오늘 날짜가 정한 씨앗으로 시작해요. 친구와 공유해서 같은 출생으로 살 수 있어요."
      >
        📅 오늘의 인생
      </Link>
    </div>
  );
}
