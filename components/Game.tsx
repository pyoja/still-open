"use client";

import { useEffect, useMemo, useState } from "react";
import { CARDS_BY_ID } from "@/lib/cards/cards";
import { cite, share } from "@/lib/engine/data";
import { PATHS, PATH_NAME, TARGET_3Y, type Path } from "@/lib/engine/params";
import { simulateCohort, type LifeResult } from "@/lib/engine/simulate";
import { sceneStateFromYear } from "@/lib/art/state";
import { ENDING_STATE } from "@/lib/art/scenes";
import { formatWon } from "@/lib/game/format";
import { bestWhatIf, runLife, shopName, type Choices, type PlayOptions } from "@/lib/game/play";
import { PixelScene } from "./PixelScene";

type Screen = "intro" | "draw" | "license" | "play" | "ending" | "result";

const PATH_INTRO: Record<Path, string> = {
  cafe: "한 잔씩 내리며 오래 서 있는 일",
  chicken: "밤마다 불이 켜지는 가게",
  online: "집에서 시작하는 작은 가게",
  ai: "혼자 만들어 세상에 내놓는 일",
};
const EVENT_TEXT: Record<string, string> = {
  recession: "경기가 얼어붙은 해였습니다.",
  health: "건강에 큰 일이 있었습니다.",
  quit_side_job: "몸이 버티지 못해 회사를 그만뒀습니다.",
};

const btn = "w-full rounded-md bg-office px-4 py-3 text-base font-bold text-white active:opacity-80 disabled:opacity-40";
const btnGhost = "w-full rounded-md border-2 border-ink/30 px-4 py-3 text-base font-bold active:opacity-80";
const sheet = "rounded-lg border border-ink/15 bg-sheet p-4 shadow-sm";

function Cite({ id }: { id: string }) {
  const c = cite(id);
  return (
    <span className="text-xs text-ink-2">
      {c.source} · {c.year}
      {c.grade === "C" || c.grade === "D" ? " · 기사 인용" : ""}
    </span>
  );
}

export function Game() {
  const [screen, setScreen] = useState<Screen>("intro");
  const [path, setPath] = useState<Path>("cafe");
  const [seed, setSeed] = useState(1);
  const [waitYears, setWaitYears] = useState(0);
  const [sideJob, setSideJob] = useState(false);
  const [soft, setSoft] = useState(false); // 빚·폐업 장면 줄이기
  const [choices, setChoices] = useState<Choices>({});
  const [year, setYear] = useState(1);
  const [phase, setPhase] = useState<"card" | "result">("card");

  const opts: PlayOptions = useMemo(() => ({ waitYears, sideJob }), [waitYears, sideJob]);
  const life = useMemo(() => runLife(seed, path, opts, choices), [seed, path, opts, choices]);
  const log = life.years[year - 1];

  const begin = (p: Path) => {
    setPath(p);
    setSeed(1 + Math.floor(Math.random() * 2 ** 30));
    setWaitYears(0);
    setSideJob(false);
    setChoices({});
    setYear(1);
    setScreen("draw");
  };
  const enterYear = (y: number, l: LifeResult) => {
    setYear(y);
    setPhase(l.years[y - 1]?.card ? "card" : "result");
  };
  const reset = () => {
    setScreen("intro");
  };

  return (
    <main className="mx-auto flex w-full max-w-[420px] flex-1 flex-col gap-4 px-4 py-6">
      {screen === "intro" && <Intro onPick={begin} soft={soft} setSoft={setSoft} />}
      {screen === "draw" && (
        <Draw
          life={life}
          path={path}
          waitYears={waitYears}
          setWaitYears={setWaitYears}
          sideJob={sideJob}
          setSideJob={setSideJob}
          onNext={() => setScreen("license")}
          onBack={reset}
        />
      )}
      {screen === "license" && (
        <License
          life={life}
          path={path}
          seed={seed}
          onStamp={() => {
            enterYear(1, life);
            setScreen("play");
          }}
        />
      )}
      {screen === "play" && log && (
        <Play
          life={life}
          path={path}
          year={year}
          phase={phase}
          onChoose={(i) => {
            setChoices((c) => ({ ...c, [year]: i }));
            setPhase("result");
          }}
          onNext={() => {
            const last = life.closedYear === year || year >= life.years.length;
            if (last) setScreen("ending");
            else enterYear(year + 1, life);
          }}
        />
      )}
      {screen === "ending" && <Ending life={life} path={path} soft={soft} onNext={() => setScreen("result")} />}
      {screen === "result" && <Result life={life} path={path} seed={seed} opts={opts} soft={soft} onAgain={reset} />}
      <p className="mt-auto pt-4 text-center text-xs text-ink-2">게임이며 창업·투자 조언이 아닙니다.</p>
    </main>
  );
}

function Intro({ onPick, soft, setSoft }: { onPick: (p: Path) => void; soft: boolean; setSoft: (v: boolean) => void }) {
  return (
    <>
      <header className="pt-6 text-center">
        <h1 className="font-sign text-5xl">아직 영업 중</h1>
        <p className="mt-2 text-ink-2">실제 통계로 굴리는 가게 하나의 일생</p>
      </header>
      <p className="text-center text-sm leading-relaxed">
        평범한 사람이 사장님이 되어, 가게 문을 닫거나 버티는 날까지를 10분 안에 살아 봅니다. 나오는 숫자는 모두 공개된 통계에서 가져왔고, 출처와 연도를 함께 보여 드립니다.
      </p>
      <h2 className="text-center text-sm font-bold text-ink-2">어떤 가게를 열어 볼까요?</h2>
      <ul className="flex flex-col gap-2">
        {PATHS.map((p) => (
          <li key={p}>
            <button type="button" onClick={() => onPick(p)} className={`${sheet} w-full text-left active:opacity-80`}>
              <span className="block text-lg font-bold">{PATH_NAME[p]}</span>
              <span className="block text-sm text-ink-2">{PATH_INTRO[p]}</span>
            </button>
          </li>
        ))}
      </ul>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={soft} onChange={(e) => setSoft(e.target.checked)} className="mt-1" />
        <span>빚·폐업 장면 줄이기 <span className="text-ink-2">(금액과 자세한 묘사를 덜어 냅니다)</span></span>
      </label>
    </>
  );
}

function Draw(p: {
  life: LifeResult;
  path: Path;
  waitYears: number;
  setWaitYears: (n: number) => void;
  sideJob: boolean;
  setSideJob: (v: boolean) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const s = p.life.start;
  const rows: [string, string][] = [
    ["나이", `${s.age}세`],
    ["모아 둔 돈", formatWon(s.savings)],
    ["창업 직전", s.status],
    ["창업 계기", s.motive],
    ["가게 자리", s.region],
  ];
  return (
    <>
      <h2 className="text-xl font-bold">당신은 {PATH_NAME[p.path]}를 열려는 사람입니다</h2>
      <dl className={`${sheet} grid grid-cols-[6rem_1fr] gap-y-2 text-sm`}>
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-ink-2">{k}</dt>
            <dd className="font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-ink-2">
        창업 직전 처지·계기·지역은 실제 통계의 비율대로 뽑았습니다. <Cite id="start.status.before_founding" />
      </p>
      <fieldset className="flex flex-col gap-2 text-sm">
        <legend className="mb-1 font-bold">언제 열까요?</legend>
        <label className="flex gap-2">
          <input type="radio" name="wait" checked={p.waitYears === 0} onChange={() => p.setWaitYears(0)} /> 지금 바로 연다
        </label>
        <label className="flex gap-2">
          <input type="radio" name="wait" checked={p.waitYears === 1} onChange={() => p.setWaitYears(1)} /> 1년 더 모아서 연다 (나이 +1, 모은 돈 늘어남)
        </label>
      </fieldset>
      {p.life.start.status === "임금근로자" && (
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={p.sideJob} onChange={(e) => p.setSideJob(e.target.checked)} className="mt-1" />
          <span>회사를 다니며 시작한다 <span className="text-ink-2">(월급은 유지되지만 체력이 닳습니다)</span></span>
        </label>
      )}
      <button type="button" className={btn} onClick={p.onNext}>사업자 등록하러 가기</button>
      <button type="button" className={btnGhost} onClick={p.onBack}>길을 다시 고른다</button>
    </>
  );
}

function License({ life, path, seed, onStamp }: { life: LifeResult; path: Path; seed: number; onStamp: () => void }) {
  const [stamped, setStamped] = useState(false);
  return (
    <>
      <section className="rounded-lg border-2 border-office bg-sheet p-5" aria-label="사업자등록증">
        <p className="text-center text-xs tracking-widest text-office">사 업 자 등 록 증</p>
        <dl className="mt-4 grid grid-cols-[5rem_1fr] gap-y-2 text-sm">
          <dt className="text-ink-2">상호</dt>
          <dd className="font-bold">{shopName(seed, path)}</dd>
          <dt className="text-ink-2">대표자</dt>
          <dd>당신 ({life.openedAge}세)</dd>
          <dt className="text-ink-2">업종</dt>
          <dd>{PATH_NAME[path]}</dd>
          <dt className="text-ink-2">창업 자금</dt>
          <dd>{formatWon(life.startupCost)} <span className="text-xs text-ink-2">(내 돈 + 대출)</span></dd>
        </dl>
        <div className="relative mt-5 h-16">
          {stamped && (
            <span className="absolute right-2 top-0 grid h-16 w-16 -rotate-12 place-items-center rounded-full border-4 border-seal text-sm font-black text-seal">개업</span>
          )}
        </div>
        <p className="mt-2 text-xs text-ink-2">상호는 지어낸 이름이며 실제 가게와 관계가 없습니다.</p>
      </section>
      <button
        type="button"
        className={btn}
        disabled={stamped}
        onClick={() => {
          setStamped(true);
          setTimeout(onStamp, 700);
        }}
      >
        {stamped ? "개업했습니다" : "도장 찍고 문을 연다"}
      </button>
    </>
  );
}

function Play({ life, path, year, phase, onChoose, onNext }: { life: LifeResult; path: Path; year: number; phase: "card" | "result"; onChoose: (i: number) => void; onNext: () => void }) {
  const log = life.years[year - 1];
  const card = log.card ? CARDS_BY_ID[log.card.id] : null;
  const closedNow = life.closedYear === year;
  const scene = sceneStateFromYear(path, log, false);
  const prevAfterCard = phase === "result";
  return (
    <>
      <header className="flex items-baseline justify-between">
        <h2 className="text-lg font-bold">{year}년차 <span className="text-sm font-normal text-ink-2">· {log.age}세</span></h2>
        <span className="text-sm text-ink-2">통장 {phase === "result" ? formatWon(log.cash - log.debt) : "…"}</span>
      </header>
      <PixelScene path={path} state={phase === "result" ? scene : { ...scene, shutter: 0 }} className="rounded-md border border-ink/20" />
      <div aria-live="polite" className="flex flex-col gap-3">
        {phase === "card" && card && (
          <section className={`${sheet} flex flex-col gap-3`}>
            <p className="rounded bg-office/10 px-3 py-2 text-sm font-bold text-office">
              📊 {card.stat}
              <br />
              <span className="text-xs font-normal">
                {card.ids.map((id, i) => (
                  <span key={id}>{i > 0 && " / "}<Cite id={id} /></span>
                ))}
              </span>
            </p>
            <h3 className="text-lg font-bold">{card.title}</h3>
            <p className="text-sm leading-relaxed">{card.situation}</p>
            {card.note && <p className="text-xs text-ink-2">{card.note}</p>}
            <ol className="flex flex-col gap-2">
              {card.choices.map((c, i) => (
                <li key={c.label}>
                  <button type="button" onClick={() => onChoose(i)} className="w-full rounded-md border-2 border-office/40 p-3 text-left active:bg-office/10">
                    <span className="block font-bold">{i + 1}. {c.label}</span>
                    <span className="mt-1 flex flex-wrap gap-1 text-xs text-ink-2">
                      {c.chips.map((chip) => (
                        <span key={chip} className="rounded-full bg-ink/10 px-2 py-0.5">{chip}</span>
                      ))}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </section>
        )}
        {prevAfterCard && (
          <section className={`${sheet} flex flex-col gap-2 text-sm`}>
            {card && log.card && <p className="text-ink-2">「{card.choices[log.card.choice].label}」를 골랐습니다.</p>}
            {!card && <p className="text-ink-2">이번 해는 큰 사건 없이 지나갔습니다.</p>}
            {log.events.map((e) => EVENT_TEXT[e] && <p key={e}>{EVENT_TEXT[e]}</p>)}
            <dl className="grid grid-cols-[6rem_1fr] gap-y-1">
              <dt className="text-ink-2">올해 매출</dt><dd>{formatWon(log.revenue)}</dd>
              <dt className="text-ink-2">남은 이익</dt><dd>{formatWon(log.profit)}</dd>
              <dt className="text-ink-2">통장</dt><dd>{formatWon(log.cash)}</dd>
              <dt className="text-ink-2">남은 빚</dt><dd>{formatWon(log.debt)}</dd>
            </dl>
            <button type="button" className={btn} onClick={onNext}>
              {closedNow ? "가게 문을 닫는다" : year >= life.years.length ? "마지막 장면으로" : "다음 해로"}
            </button>
          </section>
        )}
      </div>
    </>
  );
}

function Ending({ life, path, soft, onNext }: { life: LifeResult; path: Path; soft: boolean; onNext: () => void }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 2500);
    return () => clearTimeout(t);
  }, []);
  const closed = life.closedYear !== null;
  const target = TARGET_3Y[path];
  const line = !closed
    ? "스무 해가 지났습니다. 간판은 아직 켜져 있습니다."
    : life.cause === "personal"
      ? `${life.closedYear}년째, 건강 때문에 가게를 멈췄습니다.`
      : `${life.closedYear}년째, 가게의 불이 꺼졌습니다.`;
  return (
    <section className="-mx-4 -my-6 flex flex-1 flex-col gap-5 bg-night px-6 py-10 text-white" aria-live="polite">
      <PixelScene path={path} state={closed ? ENDING_STATE : { night: true, crowd: 1, shutter: 0, lit: true }} className="rounded-md" />
      <p className="motion-safe:animate-pulse text-center font-sign text-3xl leading-snug">{line}</p>
      <p className="text-center text-sm text-white/70">
        같은 길에서 3년을 넘긴 가게는 {target.value}%였습니다.
        <br />
        <Cite2 id={target.id} />
      </p>
      {closed && !soft && life.aftermath && <p className="text-center text-xs text-white/60">고생하셨습니다. 문을 닫은 뒤에도 삶은 이어집니다.</p>}
      <button type="button" disabled={!ready} onClick={onNext} className="mt-auto w-full rounded-md bg-sign px-4 py-3 font-bold text-night disabled:opacity-30">
        {ready ? "결과 보기" : "잠시만요…"}
      </button>
    </section>
  );
}

function Cite2({ id }: { id: string }) {
  const c = cite(id);
  return <span className="text-xs text-white/50">{c.source} · {c.year}</span>;
}

function Result({ life, path, seed, opts, soft, onAgain }: { life: LifeResult; path: Path; seed: number; opts: PlayOptions; soft: boolean; onAgain: () => void }) {
  const closed = life.closedYear !== null;
  const years = closed ? life.closedYear! : life.years.length;
  const what = useMemo(() => bestWhatIf(seed, path, opts, life), [seed, path, opts, life]);
  const peers = useMemo(() => simulateCohort(seed, path, opts).peers, [seed, path, opts]);
  const target = TARGET_3Y[path];
  const passed3 = closed ? life.closedYear! > 3 : true;
  const whatCard = what ? CARDS_BY_ID[what.cardId] : null;
  return (
    <>
      <header className="text-center">
        <p className="text-sm text-ink-2">{shopName(seed, path)} · {PATH_NAME[path]}</p>
        <h2 className="mt-1 font-sign text-3xl">{life.ending}</h2>
        <p className="mt-1 text-sm">{life.openedAge}세에 열어 {years}년 동안 영업했습니다.</p>
      </header>

      <section className={`${sheet} text-sm`}>
        <h3 className="mb-2 font-bold">숫자로 보면</h3>
        <dl className="grid grid-cols-[8rem_1fr] gap-y-1">
          <dt className="text-ink-2">처음 들어간 돈</dt><dd>{formatWon(life.startupCost)}</dd>
          <dt className="text-ink-2">마지막 통장</dt>
          <dd>{soft && life.netWorthAtEnd < 0 ? "마이너스" : formatWon(life.netWorthAtEnd)}</dd>
        </dl>
        <p className="mt-3 border-t border-ink/10 pt-3">
          3년을 넘긴 가게는 이 길에서 <b>{target.value}%</b>입니다. 당신의 가게는 {passed3 ? "넘겼습니다." : "넘기지 못했습니다."}
          <br />
          <Cite id={target.id} />
        </p>
      </section>

      {whatCard && what && (
        <section className={`${sheet} text-sm`}>
          <h3 className="mb-1 font-bold">이 선택이 없었다면</h3>
          <p>
            {what.year}년차 「{whatCard.title}」에서 「{whatCard.choices[what.picked].label}」 대신 「{whatCard.choices[what.instead].label}」를 골랐다면, 마지막 통장이{" "}
            <b>{what.diff >= 0 ? "+" : "−"}{formatWon(Math.abs(what.diff))}</b> 달랐을 것입니다.
          </p>
          <p className="mt-1 text-xs text-ink-2">같은 운에서 선택 하나만 바꿔 다시 굴린 결과입니다. 운이 달라지면 이 숫자도 달라집니다.</p>
        </section>
      )}

      <section className={`${sheet} text-sm`}>
        <h3 className="mb-2 font-bold">같은 날 창업한 4명</h3>
        <ul className="flex flex-col gap-1">
          {peers.map((r, i) => (
            <li key={i} className="flex justify-between gap-2">
              <span>{PATH_NAME[r.path]}</span>
              <span className="text-ink-2">{r.closedYear === null ? "20년을 채움" : `${r.closedYear}년째 마무리`} · {r.ending}</span>
            </li>
          ))}
        </ul>
      </section>

      {closed && (
        <section className={`${sheet} text-sm`}>
          <h3 className="mb-1 font-bold">문을 닫은 뒤에는</h3>
          {life.aftermath && !life.aftermath.startsWith("그 밖") && (
            <p>
              폐업한 사람 가운데 「{life.aftermath}」를 택한 사람이 {share("survival.closure.aftermath", life.aftermath)}%입니다. <Cite id="survival.closure.aftermath" />
            </p>
          )}
          <p className="mt-2">도움 받을 수 있는 제도로 <b>희망리턴패키지</b>, <b>새출발기금</b>, <b>노란우산</b>이 있습니다. 조건과 금액은 해마다 바뀌니 공식 누리집에서 확인하세요.</p>
        </section>
      )}

      <button type="button" className={btn} onClick={onAgain}>다시 해 보기</button>
    </>
  );
}
