"use client";

import { useEffect, useMemo } from "react";
import { CARDS_BY_ID } from "@/lib/cards/cards";
import { PATH_NAME, pathParams, type Path } from "@/lib/engine/params";
import { simulateCohort, type LifeResult } from "@/lib/engine/simulate";
import { sceneStateFromYear } from "@/lib/art/state";
import { formatWon } from "@/lib/game/format";
import { shopName, type PlayOptions } from "@/lib/game/play";
import { PixelScene } from "./PixelScene";
import { Chip, Cite, Delta, Meter, Panel, SignButton, Stat } from "./ui";

const EVENT_TEXT: Record<string, string> = {
  recession: "경기가 얼어붙은 해였습니다.",
  health: "건강에 큰 일이 있었습니다.",
  quit_side_job: "몸이 버티지 못해 회사를 그만뒀습니다.",
};

/** 1칸 = 1년. 영업한 해는 초록(매출이 클수록 진하게), 폐업한 해는 빨강 ×, 아직 안 온 해는 회색. */
export function YearMap({ life, path, upTo }: { life: LifeResult; path: Path; upTo: number }) {
  const base = pathParams(path).rev0 * 12;
  return (
    <ol className="grid grid-cols-10 gap-1" aria-label="영업 지도: 한 칸이 한 해">
      {Array.from({ length: 20 }, (_, i) => {
        const y = life.years[i];
        const closed = life.closedYear === i + 1;
        if (!y || i + 1 > upTo) return <li key={i} className="aspect-square rounded-[3px] bg-rule" aria-label={`${i + 1}년차 아직`} />;
        if (closed) return <li key={i} className="grid aspect-square place-items-center rounded-[3px] bg-seal text-xs font-bold text-white" aria-label={`${i + 1}년차 폐업`}>×</li>;
        const a = Math.max(0.3, Math.min(1, y.revenue / (base * 1.4)));
        return <li key={i} className="aspect-square rounded-[3px] bg-open" style={{ opacity: a }} aria-label={`${i + 1}년차 영업`} />;
      })}
    </ol>
  );
}

export function Peers({ seed, path, opts, year }: { seed: number; path: Path; opts: PlayOptions; year: number }) {
  const peers = useMemo(() => simulateCohort(seed, path, opts).peers, [seed, path, opts]);
  return (
    <ul className="flex flex-col gap-1.5 text-sm">
      {peers.map((r, i) => {
        const closed = r.closedYear !== null && r.closedYear <= year;
        return (
          <li key={i} className="flex items-center justify-between gap-2">
            <span>{PATH_NAME[r.path]}</span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${closed ? "bg-seal/15 text-seal" : "bg-open/15 text-open"}`}>
              {closed ? `${r.closedYear}년째 폐업` : "영업 중"}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function StatGrid({ life, year, phase }: { life: LifeResult; year: number; phase: "card" | "result" }) {
  // 카드를 고르기 전에는 지난해 기록을 보여 준다(올해 기록에는 아직 고르지 않은 선택이 들어 있다)
  const at = phase === "result" ? year : year - 1;
  const cur = life.years[at - 1];
  const prev = life.years[at - 2];
  // 첫 해 카드 전에는 시작 때의 통장과 빚을 보여 준다
  const debt0 = life.years[0].debt;
  const cash0 = life.start.savings - (life.startupCost - debt0);
  const cash = cur ? cur.cash : cash0;
  return (
    <div className="grid grid-cols-2 gap-2">
      <Stat label="통장" value={formatWon(cash)} tone={cash < 0 ? "bad" : undefined} delta={cur && prev ? <Delta value={cur.cash - prev.cash} /> : undefined} />
      <Stat label="빚" value={formatWon(cur ? cur.debt : debt0)} />
      <Stat label="월 매출" value={cur ? formatWon(cur.revenue / 12) : "–"} delta={cur && prev ? <Delta value={(cur.revenue - prev.revenue) / 12} /> : undefined} />
      <Meter label="체력" value={cur ? cur.stamina : 100} delta={cur ? cur.stamina - (prev ? prev.stamina : 100) : undefined} />
    </div>
  );
}

export function Play(p: {
  life: LifeResult;
  path: Path;
  seed: number;
  opts: PlayOptions;
  year: number;
  phase: "card" | "result";
  onChoose: (i: number) => void;
  onNext: () => void;
}) {
  const { life, path, year, phase } = p;
  const log = life.years[year - 1];
  const card = log.card ? CARDS_BY_ID[log.card.id] : null;
  const closedNow = life.closedYear === year;
  const scene = sceneStateFromYear(path, log, false);
  const prev = life.years[year - 2];
  const profitWord = log.profit >= 0 ? "남긴 이익" : "난 적자";

  useEffect(() => {
    if (phase !== "card" || !card) return;
    const onKey = (e: KeyboardEvent) => {
      const i = Number(e.key) - 1;
      if (i >= 0 && i < card.choices.length) p.onChoose(i);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // 폰은 한 줄, 넓은 화면은 3단: 왼쪽(상태) · 가운데(그림과 카드) · 오른쪽(영업 지도와 같은 날 4명)
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[260px_minmax(0,1fr)_260px] lg:items-start lg:gap-x-6">
      <header className="sticky top-0 z-10 -mx-4 flex lg:col-span-3 items-center justify-between border-b border-rule bg-paper/95 px-4 py-2 backdrop-blur">
        <div>
          <p className="font-sign text-lg leading-none">{shopName(p.seed, path)}</p>
          <p className="text-[11px] text-ink-2">{PATH_NAME[path]} · {log.age}세</p>
        </div>
        <p className="rounded-full bg-open/15 px-3 py-1 text-sm font-bold text-open">영업 {year}년차</p>
      </header>

      <PixelScene path={path} state={phase === "result" ? scene : { ...scene, shutter: 0 }} className="rounded-md border border-rule lg:col-start-2 lg:row-start-2" />

      <div className="lg:col-start-1 lg:row-span-2 lg:row-start-2">
        <StatGrid life={life} year={year} phase={phase} />
      </div>

      <div aria-live="polite" className="flex flex-col gap-3 lg:col-start-2 lg:row-start-3">
        {phase === "card" && card && (
          <section className="overflow-hidden rounded-md border border-rule bg-sheet shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
            <div className="bg-sheet-2 px-4 py-2.5 text-sm leading-snug">
              <p><span aria-hidden>📊</span> <b>{card.stat}</b></p>
              <p className="mt-0.5">{card.ids.map((id, i) => <span key={id}>{i > 0 && " / "}<Cite id={id} /></span>)}</p>
            </div>
            <div className="flex flex-col gap-3 p-4">
              <h2 className="text-xl font-extrabold leading-snug">{card.title}</h2>
              <p className="text-sm leading-relaxed">{card.situation}</p>
              {card.note && <p className="text-xs text-ink-2">{card.note}</p>}
              <ol className="flex flex-col gap-2">
                {card.choices.map((c, i) => (
                  <li key={c.label}>
                    <button type="button" onClick={() => p.onChoose(i)} className="w-full rounded-md border-2 border-rule p-3 text-left transition-colors hover:border-office active:bg-sheet-2">
                      <span className="block text-[15px] font-bold leading-snug">
                        <span className="mr-1 font-mono text-office">{i + 1}</span> {c.label}
                      </span>
                      <span className="mt-2 flex flex-wrap gap-1.5">
                        {c.chips.map((chip) => <Chip key={chip} text={chip} />)}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {phase === "result" && (
          <Panel className="flex flex-col gap-3">
            {card && log.card && (
              <div>
                <p className="text-xs text-ink-2">이번 해의 선택</p>
                <p className="text-[15px] font-bold">「{card.choices[log.card.choice].label}」</p>
                <p className="mt-1.5 flex flex-wrap gap-1.5">{card.choices[log.card.choice].chips.map((chip) => <Chip key={chip} text={chip} />)}</p>
              </div>
            )}
            {!card && <p className="text-sm text-ink-2">이번 해는 큰 사건 없이 지나갔습니다.</p>}
            {log.events.map((e) => EVENT_TEXT[e] && <p key={e} className="text-sm font-bold text-warn">{EVENT_TEXT[e]}</p>)}
            <p className="flex items-center justify-between border-t border-rule pt-3 text-sm">
              <span>올해 {profitWord}</span>
              <span className="font-mono text-base font-bold tabular-nums"><Delta value={log.profit} /></span>
            </p>
            {prev && <p className="-mt-2 text-[11px] text-ink-2">지난해 {formatWon(prev.profit)}</p>}
            <SignButton onClick={p.onNext}>
              {closedNow ? "가게 문을 닫는다" : year >= life.years.length ? "마지막 장면으로" : "다음 해로"}
            </SignButton>
          </Panel>
        )}
      </div>

      <Panel title="영업 지도" className="lg:col-start-3 lg:row-start-2">
        <YearMap life={life} path={path} upTo={phase === "result" ? year : year - 1} />
        <p className="mt-2 text-[11px] text-ink-2">한 칸이 한 해 · 초록이 진할수록 매출이 컸던 해</p>
      </Panel>

      <details className="rounded-md border border-rule bg-sheet px-4 py-3 lg:col-start-3 lg:row-start-3" open>
        <summary className="cursor-pointer text-sm font-bold">같은 날 창업한 4명</summary>
        <div className="mt-2">
          <Peers seed={p.seed} path={path} opts={p.opts} year={year} />
        </div>
      </details>
    </div>
  );
}
