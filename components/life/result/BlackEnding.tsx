"use client";
// 검은 엔딩 4장면. 자동으로 넘어가지 않는다 — 눌러서 넘기거나 건너뛴다.
import { causePhrase } from "@/lib/life/cause";
import { useState } from "react";
import { Cite } from "@/components/ui";
import { num } from "@/lib/engine/data";
import { BIRTH_YEAR } from "@/lib/life/facts";
import { daysLived, farewellLine, funeralLine, goodMoments, lastYearLine } from "@/lib/life/result";
import type { Life } from "@/lib/life/simulate";
import { FamilyDots, LifeMap } from "./EndingPixels";
import { splitSentences } from "./sentences";

const BIG = "text-3xl font-bold leading-relaxed sm:text-4xl break-keep text-balance";
/** 문장마다 한 줄. 글자 중간에서 끊기지 않게 낱말 단위로 줄을 바꾼다 */
const Sentences = ({ text }: { text: string }) => (
  <p className={BIG}>{splitSentences(text).map((t, k) => <span key={k} className="block mt-3 first:mt-0">{t}</span>)}</p>
);

/** "98세. 일에서 물러난 채 마지막 해를 맞았습니다." → 나이는 마침표 없이 크고 다른 색, 뒷문장은 "채" 뒤에서 줄바꿈 */
const LastYear = ({ text }: { text: string }) => {
  const m = text.match(/^(\d+세)\.\s*(.*)$/);
  if (!m) return <Sentences text={text} />;
  const rest = m[2].replace(/채 /, "채\n").split("\n");
  return (
    <div>
      <p className="text-6xl font-bold text-sign sm:text-7xl">{m[1]}</p>
      <p className={BIG + " mt-4"}>{rest.map((t, k) => <span key={k} className="block">{t}</span>)}</p>
    </div>
  );
};

export function BlackEnding({ life, name, onDone }: { life: Life; name: string; onDone: () => void }) {
  const [i, setI] = useState(0);
  const total = num("region.pop.total");
  const scenes = [
    <LastYear key="a" text={lastYearLine(life)} />,
    <div key="s">
      <p className="text-sm text-white/60">마지막 장면</p>
      {life.deathLines.map((t, k) => <p key={k} className="mt-4 text-xl leading-relaxed break-keep text-balance text-white/90">{t}</p>)}
    </div>,
    <div key="f">
      <p className="text-sm text-white/60">스쳐 지나가는 날들</p>
      {goodMoments(life).map((m, k) => <p key={k} className="reveal mt-4 text-lg leading-relaxed break-keep text-[#9be3a8]" style={{ animationDelay: `${k * 0.6}s` }}>{m.age}세, {m.text}</p>)}
    </div>,
    <div key="b"><Sentences text={funeralLine(life)} /><p className="mt-4 text-lg break-keep text-white/80">{farewellLine(life)}</p><FamilyDots life={life} seed={life.seed} /></div>,
    <div key="c">
      <p className="font-sign text-6xl text-sign">{name}</p>
      <p className="mt-4 font-mono text-xl text-white/90">{BIRTH_YEAR} — {BIRTH_YEAR + life.deathAge}</p>
      <p className="mt-2 text-lg text-white/70 break-keep text-balance"><span className="block">{life.region}에서 태어나</span><span className="block">{life.deathAge}세에 {causePhrase(life.cause, life.deathAge)} 세상을 떠났습니다.</span></p>
      {life.deathAge >= 1 && <p className="mt-2 text-base text-white/60 break-keep">{life.deathAge}년, 날로 치면 약 {daysLived(life).toLocaleString("ko-KR")}일을 살았습니다.</p>}
    </div>,
    <div key="d">
      <LifeMap life={life} />
      <p className={BIG}><span className="block">{total.toLocaleString("ko-KR")}명 가운데,</span><span className="mt-4 block">단 한 번뿐인 인생이었습니다.</span></p>
      <p className="mt-4"><Cite id="region.pop.total" dark /></p>
    </div>,
  ];
  const last = i === scenes.length - 1;
  return (
    <section className="fixed inset-0 z-50 flex flex-col bg-night px-6 py-12 text-center text-white min-h-screen" aria-label="마지막 장면">
      <div className="flex flex-1 items-center justify-center" aria-live="polite">
        <div key={i} className="reveal max-w-lg">{scenes[i]}</div>
      </div>
      <div className="mx-auto flex w-full max-w-xs flex-col gap-2">
        <button type="button" onClick={() => (last ? onDone() : setI(i + 1))} className="rounded-md border-2 border-white/60 bg-white/10 px-5 py-3.5 text-base font-bold text-white shadow-md hover:bg-white/20 whitespace-pre-wrap">
          {last ? "결과 보기" : "다음"} <span aria-hidden className="ml-1 text-white/50">{i + 1}/{scenes.length}</span>
        </button>
        {!last && <button type="button" onClick={onDone} className="py-2 text-sm text-white/60 underline underline-offset-4">건너뛰고 결과 보기</button>}
      </div>
    </section>
  );
}
