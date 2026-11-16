"use client";
// 추모관 진열장의 카드 한 장: 도트 얼굴·이름·생몰·인생 제목·칩. 펼치면 ☆ 줄과 평생 요약.
import { causeLabel } from "@/lib/life/cause";
import { useState } from "react";
import { stageOf } from "@/lib/art/avatar";
import { formatMan } from "@/lib/life/narrate";
import type { LifeRecord } from "@/lib/records/life-store";
import { PixelAvatar } from "../PixelAvatar";

/** 촛불: 일찍 떠난 사람부터 오래 산 사람까지 1~5개(장식) */
const candles = (age: number) => "🕯".repeat(Math.max(1, Math.min(5, Math.ceil(age / 20))));

function Chips({ l }: { l: LifeRecord }) {
  const chips: string[] = [];
  if (l.ownerYears > 0) chips.push("내 집");
  if (l.shops.length > 0) chips.push(`가게 ${l.shops.length}곳`);
  if (l.children > 0) chips.push(`자녀 ${l.children}명`);
  if (l.marriages > 0) chips.push(l.divorces > 0 ? "이혼 경험" : "결혼");
  if (chips.length === 0) return null;
  return (
    <p className="mt-2 flex flex-wrap gap-1.5">
      {chips.map((c) => <span key={c} className="rounded-full border border-rule px-2 py-0.5 text-[11px] text-ink-2">{c}</span>)}
    </p>
  );
}

export function LifeCard({ life: l }: { life: LifeRecord }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="flex flex-col overflow-hidden rounded-md border border-rule bg-sheet">
      <div className="flex gap-3 p-3">
        <div className="shrink-0 rounded border border-rule bg-sheet-2 p-1">
          <PixelAvatar stage={stageOf(l.deathAge)} sex={l.sex} seed={l.seed} size={64} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center justify-between gap-2">
            <span className="font-sign text-lg leading-tight">{l.name}{l.custom && <span className="ml-1.5 align-middle rounded-full border border-rule px-1.5 py-0.5 font-sans text-[11px] text-ink-2">커스텀</span>}</span>
            <span aria-label="촛불" className="text-sm">{candles(l.deathAge)}</span>
          </p>
          <p className="text-xs text-ink-2">{l.birthYear}~{l.birthYear + l.deathAge} · {l.deathAge}세 · {l.region}</p>
          <p className="mt-1 text-sm font-bold">{l.title}</p>
          <p className="text-xs text-ink-2">{l.titleWhy}</p>
          <p className="mt-1 text-xs text-ink-2">사인: {causeLabel(l.cause, l.deathAge) || "기록 없음"}</p>
          <Chips l={l} />
        </div>
      </div>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="border-t border-rule px-3 py-1.5 text-left text-xs font-bold text-office">
        {open ? "접기" : "평생 요약과 ☆ 줄 펼치기"}
      </button>
      {open && (
        <div className="border-t border-rule bg-sheet-2 px-3 py-2 text-sm">
          <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
            <li>일한 해 {l.workedYears}년</li>
            <li>평생 소득 {formatMan(l.lifetimeIncomeMan)}</li>
            <li>마지막 자산 {formatMan(l.finalAssetsMan)}</li>
            <li>구직 중인 해 {l.seekingYears}년</li>
            <li>내 집에서 {l.ownerYears}년</li>
            <li>만난 통계 {l.seenNoteIds.length}개</li>
          </ul>
          {l.shops.length > 0 && (
            <p className="mt-2 text-xs">가게: {l.shops.map((s) => `${s.name}(${s.ending})`).join(", ")}</p>
          )}
          {l.stars.length > 0 ? (
            <ul className="mt-2 flex flex-col gap-1">
              {l.stars.map((s, i) => <li key={i} className="text-xs"><span aria-hidden>☆</span> <span className="font-mono text-ink-2">{s.age}세</span> {s.text}</li>)}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-ink-2">☆ 표시한 줄이 없는 인생입니다.</p>
          )}
        </div>
      )}
    </li>
  );
}
