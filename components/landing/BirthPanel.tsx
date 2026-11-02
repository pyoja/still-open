"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { sampleBirth } from "@/lib/landing/provinces";
import { HeroMap } from "./HeroMap";
import { useReducedMotion } from "./hooks";

const SEEDS = [3, 18, 41, 77, 129, 256, 404, 913];

type Birth = ReturnType<typeof sampleBirth>;

function Cert({ b, i }: { b: Birth; i: number }) {
  const rows: [string, string][] = [["태어난 곳", b.region], ["가정 형편", b.income], ["형제 순서", b.order], ["태어난 달", b.month]];
  return (
    <div className="relative rotate-[-2deg] overflow-hidden rounded-[3px] border border-rule bg-sheet shadow-sm" aria-label="출생신고서 미리보기(통계 비율로 뽑은 예시)">
      <p className="bg-office px-4 py-2 text-sm font-bold tracking-[0.3em] text-white">출 생 신 고 서</p>
      <dl className="grid gap-1.5 p-4 text-base">
        {rows.map(([k, v]) => (
          <div key={k} className="flex gap-3 border-b border-dashed border-rule pb-1.5">
            <dt className="w-20 shrink-0 text-sm text-ink-2">{k}</dt>
            <dd key={`${i}-${k}`} className="roll text-lg font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      <span aria-hidden className="absolute bottom-3 right-4 rotate-[-8deg] rounded-full border-2 border-seal px-2.5 py-0.5 text-sm font-bold text-seal">접수</span>
      <p className="px-4 pb-3 text-xs text-ink-2">이번 판에서는 이렇게 태어날 수도 있어요 · 통계 비율대로 뽑은 예시예요</p>
    </div>
  );
}

/** 출생신고서(위) + 버블 지도(아래). 신고서 값이 몇 초마다 바뀌고, 그 시·도 버블이 빨갛게 바뀐다(움직임 줄이기면 멈춘다) */
export function BirthHero({ children }: { children?: ReactNode }) {
  const reduced = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => setI((x) => (x + 1) % SEEDS.length), 3200);
    return () => clearInterval(t);
  }, [reduced]);
  const b = useMemo(() => sampleBirth(SEEDS[i]), [i]);
  return (
    <div className="grid gap-5">
      <Cert b={b} i={i} />
      <HeroMap mark={b.region.split(" ")[0]}>{children}</HeroMap>
    </div>
  );
}
