"use client";
// 시작 연출: 소개 → 출생 룰렛 → 출생 신고서 → 0세 아기 장면 (docs/LIFE-PLAN.md 2절)
import { useEffect, useState } from "react";
import { Cite, Doc, GhostButton, Segmented, SignButton } from "@/components/ui";
import { HOME_NAME, QUINTILE_NAME, regionLabels, topRegions, type BirthFacts } from "@/lib/life/facts";
import { HomeCanvas } from "./HomeCanvas";

export type Basis = "births" | "pop";

export function Intro({ basis, setBasis, onStart }: { basis: Basis; setBasis: (b: Basis) => void; onStart: () => void }) {
  const top = topRegions(basis, 10);
  const max = top[0].pct;
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5 px-5 py-10">
      <div className="text-center">
        <h1 className="font-sign text-5xl">태어나 보니 <span className="text-seal">한국</span></h1>
        <p className="mt-2 text-ink-2">한국에서 태어난 한 사람의 일생을 실제 통계로 굴립니다.</p>
      </div>
      <p className="rounded-md border border-rule bg-sheet px-4 py-3 text-sm text-ink-2">
        이것은 게임이며 창업·투자 조언이 아닙니다. 어디서 누구로 태어날지는 고를 수 없고, 지금 태어난 아기들의 통계대로 뽑힙니다.
      </p>
      <Segmented
        label="어느 기준으로 뽑을까요?"
        value={basis}
        onChange={setBasis}
        options={[
          { value: "births", title: "지금 태어나는 아기", hint: "시·군·구별 출생아 수" },
          { value: "pop", title: "지금 사는 사람", hint: "시·군·구별 주민 수" },
        ]}
      />
      <div>
        <p className="mb-2 text-sm font-bold">{basis === "births" ? "지금 태어나는 아기라면, 이 동네에서 가장 자주 태어납니다" : "지금 한국에 사는 사람이라면, 이 동네에 가장 많이 삽니다"}</p>
        <ul className="flex flex-col gap-1.5" aria-label="상위 10곳">
          {top.map((r) => (
            <li key={r.label} className="flex items-center gap-2 text-sm">
              <span className="w-24 shrink-0">{r.label}</span>
              <span className="h-3 grow overflow-hidden rounded-sm bg-rule"><span className="block h-full bg-office" style={{ width: `${(100 * r.pct) / max}%` }} /></span>
              <span className="w-12 text-right font-mono text-xs">{r.pct.toFixed(1)}%</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-ink-2">전국 252곳 중 상위 10곳. 나머지는 <Cite id={basis === "births" ? "region.births.sigungu" : "region.pop.sigungu"} /></p>
      </div>
      <SignButton onClick={onStart}>삶을 시작하기</SignButton>
    </div>
  );
}

/** 출생지를 정하는 중… 이름이 빠르게 바뀌다 멈추고, 성별과 형편이 한 칸씩 열린다 */
export function Roulette({ facts, basis, onNext }: { facts: BirthFacts; basis: Basis; onNext: () => void }) {
  const labels = regionLabels(basis);
  const [shown, setShown] = useState(labels[0]);
  const [stage, setStage] = useState(0); // 0 도는 중, 1 동네, 2 성별, 3 형편
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = reduce ? [0, 0, 0] : [2200, 3000, 3800];
    let i = 0;
    const spin = reduce ? undefined : setInterval(() => { i = (i + 37) % labels.length; setShown(labels[i]); }, 70);
    const t = [
      setTimeout(() => { clearInterval(spin); setShown(facts.region); setStage(1); }, d[0]),
      setTimeout(() => setStage(2), d[1]),
      setTimeout(() => setStage(3), d[2]),
    ];
    return () => { clearInterval(spin); t.forEach(clearTimeout); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-5 px-5 text-center">
      <p className="text-sm text-ink-2">{stage === 0 ? "출생지를 정하는 중…" : "당신이 태어난 곳"}</p>
      <p className={`font-sign text-5xl ${stage === 0 ? "text-ink-2" : ""}`} aria-live="polite">{shown}</p>
      <p className="h-5 text-sm text-ink-2">{stage >= 1 && `${basis === "births" ? "지금 태어나는 아기" : "지금 사는 사람"} 중 ${facts.probability.toFixed(2)}%`}</p>
      <div className="grid w-full grid-cols-2 gap-3">
        <div className={`rounded-md border border-rule bg-sheet p-3 ${stage >= 2 ? "reveal" : "invisible"}`}><p className="text-xs text-ink-2">성별</p><p className="text-lg font-bold">{facts.sex === "male" ? "남자아이" : "여자아이"}</p></div>
        <div className={`rounded-md border border-rule bg-sheet p-3 ${stage >= 3 ? "reveal" : "invisible"}`}><p className="text-xs text-ink-2">가정 형편</p><p className="text-lg font-bold">{"●".repeat(facts.quintile)}{"○".repeat(5 - facts.quintile)}</p><p className="text-xs text-ink-2">{QUINTILE_NAME[facts.quintile - 1]}</p></div>
      </div>
      <div className="w-full"><SignButton onClick={onNext} disabled={stage < 3}>출생 신고서 보기</SignButton></div>
    </div>
  );
}

const diff = (mine: number, nat: number, unit: string, digits = 1) => {
  const d = mine - nat;
  return Math.abs(d) < 10 ** -digits ? "전국 평균과 같음" : `전국 평균보다 ${Math.abs(d).toFixed(digits)}${unit} ${d > 0 ? "높음" : "낮음"}`;
};

export function Certificate({ facts, name, serial, onNext }: { facts: BirthFacts; name: string; serial: string; onNext: () => void }) {
  const f = facts;
  const rows: { k: string; v: string; sub: string; id: string }[] = [
    { k: "기대수명", v: `${f.lifeExpectancy.mine}세`, sub: `${diff(f.lifeExpectancy.mine, f.lifeExpectancy.national, "세")} (전국 ${f.lifeExpectancy.national}세)`, id: f.lifeExpectancy.id },
    { k: "어머니의 출산 나이", v: `평균 ${f.motherAge.mine.toFixed(1)}세`, sub: `${diff(f.motherAge.mine, f.motherAge.national, "세")} (전국 ${f.motherAge.national}세)`, id: f.motherAge.id },
    { k: "가구 소득(연)", v: `${f.householdIncome.mine.toLocaleString("ko-KR")}만 원`, sub: `전국 평균 ${f.householdIncome.national.toLocaleString("ko-KR")}만 원의 ${Math.round((100 * f.householdIncome.mine) / f.householdIncome.national)}%`, id: f.householdIncome.id },
    { k: "첫 돌 전에 숨질 확률", v: `1000명 중 ${f.infantDeath.mine.toFixed(1)}명`, sub: "생명표 기준 0세 사망확률", id: f.infantDeath.id },
  ];
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 px-5 py-8">
      <Doc title="출 생 신 고 서">
        <p className="mb-1 text-right font-mono text-xs text-ink-2">No. {serial}</p>
        <p className="reveal text-center font-sign text-5xl" style={{ animationDelay: "100ms" }}>{name}</p>
        <p className="reveal mt-1 text-center text-sm text-ink-2" style={{ animationDelay: "250ms" }}>2026년생 · {f.region} · {f.sex === "male" ? "남" : "여"} · 가상의 이름입니다</p>
        <dl className="mt-4 divide-y divide-rule border-y border-rule text-sm">
          <div className="reveal flex justify-between py-2" style={{ animationDelay: "400ms" }}><dt className="text-ink-2">가정 형편</dt><dd className="text-right font-bold">{"●".repeat(f.quintile)}{"○".repeat(5 - f.quintile)} <span className="text-xs font-normal text-ink-2">{QUINTILE_NAME[f.quintile - 1]}</span></dd></div>
          <div className="reveal flex justify-between py-2" style={{ animationDelay: "550ms" }}><dt className="text-ink-2">사는 집</dt><dd className="font-bold">{HOME_NAME[f.home]}</dd></div>
          {rows.map((r, i) => (
            <div key={r.k} className="reveal py-2" style={{ animationDelay: `${700 + i * 150}ms` }}>
              <div className="flex justify-between"><dt className="text-ink-2">{r.k}</dt><dd className="font-bold">{r.v}</dd></div>
              <p className="text-xs text-ink-2">{r.sub} · <Cite id={r.id} /></p>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-ink-2">가정 형편은 5단계 중 무작위로 정해지며 통계가 아닙니다. 동네와 성별에 따른 값만 통계입니다.</p>
      </Doc>
      <SignButton onClick={onNext}>집으로 가기</SignButton>
    </div>
  );
}

export function BabyScene({ facts, seed, name, onNext }: { facts: BirthFacts; seed: number; name: string; onNext: () => void }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 px-5 py-8">
      <HomeCanvas kind={facts.home} seed={seed} label={`${HOME_NAME[facts.home]}에서 포대기에 싸인 아기 ${name}와 부모`} />
      <p className="text-center text-sm leading-relaxed text-ink-2">
        아직 아기입니다. 다섯 살 무렵부터 한 해씩 기록이 쌓이고, 중요한 갈림길이 오면 멈춰서 물어봅니다.
        배속을 올려 어린 시절을 빠르게 넘겨도 좋습니다.
      </p>
      <SignButton onClick={onNext}>자라나기</SignButton>
      <GhostButton onClick={() => window.location.reload()}>처음으로</GhostButton>
    </div>
  );
}
