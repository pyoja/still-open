"use client";

import { useCallback, useState } from "react";
import { notifyChange } from "@/components/landing/hooks";
import { saveLife, toFinishedLife } from "@/lib/records/life-store";
import { birthFacts, type BirthFacts } from "@/lib/life/facts";
import { randomName } from "@/lib/life/names";
import { parseShareQuery, startSeed } from "@/lib/life/share";
import type { Life } from "@/lib/life/simulate";
import type { Replay } from "@/lib/life/replay";
import { postPlay } from "@/components/voices/api";
import type { Custom } from "@/lib/life/custom";
import type { LogLine } from "@/lib/life/narrate";
import { Certificate, type Basis } from "./BirthStages";
import { EndView } from "./EndView";
import { PlayView } from "./PlayView";

type Phase = "certificate" | "play" | "end";
interface Run { seed: number; basis: Basis; facts: BirthFacts; name: string; serial: string }

/** custom이 있으면 커스텀 판(빈 객체여도 커스텀 판: 이름만 정했다가 링크로 열린 경우) */
function makeRun(seed: number, basis: Basis, custom?: Custom): Run {
  const facts = birthFacts(seed, basis, custom);
  return { seed, basis, facts, name: custom?.name ?? randomName(seed, facts.sex), serial: `KOR-2026-${String(seed % 1_000_000).padStart(6, "0")}` };
}

const newSeed = () => Math.floor(Math.random() * 2_000_000_000) + 1;

/** 랜딩에서 들어오면 곧바로 새 출생 신고서를 연다. 공유 링크(?seed=…&b=…)면 그 출생이다(커스텀 판 링크면 정한 값까지, 이름은 빼고) */
function firstRun(custom?: Custom): Run | null {
  if (typeof window === "undefined") return null;
  if (custom) return makeRun(newSeed(), "births", custom);
  const p = parseShareQuery(window.location.search);
  return p ? makeRun(startSeed(p), p.basis, p.friend ? undefined : p.custom) : makeRun(newSeed(), "births");
}

/** custom: 커스텀 모드 화면(/life/custom)에서 정한 값. 이름은 이 화면 상태에만 있고 주소에 싣지 않는다 */
export function LifeGame({ custom }: { custom?: Custom } = {}) {
  const [first] = useState(() => firstRun(custom));
  const [phase, setPhase] = useState<Phase>("certificate");
  const [run, setRun] = useState<Run | null>(first);
  const [end, setEnd] = useState<{ life: Life; log: LogLine[]; replay?: Replay } | null>(null);

  const begin = (r: Run) => {
    setRun(r);
    setEnd(null);
    setPhase("certificate");
  };
  const start = () => begin(makeRun(newSeed(), "births"));
  /** 같은 날 태어난 사람 중 한 명(1번)의 인생으로 다시 시작 */
  const startSameDay = () => {
    if (!run) return;
    begin(makeRun(startSeed({ seed: run.seed, basis: run.basis, friend: 1 }), run.basis));
  };
  const onEnd = useCallback(
    (life: Life, log: LogLine[], replay?: Replay) => {
      // 끝낸 인생을 이 브라우저에 한 번만 남긴다(같은 출생은 중복 저장되지 않는다)
      const stars = log.filter((l) => l.tone !== "plain").slice(0, 6);
      saveLife(toFinishedLife(life, { basis: run?.basis, stars, name: run?.name }));
      notifyChange();
      // 끝난 인생의 나이, 결말, 지역만 서버에 센다(커스텀 판은 빼고, 서버가 답 기록으로 다시 굴려 확인한다)
      if (run && replay && !run.facts.custom) postPlay({ seed: run.seed, basis: run.basis, replay });
      setEnd({ life, log, replay: run?.facts.custom ? undefined : replay });
      setPhase("end");
    },
    [run],
  );

  if (!run) return null;
  if (phase === "certificate") return <Certificate key={run.seed} facts={run.facts} name={run.name} serial={run.serial} onNext={() => setPhase("play")} />;
  if (phase === "play") return <PlayView seed={run.seed} basis={run.basis} name={run.name} facts={run.facts} onEnd={onEnd} />;
  return end ? <EndView life={end.life} log={end.log} name={run.name} facts={run.facts} onAgain={start} seed={run.seed} basis={run.basis} onSameDay={startSameDay} replay={end.replay} /> : null;
}
