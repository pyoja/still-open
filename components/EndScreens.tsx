"use client";

import { useEffect, useMemo, useState } from "react";
import { CARDS_BY_ID } from "@/lib/cards/cards";
import { dist } from "@/lib/engine/data";
import { PATH_NAME, TARGET_3Y, type Path } from "@/lib/engine/params";
import { simulateCohort, type LifeResult } from "@/lib/engine/simulate";
import { ENDING_STATE, type SceneState } from "@/lib/art/scenes";
import { formatWon } from "@/lib/game/format";
import { bestWhatIf, shopName, type PlayOptions } from "@/lib/game/play";
import { PixelScene } from "./PixelScene";
import { YearMap } from "./PlayScreen";
import { Cite, Delta, Doc, Panel, SignButton, Stamp } from "./ui";

/** 간판이 꺼지는 장면: 셔터가 내려오고 불이 하나씩 꺼진다. 움직임 줄이기면 마지막 장면만 보인다. */
function useSignOff(closed: boolean, base: SceneState): SceneState {
  const frames = useMemo<SceneState[]>(
    () => (closed ? [{ ...base, shutter: 0, lit: true }, { ...base, shutter: 1, lit: true }, { ...base, shutter: 2, lit: true }, ENDING_STATE] : [{ ...base }]),
    [closed, base],
  );
  const [i, setI] = useState(0);
  useEffect(() => {
    if (i >= frames.length - 1) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setI(reduce ? frames.length - 1 : i + 1), reduce ? 0 : 1000);
    return () => clearTimeout(t);
  }, [i, frames]);
  return frames[Math.min(i, frames.length - 1)];
}

export function Ending({ life, path, onNext }: { life: LifeResult; path: Path; onNext: () => void }) {
  const closed = life.closedYear !== null;
  const [ready, setReady] = useState(false);
  const base = useMemo<SceneState>(() => ({ night: true, crowd: 1, shutter: 0, lit: true }), []);
  const scene = useSignOff(closed, base);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), closed ? 4200 : 2000);
    return () => clearTimeout(t);
  }, [closed]);
  const target = TARGET_3Y[path];
  const line = !closed
    ? "스무 해가 지났습니다. 간판은 아직 켜져 있습니다."
    : life.cause === "personal"
      ? `${life.closedYear}년째, 건강 때문에 가게를 멈췄습니다.`
      : `${life.closedYear}년째, 가게의 불이 꺼졌습니다.`;
  return (
    <section className="-mx-4 -my-6 flex min-h-screen flex-1 flex-col gap-6 bg-night px-6 py-10 text-white" aria-live="polite">
      <PixelScene path={path} state={scene} className="rounded-md" />
      <p className="text-center font-sign text-3xl leading-snug text-neon">{line}</p>
      <p className="text-center text-sm leading-relaxed text-white/70">
        같은 길에서 3년을 넘긴 가게는 <b className="font-mono text-white">{target.value}%</b>였습니다.
        <br />
        <Cite id={target.id} dark />
      </p>
      <div className="mt-auto">{ready ? <SignButton onClick={onNext}>결과 보기</SignButton> : <p className="text-center text-sm text-white/40">…</p>}</div>
    </section>
  );
}

/** 통장 추이: 현금 − 빚을 해마다 이어 그린다. 0 아래는 빨강. */
function NetChart({ life }: { life: LifeResult }) {
  const pts = life.years.map((y) => y.cash - y.debt);
  const lo = Math.min(0, ...pts);
  const hi = Math.max(0, ...pts);
  const span = hi - lo || 1;
  const W = 300;
  const H = 110;
  const x = (i: number) => (pts.length === 1 ? W / 2 : 8 + (i * (W - 16)) / (pts.length - 1));
  const y = (v: number) => 8 + ((hi - v) * (H - 16)) / span;
  const line = pts.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`영업 ${pts.length}년 동안 통장(현금−빚)의 변화. 처음 ${formatWon(pts[0])}, 마지막 ${formatWon(last)}`}>
      <line x1="0" x2={W} y1={y(0)} y2={y(0)} stroke="var(--rule)" strokeDasharray="4 3" />
      <path d={line} fill="none" stroke={last < 0 ? "var(--seal)" : "var(--open)"} strokeWidth="2.5" strokeLinejoin="round" />
      {pts.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="2.5" fill={v < 0 ? "var(--seal)" : "var(--open)"} />)}
    </svg>
  );
}

export function Result({ life, path, seed, opts, onAgain }: { life: LifeResult; path: Path; seed: number; opts: PlayOptions; onAgain: () => void }) {
  const closed = life.closedYear !== null;
  const years = closed ? life.closedYear! : life.years.length;
  const what = useMemo(() => bestWhatIf(seed, path, opts, life), [seed, path, opts, life]);
  const peers = useMemo(() => simulateCohort(seed, path, opts).peers, [seed, path, opts]);
  const target = TARGET_3Y[path];
  const passed3 = !closed || life.closedYear! > 3;
  const whatCard = what ? CARDS_BY_ID[what.cardId] : null;
  const after = useMemo(() => dist("survival.closure.aftermath").filter((d) => !d.label.startsWith("그 밖")), []);
  const afterTotal = after.reduce((s, d) => s + d.value, 0);
  const net = life.netWorthAtEnd;

  return (
    <div className="flex flex-col gap-4">
      <Doc title="영 업 기 록 증 명 서">
        <p className="text-center text-xs text-ink-2">{shopName(seed, path)} · {PATH_NAME[path]} · {life.openedAge}세에 개업</p>
        <h2 className="mt-1 text-center font-sign text-4xl leading-tight">{life.ending}</h2>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-md bg-sheet-2 px-1 py-2.5">
            <p className="text-[11px] text-ink-2">영업 기간</p>
            <p className="font-mono text-lg font-bold tabular-nums">{years}년</p>
          </div>
          <div className="rounded-md bg-sheet-2 px-1 py-2.5">
            <p className="text-[11px] text-ink-2">처음 들어간 돈</p>
            <p className="font-mono text-sm font-bold tabular-nums">{formatWon(life.startupCost)}</p>
          </div>
          <div className="rounded-md bg-sheet-2 px-1 py-2.5">
            <p className="text-[11px] text-ink-2">마지막에 남은 돈</p>
            <p className={`font-mono text-sm font-bold tabular-nums ${net < 0 ? "text-seal" : "text-open"}`}>{formatWon(net)}</p>
          </div>
        </div>
        <p className="mt-2 text-[11px] text-ink-2">남은 돈 = 현금 − 빚 (폐업이면 가게 정리 때 일부 회수한 돈 포함)</p>
        <div className="mt-2 flex justify-end">{closed ? <Stamp>폐업</Stamp> : <Stamp tone="open">영업 중</Stamp>}</div>
      </Doc>

      <Panel title="통장은 이렇게 움직였어요">
        <NetChart life={life} />
        <p className="mb-1 mt-3 text-xs text-ink-2">영업 지도 (한 칸이 한 해)</p>
        <YearMap life={life} path={path} upTo={20} />
      </Panel>

      <Panel title="통계와 나란히">
        <div className="grid grid-cols-[6.5rem_1fr_3rem] items-center gap-2 text-sm">
          <span>이 길의 3년 생존율</span>
          <span className="h-3 overflow-hidden rounded-full bg-rule"><span className="block h-full bg-open" style={{ width: `${target.value}%` }} /></span>
          <span className="text-right font-mono text-xs font-bold">{target.value}%</span>
        </div>
        <p className="mt-3 text-sm">
          당신의 가게는 <b>{years}년</b> 영업했고, 3년을 <b className={passed3 ? "text-open" : "text-seal"}>{passed3 ? "넘겼습니다" : "넘기지 못했습니다"}</b>.
        </p>
        <p className="mt-1"><Cite id={target.id} /></p>
      </Panel>

      {whatCard && what && (
        <Panel title="이 선택이 없었다면">
          <p className="text-xs text-ink-2">{what.year}년차 · {whatCard.title}</p>
          <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-md border-2 border-rule p-2.5">
              <p className="text-[11px] text-ink-2">내가 고른 것</p>
              <p className="font-bold leading-snug">{whatCard.choices[what.picked].label}</p>
            </div>
            <div className="rounded-md border-2 border-dashed border-office p-2.5">
              <p className="text-[11px] text-office">다른 선택</p>
              <p className="font-bold leading-snug">{whatCard.choices[what.instead].label}</p>
            </div>
          </div>
          <p className="mt-3 flex items-center justify-between text-sm">
            <span>마지막에 남은 돈이</span>
            <span className="text-base"><Delta value={what.diff} /></span>
          </p>
          <p className="mt-1 text-[11px] leading-snug text-ink-2">같은 운에서 선택 하나만 바꿔 다시 굴린 결과입니다. 운이 달라지면 이 숫자도 달라집니다.</p>
        </Panel>
      )}

      <Panel title="같은 날 창업한 4명">
        <ul className="grid grid-cols-2 gap-3">
          {peers.map((r, i) => (
            <li key={i}>
              <PixelScene path={r.path} state={r.closedYear === null ? { night: r.path === "ai", crowd: 1, shutter: 0, lit: true } : ENDING_STATE} className="rounded border border-rule" />
              <p className="mt-1 text-sm font-bold">{PATH_NAME[r.path]}</p>
              <p className="text-xs text-ink-2">{r.closedYear === null ? "20년을 채움" : `${r.closedYear}년째 마무리`}</p>
              <p className="text-xs text-ink-2">{r.ending}</p>
            </li>
          ))}
        </ul>
      </Panel>

      {closed && (
        <Panel title="문을 닫은 뒤에는">
          <p className="mb-2 text-sm">폐업한 사람들은 이렇게 다음을 시작했습니다.</p>
          <div className="flex h-5 overflow-hidden rounded-full" role="img" aria-label={after.map((d) => `${d.label} ${d.value}%`).join(", ")}>
            {after.map((d, i) => (
              <span key={d.label} style={{ width: `${(d.value / afterTotal) * 100}%` }} className={i === 0 ? "bg-office" : i === 1 ? "bg-warn" : "bg-open"} />
            ))}
          </div>
          <ul className="mt-2 flex flex-col gap-1 text-sm">
            {after.map((d, i) => (
              <li key={d.label} className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className={`inline-block h-2.5 w-2.5 rounded-sm ${i === 0 ? "bg-office" : i === 1 ? "bg-warn" : "bg-open"}`} />
                  {d.label}
                </span>
                <span className="font-mono text-xs font-bold">{d.value}%</span>
              </li>
            ))}
          </ul>
          <p className="mt-1"><Cite id="survival.closure.aftermath" /></p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
            {[["희망리턴패키지", "폐업·재기 지원"], ["새출발기금", "빚 조정"], ["노란우산", "폐업 공제"]].map(([t, d]) => (
              <div key={t} className="rounded-md bg-sheet-2 px-1 py-2">
                <p className="font-bold">{t}</p>
                <p className="text-ink-2">{d}</p>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-ink-2">조건과 금액은 해마다 바뀌니 공식 누리집에서 확인하세요.</p>
        </Panel>
      )}

      <SignButton onClick={onAgain}>다시 해 보기</SignButton>
    </div>
  );
}
