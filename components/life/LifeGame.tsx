"use client";

import { useCallback, useState } from "react";
import { notifyChange } from "@/components/landing/hooks";
import { saveLife, toFinishedLife } from "@/lib/records/life-store";
import { birthFacts, type BirthFacts } from "@/lib/life/facts";
import { randomName } from "@/lib/life/names";
import { parseShareQuery, startSeed } from "@/lib/life/share";
import type { Life } from "@/lib/life/simulate";
import type { LogLine } from "@/lib/life/narrate";
import { Certificate, type Basis } from "./BirthStages";
import { EndView } from "./EndView";
import { PlayView } from "./PlayView";

type Phase = "certificate" | "play" | "end";
interface Run { seed: number; basis: Basis; facts: BirthFacts; name: string; serial: string }

function makeRun(seed: number, basis: Basis): Run {
  const facts = birthFacts(seed, basis);
  return { seed, basis, facts, name: randomName(seed, facts.sex), serial: `KOR-2026-${String(seed % 1_000_000).padStart(6, "0")}` };
}

const newSeed = () => Math.floor(Math.random() * 2_000_000_000) + 1;

/** 랜딩에서 들어오면 곧바로 새 출생 신고서를 연다. 공유 링크(?seed=…&b=…)면 그 출생이다 */
function firstRun(): Run | null {
  if (typeof window === "undefined") return null;
  const p = parseShareQuery(window.location.search);
  return p ? makeRun(startSeed(p), p.basis) : makeRun(newSeed(), "births");
}

export function LifeGame() {
  const [first] = useState(firstRun);
  const [phase, setPhase] = useState<Phase>("certificate");
  const [run, setRun] = useState<Run | null>(first);
  const [end, setEnd] = useState<{ life: Life; log: LogLine[] } | null>(null);

  const begin = (r: Run) => {
    setRun(r);
    setEnd(null);
    setPhase("certificate");
  };
  const start = () => begin(makeRun(newSeed(), "births"));
  const restart = () => begin(makeRun(newSeed(), "births"));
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

  if (!run) return null;
  if (phase === "certificate") return <Certificate key={run.seed} facts={run.facts} name={run.name} serial={run.serial} onNext={() => setPhase("play")} onReroll={restart} />;
  if (phase === "play") return <PlayView seed={run.seed} basis={run.basis} name={run.name} facts={run.facts} onEnd={onEnd} />;
  return end ? <EndView life={end.life} log={end.log} name={run.name} facts={run.facts} onAgain={start} seed={run.seed} basis={run.basis} onSameDay={startSameDay} /> : null;
}
