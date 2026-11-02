"use client";

import { useEffect, useMemo, useState } from "react";
import { sampleBirth } from "@/lib/landing/provinces";
import { useReducedMotion } from "./hooks";

const SEEDS = [3, 18, 41, 77, 129, 256, 404, 913];

/** 출생신고서 미리보기. 통계 비율로 뽑은 값이 몇 초마다 바뀐다(움직임 줄이기면 멈춘다) */
export function BirthCert() {
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setI((x) => (x + 1) % SEEDS.length), 3200);
    return () => clearInterval(t);
  }, [reduced]);
  const b = useMemo(() => sampleBirth(SEEDS[i]), [i]);
  const rows: [string, string][] = [["태어난 곳", b.region], ["가정 형편", b.income], ["형제 순서", b.order], ["태어난 달", b.month]];
  return (
    <div className="relative rotate-[-2deg] overflow-hidden rounded-[3px] border border-rule bg-sheet shadow-sm" aria-label="출생신고서 미리보기(통계 비율로 뽑은 예시)">
      <p className="bg-office px-3 py-1.5 text-xs font-bold tracking-widest text-white">출 생 신 고 서</p>
      <dl className="grid gap-1 p-3 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex gap-2 border-b border-dashed border-rule pb-1">
            <dt className="w-16 shrink-0 text-xs text-ink-2">{k}</dt>
            <dd key={`${i}-${k}`} className="roll font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      <span aria-hidden className="absolute bottom-2 right-3 rotate-[-8deg] rounded-full border-2 border-seal px-2 py-0.5 text-xs font-bold text-seal">접수</span>
      <p className="px-3 pb-2 text-[11px] text-ink-2">예시 · 통계 비율대로 뽑은 값이에요</p>
    </div>
  );
}
