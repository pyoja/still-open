"use client";
// 끝: 검은 화면 → 사망 기록 → 이 인생을 한눈에 (docs/LIFE-PLAN.md 7절)
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Cite, Doc, GhostButton, SignButton } from "@/components/ui";
import { lifeTitle } from "@/lib/life/ending";
import { livedLongerShare, type BirthFacts } from "@/lib/life/facts";
import { formatMan, STATUS_NAME, type LogLine } from "@/lib/life/narrate";
import type { Life } from "@/lib/life/simulate";

export function EndView({ life, log, name, facts, onAgain }: { life: Life; log: LogLine[]; name: string; facts: BirthFacts; onAgain: () => void }) {
  const router = useRouter();
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = reduce ? [0, 0, 0] : [1200, 2800, 4400];
    const t = d.map((ms, i) => setTimeout(() => setStage(i + 1), ms));
    return () => t.forEach(clearTimeout);
  }, []);

  const worked = life.rows.filter((r) => r.status === "job" || r.status === "selfemp").length;
  const lifetimeIncome = life.rows.reduce((s, r) => s + r.income * 12, 0);
  const last = life.rows[life.rows.length - 1];
  const longer = livedLongerShare(life.sex, life.deathAge);
  const homeYears = life.rows.filter((r) => r.owner).length;
  const best = log.filter((l) => l.tone !== "plain").slice(0, 3);
  const lt = lifeTitle(life);

  return (
    <div>
      <section className="grid min-h-[70vh] place-items-center bg-night px-6 text-center text-white" aria-live="polite">
        <div className="max-w-md">
          <p className={`font-sign text-5xl transition-opacity duration-700 ${stage >= 0 ? "opacity-100" : "opacity-0"}`}>{name}</p>
          <p className={`mt-4 text-xl transition-opacity duration-700 ${stage >= 1 ? "opacity-100" : "opacity-0"}`}>2026년생 · {life.deathAge}세에 세상을 떠났습니다.</p>
          <p className={`mt-2 text-white/70 transition-opacity duration-700 ${stage >= 2 ? "opacity-100" : "opacity-0"}`}>가장 가까운 사인: {life.cause}</p>
        </div>
      </section>

      {stage >= 3 && (
        <div className="mx-auto flex max-w-xl flex-col gap-4 px-5 py-8">
          <Doc title="이 인생의 제목">
            <p className="reveal text-center font-sign text-4xl">{lt.title}</p>
            <p className="mt-1 text-center text-sm text-ink-2">{lt.why}</p>
            {life.job && <p className="mt-3 text-center text-xs text-ink-2">첫 일터: {life.job.industry} · {life.job.size} · {life.job.type}</p>}
          </Doc>
          {life.shops.length > 0 && (
            <Doc title="내가 연 가게">
              <ul className="flex flex-col gap-1 text-sm">{life.shops.map((x) => <li key={x.age}><span className="mr-2 font-mono text-xs text-ink-2">{x.age}세</span>{x.name} — {x.years}년, {x.ending}</li>)}</ul>
            </Doc>
          )}
          <Doc title="사 망 기 록">
            <p className="reveal text-sm">같은 해 태어난 한국인 중 <b>{longer.toFixed(0)}%</b>가 {life.deathAge}세보다 더 오래 살았습니다. <Cite id={`life.lx.${life.sex}`} /></p>
            <p className="reveal mt-1 text-sm text-ink-2" style={{ animationDelay: "150ms" }}>{facts.region}에서 태어난 {life.sex === "male" ? "남성" : "여성"}의 기대수명은 {facts.lifeExpectancy.mine}세였습니다. <Cite id={facts.lifeExpectancy.id} /></p>
            <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
              <Fact k="일한 해" v={`${worked}년`} />
              <Fact k="평생 번 돈(세전)" v={formatMan(Math.round(lifetimeIncome))} />
              <Fact k="결혼" v={life.marriages.length ? `${life.marriages.length}번` : "하지 않음"} />
              <Fact k="자녀" v={`${life.births.length}명`} />
              <Fact k="내 집에서 산 해" v={`${homeYears}년`} />
              <Fact k="마지막 가구 자산" v={last ? formatMan(last.assets) : "—"} />
              <Fact k="마지막 상태" v={last ? STATUS_NAME[last.status] : "—"} />
              <Fact k="이혼" v={`${life.divorces.length}번`} />
              <Fact k="연 가게" v={life.shops.length ? `${life.shops.length}곳` : "없음"} />
              <Fact k="마지막 건강·마음" v={`${Math.round(life.finalState.health)} · ${Math.round(life.finalState.mind)}`} />
              <Fact k="마지막 역량·관계" v={`${Math.round(life.finalState.skill)} · ${Math.round(life.finalState.bond)}`} />
            </dl>
          </Doc>
          {best.length > 0 && (
            <Doc title="떠오른 장면들">
              <ul className="flex flex-col gap-1 text-sm">{best.map((l, i) => <li key={i}><span className="mr-2 font-mono text-xs text-ink-2">{l.age}세</span>{l.text}</li>)}</ul>
            </Doc>
          )}
          <p className="text-xs text-ink-2">이 게임은 실제 통계를 바탕으로 한 시뮬레이션이며 창업·투자 조언이 아닙니다. 숫자의 출처는 <a className="underline" href="/sources">출처 페이지</a>에 있습니다.</p>
          <SignButton onClick={onAgain}>다시 태어나기</SignButton>
          <GhostButton onClick={() => router.push("/")}>처음 화면으로</GhostButton>
        </div>
      )}
    </div>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return <div className="rounded bg-sheet-2 px-3 py-2"><dt className="text-[11px] text-ink-2">{k}</dt><dd className="font-bold">{v}</dd></div>;
}
