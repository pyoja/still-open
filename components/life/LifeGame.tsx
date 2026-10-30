"use client";

import { useCallback, useState } from "react";
import { birthFacts, type BirthFacts } from "@/lib/life/facts";
import { randomName } from "@/lib/life/names";
import type { Life } from "@/lib/life/simulate";
import type { LogLine } from "@/lib/life/narrate";
import { BabyScene, Certificate, Intro, Roulette, type Basis } from "./BirthStages";
import { EndView } from "./EndView";
import { PlayView } from "./PlayView";

type Phase = "intro" | "roulette" | "certificate" | "baby" | "play" | "end";
interface Run { seed: number; basis: Basis; facts: BirthFacts; name: string; serial: string }

export function LifeGame() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [basis, setBasis] = useState<Basis>("births");
  const [run, setRun] = useState<Run | null>(null);
  const [end, setEnd] = useState<{ life: Life; log: LogLine[] } | null>(null);

  const start = () => {
    const seed = Math.floor(Math.random() * 2_000_000_000) + 1;
    const facts = birthFacts(seed, basis);
    setRun({ seed, basis, facts, name: randomName(seed, facts.sex), serial: `KOR-2026-${String(seed % 1_000_000).padStart(6, "0")}` });
    setEnd(null);
    setPhase("roulette");
  };
  const onEnd = useCallback((life: Life, log: LogLine[]) => { setEnd({ life, log }); setPhase("end"); }, []);

  if (phase === "intro" || !run) return <Intro basis={basis} setBasis={setBasis} onStart={start} />;
  if (phase === "roulette") return <Roulette facts={run.facts} basis={run.basis} onNext={() => setPhase("certificate")} />;
  if (phase === "certificate") return <Certificate facts={run.facts} name={run.name} serial={run.serial} onNext={() => setPhase("baby")} />;
  if (phase === "baby") return <BabyScene facts={run.facts} seed={run.seed} name={run.name} onNext={() => setPhase("play")} />;
  if (phase === "play") return <PlayView seed={run.seed} basis={run.basis} name={run.name} facts={run.facts} onEnd={onEnd} />;
  return end ? <EndView life={end.life} log={end.log} name={run.name} facts={run.facts} onAgain={start} /> : null;
}
