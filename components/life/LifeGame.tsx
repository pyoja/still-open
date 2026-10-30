"use client";

import { useCallback, useState } from "react";
import { notifyChange } from "@/components/landing/hooks";
import { saveLife, toFinishedLife } from "@/lib/records/life-store";
import { birthFacts, type BirthFacts } from "@/lib/life/facts";
import { randomName } from "@/lib/life/names";
import { parseShareQuery, startSeed } from "@/lib/life/share";
import type { Life } from "@/lib/life/simulate";
import type { LogLine } from "@/lib/life/narrate";
import { BabyScene, Certificate, Intro, Roulette, type Basis } from "./BirthStages";
import { EndView } from "./EndView";
import { PlayView } from "./PlayView";

type Phase = "intro" | "roulette" | "certificate" | "baby" | "play" | "end";
interface Run { seed: number; basis: Basis; facts: BirthFacts; name: string; serial: string }

function makeRun(seed: number, basis: Basis): Run {
  const facts = birthFacts(seed, basis);
  return { seed, basis, facts, name: randomName(seed, facts.sex), serial: `KOR-2026-${String(seed % 1_000_000).padStart(6, "0")}` };
}

/** 공유 링크(?seed=…&b=…)로 들어오면 소개 화면 없이 그 출생부터 시작한다 */
function fromShareLink(): Run | null {
  if (typeof window === "undefined") return null;
  const p = parseShareQuery(window.location.search);
  return p ? makeRun(startSeed(p), p.basis) : null;
}

export function LifeGame() {
  const [linked] = useState(fromShareLink);
  const [phase, setPhase] = useState<Phase>(linked ? "roulette" : "intro");
  const [basis, setBasis] = useState<Basis>(linked?.basis ?? "births");
  const [run, setRun] = useState<Run | null>(linked);
  const [end, setEnd] = useState<{ life: Life; log: LogLine[] } | null>(null);

  const begin = (r: Run) => {
    setRun(r);
    setEnd(null);
    setPhase("roulette");
  };
  const start = () => begin(makeRun(Math.floor(Math.random() * 2_000_000_000) + 1, basis));
  /** 같은 날 태어난 사람 중 한 명(1번)의 인생으로 다시 시작 */
  const startSameDay = () => {
    if (!run) return;
    begin(makeRun(startSeed({ seed: run.seed, basis: run.basis, friend: 1 }), run.basis));
  };
  const onEnd = useCallback(
    (life: Life, log: LogLine[]) => {
      // 끝낸 인생을 이 브라우저에 한 번만 남긴다(같은 출생은 중복 저장되지 않는다)
      const stars = log.filter((l) => l.tone !== "plain").slice(0, 6);
      saveLife(toFinishedLife(life, { basis: run?.basis, stars }));
      notifyChange();
      setEnd({ life, log });
      setPhase("end");
    },
    [run?.basis],
  );

  if (phase === "intro" || !run) return <Intro basis={basis} setBasis={setBasis} onStart={start} />;
  if (phase === "roulette") return <Roulette facts={run.facts} basis={run.basis} onNext={() => setPhase("certificate")} />;
  if (phase === "certificate") return <Certificate facts={run.facts} name={run.name} serial={run.serial} onNext={() => setPhase("baby")} />;
  if (phase === "baby") return <BabyScene facts={run.facts} seed={run.seed} name={run.name} onNext={() => setPhase("play")} />;
  if (phase === "play") return <PlayView seed={run.seed} basis={run.basis} name={run.name} facts={run.facts} onEnd={onEnd} />;
  return end ? <EndView life={end.life} log={end.log} name={run.name} facts={run.facts} onAgain={start} seed={run.seed} basis={run.basis} onSameDay={startSameDay} /> : null;
}
