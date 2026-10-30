"use client";

import { useMemo, useState } from "react";
import type { Path } from "@/lib/engine/params";
import type { LifeResult } from "@/lib/engine/simulate";
import { pickPath, runLife, type Choices, type PlayOptions } from "@/lib/game/play";
import { Ending, Result } from "./EndScreens";
import { Play } from "./PlayScreen";
import { Draw, Intro, License } from "./StartScreens";

type Screen = "intro" | "draw" | "license" | "play" | "ending" | "result";

export function Game() {
  const [screen, setScreen] = useState<Screen>("intro");
  const [seed, setSeed] = useState(1);
  const [waitYears, setWaitYears] = useState(0);
  const [sideJob, setSideJob] = useState(false);
  const [choices, setChoices] = useState<Choices>({});
  const [year, setYear] = useState(1);
  const [phase, setPhase] = useState<"card" | "result">("card");

  const path: Path = useMemo(() => pickPath(seed), [seed]);
  const opts: PlayOptions = useMemo(() => ({ waitYears, sideJob }), [waitYears, sideJob]);
  const life = useMemo(() => runLife(seed, path, opts, choices), [seed, path, opts, choices]);

  const start = () => {
    setSeed(1 + Math.floor(Math.random() * 2 ** 30)); // 길도 이 씨앗으로 뽑힌다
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

  return (
    <main className="mx-auto flex w-full max-w-[460px] flex-1 flex-col gap-4 px-4 py-6">
      {screen === "intro" && <Intro onStart={start} />}
      {screen === "draw" && <Draw life={life} path={path} waitYears={waitYears} setWaitYears={setWaitYears} sideJob={sideJob} setSideJob={setSideJob} onNext={() => setScreen("license")} />}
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
      {screen === "result" && <Result life={life} path={path} seed={seed} opts={opts} onAgain={() => setScreen("intro")} />}
      <p className="mt-auto pt-4 text-center text-xs text-ink-2">게임이며 창업·투자 조언이 아닙니다.</p>
    </main>
  );
}
