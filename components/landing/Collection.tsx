"use client";

import Link from "next/link";
import { useMemo } from "react";
import { BADGES, lifeBook } from "@/lib/life/badges";
import { plainLives } from "@/lib/records/life-store";
import { ExampleMemorials } from "./Extras";
import { useLifeRecords } from "./hooks";

/** 일생 편 요약: 끝낸 인생 수·최근 3명·훈장 */
export function LifeSummary() {
  const all = useLifeRecords();
  const lives = useMemo(() => plainLives(all), [all]); // 커스텀 판은 첫 화면 통계에 넣지 않는다
  const earned = useMemo(() => lifeBook(lives, 0).earned.length, [lives]);
  return (
    <section aria-label="일생 추모관과 도감" className="rounded-md border border-rule bg-sheet p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-sign text-2xl">일생 추모관</h2>
        <Link href="/life/records" className="text-sm font-bold text-office underline underline-offset-4">내 기록 보기</Link>
      </div>
      <p className="mt-1 text-sm text-ink-2">끝낸 인생 {lives.length}번 · 훈장 {earned}/{BADGES.length}</p>
      {lives.length > 0 ? (
        <ul className="mt-2 flex flex-col gap-1 text-sm">
          {lives.slice(0, 3).map((l) => (
            <li key={l.id}><b>{l.name}</b> <span className="text-ink-2">{l.deathAge}세 · {l.title}</span></li>
          ))}
        </ul>
      ) : (
        <ExampleMemorials />
      )}
    </section>
  );
}
