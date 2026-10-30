"use client";
// 검은 엔딩 4장면. 자동으로 넘어가지 않는다 — 눌러서 넘기거나 건너뛴다.
import { useState } from "react";
import { Cite } from "@/components/ui";
import { num } from "@/lib/engine/data";
import { BIRTH_YEAR } from "@/lib/life/facts";
import { funeralLine, lastYearLine } from "@/lib/life/result";
import type { Life } from "@/lib/life/simulate";

export function BlackEnding({ life, name, onDone }: { life: Life; name: string; onDone: () => void }) {
  const [i, setI] = useState(0);
  const total = num("region.pop.total");
  const scenes = [
    <p key="a" className="text-xl leading-relaxed">{lastYearLine(life)}</p>,
    <p key="b" className="text-lg leading-relaxed">{funeralLine(life)}</p>,
    <div key="c">
      <p className="font-sign text-5xl">{name}</p>
      <p className="mt-3 font-mono text-base text-white/80">{BIRTH_YEAR} — {BIRTH_YEAR + life.deathAge}</p>
      <p className="mt-2 text-sm text-white/60">{life.region}에서 태어나 {life.deathAge}세에 떠났습니다.</p>
    </div>,
    <div key="d">
      <p className="text-lg leading-relaxed">{total.toLocaleString("ko-KR")}명 가운데,<br />단 한 번뿐인 인생이었습니다.</p>
      <p className="mt-3"><Cite id="region.pop.total" dark /></p>
    </div>,
  ];
  const last = i === scenes.length - 1;
  return (
    <section className="flex min-h-[85vh] flex-col bg-night px-6 py-8 text-center text-white" aria-label="마지막 장면">
      <div className="flex flex-1 items-center justify-center" aria-live="polite">
        <div key={i} className="reveal max-w-md">{scenes[i]}</div>
      </div>
      <div className="mx-auto flex w-full max-w-xs flex-col gap-2">
        <button type="button" onClick={() => (last ? onDone() : setI(i + 1))} className="rounded-md border border-white/40 px-4 py-3 text-sm font-bold text-white">
          {last ? "결과 보기" : "다음"} <span aria-hidden className="ml-1 text-white/50">{i + 1}/{scenes.length}</span>
        </button>
        {!last && <button type="button" onClick={onDone} className="py-2 text-xs text-white/60 underline underline-offset-4">건너뛰고 결과 보기</button>}
      </div>
    </section>
  );
}
