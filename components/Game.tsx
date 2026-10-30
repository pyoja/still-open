"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { dailySeed, dateKST } from "@/lib/game/daily";
import { pickPath, runLife, type Choices, type PlayOptions } from "@/lib/game/play";
import { addRun, clearGame, loadGame, makeRecord, saveGame } from "@/lib/records/store";
import type { Path } from "@/lib/engine/params";
import type { LifeResult } from "@/lib/engine/simulate";
import { Ending, Result } from "./EndScreens";
import { notifyChange } from "./landing/hooks";
import { Play } from "./PlayScreen";
import { Draw, License } from "./StartScreens";

type Screen = "draw" | "license" | "play" | "ending" | "result";
export type GameMode = "new" | "daily" | "resume";

function initial(mode: GameMode) {
  if (mode === "resume") {
    const g = loadGame(localStorage);
    if (g) return { ...g, screen: "play" as Screen };
  }
  const daily = mode === "daily" ? dateKST(Date.now()) : undefined;
  return {
    seed: daily ? dailySeed(daily) : 1 + Math.floor(Math.random() * 2 ** 30), // 길도 이 씨앗으로 뽑힌다
    waitYears: 0,
    sideJob: false,
    choices: {} as Choices,
    year: 1,
    phase: "card" as const,
    daily,
    screen: "draw" as Screen,
  };
}

/** 랜딩에서 들어와 한 판을 한다. 브라우저에서만 그려지므로(저장된 판을 읽는다) 서버 렌더와 어긋날 일이 없다. */
export function Game({ mode }: { mode: GameMode }) {
  const router = useRouter();
  const [init] = useState(() => initial(mode));
  const { seed, daily } = init;
  const [screen, setScreen] = useState<Screen>(init.screen);
  const [waitYears, setWaitYears] = useState(init.waitYears);
  const [sideJob, setSideJob] = useState(init.sideJob);
  const [choices, setChoices] = useState<Choices>(init.choices);
  const [year, setYear] = useState(init.year);
  const [phase, setPhase] = useState<"card" | "result">(init.phase);

  const path: Path = useMemo(() => pickPath(seed), [seed]);
  const opts: PlayOptions = useMemo(() => ({ waitYears, sideJob }), [waitYears, sideJob]);
  const life = useMemo(() => runLife(seed, path, opts, choices), [seed, path, opts, choices]);

  // 하던 판 저장(이어서 하기)
  useEffect(() => {
    if (screen !== "play") return;
    saveGame(localStorage, { seed, waitYears, sideJob, choices, year, phase, ...(daily ? { daily } : {}) });
    notifyChange();
  }, [screen, seed, waitYears, sideJob, choices, year, phase, daily]);

  // 결말에 닿으면 기록에 남기고 하던 판을 지운다
  const recorded = useRef(false);
  useEffect(() => {
    if (screen !== "ending" || recorded.current) return;
    recorded.current = true;
    addRun(localStorage, makeRecord(life, seed, new Date().toISOString(), daily));
    clearGame(localStorage);
    notifyChange();
  }, [screen, life, seed, daily]);

  const enterYear = (y: number, l: LifeResult) => {
    setYear(y);
    setPhase(l.years[y - 1]?.card ? "card" : "result");
  };

  return (
    <main className={`mx-auto flex w-full flex-1 flex-col gap-4 px-4 py-6 ${screen === "play" ? "max-w-[460px] lg:max-w-[1100px]" : "max-w-[460px]"}`}>
      {screen === "draw" && <Draw life={life} path={path} waitYears={waitYears} setWaitYears={setWaitYears} sideJob={sideJob} setSideJob={setSideJob} onNext={() => setScreen("license")} daily={daily} />}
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
      {screen === "play" && life.years[year - 1] && (
        <Play
          life={life}
          path={path}
          seed={seed}
          opts={opts}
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
      {screen === "ending" && <Ending life={life} path={path} onNext={() => setScreen("result")} />}
      {screen === "result" && <Result life={life} path={path} seed={seed} opts={opts} onAgain={() => router.push("/")} />}
      <p className="mt-auto pt-4 text-center text-xs text-ink-2">게임이며 창업·투자 조언이 아닙니다.</p>
    </main>
  );
}
