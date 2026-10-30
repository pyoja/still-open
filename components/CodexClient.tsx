"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CARDS } from "@/lib/cards/cards";
import { dist } from "@/lib/engine/data";
import { ENDING_NAMES } from "@/lib/engine/simulate";
import { formatWon } from "@/lib/game/format";
import { MEDALS, book, clearRuns, exportRuns } from "@/lib/records/store";
import { MemorialCard } from "./landing/Collection";
import { notifyChange, useRuns } from "./landing/hooks";
import { Panel } from "./ui";

const REGIONS = dist("start.region.dist").map((d) => d.label);

function Slot({ on, children }: { on: boolean; children: React.ReactNode }) {
  return <li className={`rounded-md border px-3 py-2 text-sm ${on ? "border-open/50 bg-open/10 font-bold" : "border-rule text-ink-2"}`}>{on ? children : "???"}</li>;
}

export function CodexClient({ totalStats }: { totalStats: number }) {
  const runs = useRuns();
  const b = useMemo(() => book(runs), [runs]);
  const [confirming, setConfirming] = useState(false);

  const download = () => {
    const url = URL.createObjectURL(new Blob([exportRuns(localStorage)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "아직-영업-중-내-기록.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto flex w-full max-w-[1000px] flex-1 flex-col gap-8 px-5 py-8">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-sign text-4xl">도감과 추모관</h1>
        <Link href="/" className="text-sm font-bold text-office underline underline-offset-4">← 처음으로</Link>
      </header>
      <p className="text-sm text-ink-2">기록은 이 브라우저에만 저장됩니다. 다른 기기에서는 보이지 않고, 브라우저 기록을 지우면 함께 지워집니다.</p>

      <section aria-label="추모관">
        <h2 className="mb-1 font-sign text-2xl">간판 내린 가게들</h2>
        <p className="mb-3 text-sm text-ink-2">끝까지 해 낸 가게를 오래 기억하려고 모신 곳이에요.</p>
        {runs.length === 0 ? (
          <p className="rounded-md border border-dashed border-rule p-6 text-center text-sm text-ink-2">아직 모신 가게가 없습니다. 한 판을 끝내면 여기에 놓입니다.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{runs.map((r) => <MemorialCard key={r.id} run={r} />)}</ul>
        )}
      </section>

      <section aria-label="최고 기록" className="grid gap-3 sm:grid-cols-2">
        <Panel title="👑 가장 오래 버틴 가게">{b.longest ? <p className="text-sm"><b>{b.longest.shop}</b> · {b.longest.years}년 · {b.longest.ending}</p> : <p className="text-sm text-ink-2">아직 없음</p>}</Panel>
        <Panel title="💰 가장 많이 남긴 돈">{b.richest ? <p className="text-sm"><b>{b.richest.shop}</b> · {formatWon(b.richest.netWorth)}</p> : <p className="text-sm text-ink-2">아직 없음</p>}</Panel>
      </section>

      <section aria-label="도감">
        <h2 className="mb-3 font-sign text-2xl">도감</h2>
        <div className="flex flex-col gap-6">
          <div>
            <h3 className="mb-2 text-sm font-bold">🏁 결말 <span className="font-mono">{b.endings.size}/{ENDING_NAMES.length}</span></h3>
            <ul className="grid gap-2 sm:grid-cols-3">{ENDING_NAMES.map((e) => <Slot key={e} on={b.endings.has(e)}>{e}</Slot>)}</ul>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-bold">🎴 사건 카드 <span className="font-mono">{b.cards.size}/{CARDS.length}</span></h3>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{CARDS.map((c) => <Slot key={c.id} on={b.cards.has(c.id)}>{c.title}</Slot>)}</ul>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-bold">📊 만난 통계 <span className="font-mono">{b.stats.size}/{totalStats}</span></h3>
            <span className="block h-3 overflow-hidden rounded-full bg-rule"><span className="block h-full bg-open" style={{ width: `${(b.stats.size / totalStats) * 100}%` }} /></span>
            <p className="mt-1 text-xs text-ink-2">카드와 결과 화면에서 실제로 본 통계 숫자의 개수입니다.</p>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-bold">🗺 지역 <span className="font-mono">{b.regions.size}/{REGIONS.length}</span></h3>
            <ul className="flex flex-wrap gap-2 text-sm">{REGIONS.map((r) => <li key={r} className={`rounded-full border px-3 py-1 ${b.regions.has(r) ? "border-open/50 bg-open/10 font-bold" : "border-rule text-ink-2"}`}>{b.regions.has(r) ? r : "?"}</li>)}</ul>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-bold">🏅 훈장 <span className="font-mono">{b.medals.length}/{MEDALS.length}</span></h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {MEDALS.map((m) => {
                const on = b.medals.includes(m.id);
                return (
                  <li key={m.id} className={`rounded-md border px-3 py-2 text-sm ${on ? "border-sign bg-sign/20" : "border-rule text-ink-2"}`}>
                    <b>{on ? m.name : "???"}</b>
                    <span className="block text-xs">{m.how}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <section aria-label="기록 관리" className="rounded-md border border-rule bg-sheet-2 p-4 text-sm">
        <h2 className="mb-2 font-bold">기록 관리</h2>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={download} disabled={runs.length === 0} className="rounded-md border border-rule bg-sheet px-3 py-1.5 font-bold disabled:opacity-40">내보내기(파일)</button>
          {!confirming ? (
            <button type="button" onClick={() => setConfirming(true)} disabled={runs.length === 0} className="rounded-md border border-rule bg-sheet px-3 py-1.5 font-bold disabled:opacity-40">기록 지우기</button>
          ) : (
            <span className="flex items-center gap-2">
              <span className="text-seal">모든 기록이 사라집니다. 지울까요?</span>
              <button type="button" onClick={() => { clearRuns(localStorage); notifyChange(); setConfirming(false); }} className="rounded-md bg-seal px-3 py-1.5 font-bold text-white">지운다</button>
              <button type="button" onClick={() => setConfirming(false)} className="rounded-md border border-rule bg-sheet px-3 py-1.5 font-bold">취소</button>
            </span>
          )}
        </div>
      </section>
    </main>
  );
}
