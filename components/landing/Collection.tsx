"use client";

import Link from "next/link";
import { useMemo } from "react";
import { PATH_NAME, type Path } from "@/lib/engine/params";
import { dailyPreview, dateKST } from "@/lib/game/daily";
import { BADGES, lifeBook } from "@/lib/life/badges";
import { MEDALS, book, type RunRecord } from "@/lib/records/store";
import { plainLives } from "@/lib/records/life-store";
import { PixelScene } from "../PixelScene";
import { ExampleMemorials } from "./Extras";
import { useLifeRecords, useNow, useRuns } from "./hooks";

const EXAMPLES: (RunRecord & { example: true })[] = [
  { example: true, id: "ex1", seed: 1, path: "cafe", shop: "골목 모퉁이 커피", openedAge: 27, years: 4, closed: true, ending: "조용히 내린 셔터", netWorth: 0, endedAt: "", region: "서울", picks: {}, statIds: [] },
  { example: true, id: "ex2", seed: 2, path: "chicken", shop: "달빛 통닭", openedAge: 29, years: 11, closed: true, ending: "10년 넘게 버틴 가게", netWorth: 0, endedAt: "", region: "경기", picks: {}, statIds: [] },
  { example: true, id: "ex3", seed: 3, path: "online", shop: "작은 상자 상점", openedAge: 26, years: 2, closed: true, ending: "빚이 남은 셔터", netWorth: 0, endedAt: "", region: "부산", picks: {}, statIds: [] },
];

/** 추모관 그림: 낮에 셔터가 내려온 가게. 어두운 결말 장면보다 또렷하게 보인다 */
const CLOSED_DAY = { night: false, crowd: 0, shutter: 2, lit: false } as const;

export function MemorialCard({ run, example }: { run: RunRecord; example?: boolean }) {
  return (
    <li className="overflow-hidden rounded-md border border-rule bg-sheet">
      <PixelScene path={run.path} state={run.closed ? CLOSED_DAY : { night: false, crowd: 1, shutter: 0, lit: true }} />
      <div className="p-3">
        <p className="flex items-center justify-between gap-2">
          <span className="font-sign text-lg leading-tight">{run.shop}</span>
          {example ? <span className="rounded-full border border-rule px-2 text-[11px] text-ink-2">예시</span> : <span className="candle" aria-hidden>🕯</span>}
        </p>
        <p className="text-xs text-ink-2">
          {run.openedAge}세~{run.openedAge + run.years}세 · {run.years}년 · {PATH_NAME[run.path as Path]} · {run.region}
        </p>
        <p className="mt-1 text-sm font-bold">{run.ending}</p>
      </div>
    </li>
  );
}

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

/** 내 기록 한 줄 + 추모관 미리보기 */
export function Memorial({ totalStats }: { totalStats: number }) {
  const runs = useRuns();
  const b = useMemo(() => book(runs), [runs]);
  const shown = runs.slice(0, 3);
  return (
    <section aria-label="내 기록과 추모관" className="flex flex-col gap-4">
      <LifeSummary />
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-rule bg-sheet-2 px-4 py-3 text-sm">
        <p>
          <b>내 기록</b> 문 닫은 가게 {runs.length}곳 · 만난 통계 {b.stats.size}/{totalStats}
        </p>
        <Link href="/codex" className="font-bold text-office underline underline-offset-4">기록 보기</Link>
      </div>
      <div>
        <div className="mb-1 flex items-baseline justify-between">
          <h2 className="font-sign text-2xl">간판 내린 가게들</h2>
          <Link href="/codex" className="text-sm font-bold text-office underline underline-offset-4">모두 보기</Link>
        </div>
        <p className="mb-3 text-sm text-ink-2">끝까지 해 낸 가게를 오래 기억하려고 모신 곳이에요. 기록은 이 브라우저에만 남습니다.</p>
        <ul className="grid gap-3 sm:grid-cols-3">
          {shown.length > 0 ? shown.map((r) => <MemorialCard key={r.id} run={r} />) : EXAMPLES.map((r) => <MemorialCard key={r.id} run={r} example />)}
        </ul>
        {shown.length === 0 && <p className="mt-2 text-xs text-ink-2">아직 모신 가게가 없어서 모양만 보여 드리는 예시예요. 한 판을 끝내면 당신의 가게가 여기에 놓입니다.</p>}
      </div>
    </section>
  );
}

/** 도감 요약과 오늘의 공채 */
export function CodexSummary({ totalStats, totalCards, totalRegions }: { totalStats: number; totalCards: number; totalRegions: number }) {
  const runs = useRuns();
  const b = useMemo(() => book(runs), [runs]);
  const tiles: [string, string, number, number][] = [
    ["🏁", "결말", b.endings.size, b.endingTotal],
    ["🎴", "사건 카드", b.cards.size, totalCards],
    ["📊", "만난 통계", b.stats.size, totalStats],
    ["🗺", "지역", b.regions.size, totalRegions],
    ["🏅", "훈장", b.medals.length, MEDALS.length],
  ];
  return (
    <section aria-label="도감">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="font-sign text-2xl">도감</h2>
        <Link href="/codex" className="text-sm font-bold text-office underline underline-offset-4">펼쳐 보기</Link>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {tiles.map(([e, name, n, total]) => (
          <li key={name} className="rounded-md border border-rule bg-sheet px-3 py-3 text-center">
            <p className="text-xl" aria-hidden>{e}</p>
            <p className="text-xs text-ink-2">{name}</p>
            <p className="font-mono text-lg font-bold tabular-nums">{n}<span className="text-sm text-ink-2">/{total}</span></p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DailyCard() {
  const now = useNow(60_000);
  const date = now > 0 ? dateKST(now) : null;
  const pv = useMemo(() => (date ? dailyPreview(date) : null), [date]);
  return (
    <section aria-label="오늘의 공채" className="rounded-md border-2 border-[#1a1f26] bg-sheet p-4 shadow-[3px_3px_0_#1a1f26]">
      <h2 className="font-sign text-2xl">오늘의 공채</h2>
      <p className="mt-1 text-sm text-ink-2">오늘은 누구나 같은 사람, 같은 가게, 같은 사건 카드를 받습니다. 친구와 결과를 비교해 보세요.</p>
      {pv && (
        <p className="mt-2 text-sm">
          <span className="font-mono text-xs text-ink-2">{date}</span> · <b>{pv.region}</b>의 <b>{PATH_NAME[pv.path]}</b> · {pv.age}세
        </p>
      )}
      <Link href="/play/daily" className="mt-3 block rounded-md border-2 border-[#1a1f26] bg-sign px-4 py-2.5 text-center font-extrabold text-[#1a1f26]">
        오늘의 공채 시작
      </Link>
    </section>
  );
}
