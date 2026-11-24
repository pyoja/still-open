"use client";

import { useEffect, useState } from "react";
import { share } from "@/lib/engine/data";
import { PATH_NAME, type Path } from "@/lib/engine/params";
import type { LifeResult } from "@/lib/engine/simulate";
import { formatWon } from "@/lib/game/format";
import { shopName } from "@/lib/game/play";
import { PixelScene } from "./PixelScene";
import { Cite, Doc, GhostButton, Segmented, SignButton, Stamp } from "./ui";

const PATH_INTRO: Record<Path, string> = {
  cafe: "한 잔씩 내리며 오래 서 있는 일",
  chicken: "밤마다 불이 켜지는 가게",
  online: "집에서 시작하는 작은 가게",
  ai: "혼자 만들어 세상에 내놓는 일",
  bunsik: "아침 재료 손질로 시작하는 가게",
  academy: "아이들 발소리로 채우는 교실",
};

/** 뽑기: 칸이 하나씩 열린다. 움직임 줄이기면 바로 보인다. */
export function Draw(p: {
  life: LifeResult;
  path: Path;
  waitYears: number;
  setWaitYears: (n: number) => void;
  sideJob: boolean;
  setSideJob: (v: boolean) => void;
  onNext: () => void;
  daily?: string;
}) {
  const s = p.life.start;
  const rows: { k: string; v: string; pct?: number; id?: string }[] = [
    { k: "나이", v: `${s.age}세` },
    { k: "모아 둔 돈", v: formatWon(s.savings) },
    { k: "창업 직전", v: s.status, pct: share("start.status.before_founding", s.status), id: "start.status.before_founding" },
    { k: "창업 계기", v: s.motive, pct: share("start.motive.dist", s.motive), id: "start.motive.dist" },
    { k: "가게 자리", v: s.region, pct: share("start.region.dist", s.region), id: "start.region.dist" },
  ];
  const STEP = 550;
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setReady(true), reduce ? 0 : (rows.length + 2) * STEP);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <p className="reveal text-center text-sm text-ink-2">{p.daily ? `오늘의 공채 · ${p.daily} — 오늘은 누구나 이 가게입니다` : "당신은 오늘, 이 가게의 사장님이 됩니다."}</p>
      <div className="reveal" style={{ animationDelay: "300ms" }}>
        <PixelScene path={p.path} state={{ night: p.path === "ai", crowd: 1, shutter: 0, lit: true }} className="rounded-md border border-rule" />
        <h2 className="mt-3 text-center font-sign text-4xl">{PATH_NAME[p.path]}</h2>
        <p className="text-center text-sm text-ink-2">{PATH_INTRO[p.path]}</p>
      </div>

      <dl className="divide-y divide-rule rounded-md border border-rule bg-sheet">
        {rows.map((r, i) => (
          <div key={r.k} className="reveal flex items-center justify-between gap-3 px-4 py-3" style={{ animationDelay: `${(i + 1) * STEP + 300}ms` }}>
            <dt className="text-sm text-ink-2">{r.k}</dt>
            <dd className="text-right">
              <span className="font-bold">{r.v}</span>
              {r.pct !== undefined && <span className="block font-mono text-[11px] text-ink-2">같은 처지 {r.pct}%</span>}
            </dd>
          </div>
        ))}
      </dl>
      <p className="reveal text-[11px] leading-snug text-ink-2" style={{ animationDelay: `${(rows.length + 1) * STEP + 300}ms` }}>
        창업 직전 처지·계기·지역은 실제 통계의 비율대로 뽑았습니다. <Cite id="start.status.before_founding" />
      </p>

      {ready ? (
        <div className="reveal flex flex-col gap-4">
          <Segmented
            label="언제 열까요?"
            value={p.waitYears}
            onChange={p.setWaitYears}
            options={[
              { value: 0, title: "지금 바로", hint: "당장 연다" },
              { value: 1, title: "1년 더 모으고", hint: "나이 +1, 돈 늘어남" },
            ]}
          />
          {s.status === "임금근로자" && (
            <Segmented
              label="회사는 어떻게 할까요?"
              value={p.sideJob}
              onChange={p.setSideJob}
              options={[
                { value: false, title: "퇴사하고 올인", hint: "가게에만 집중" },
                { value: true, title: "다니면서 시작", hint: "월급 유지, 체력이 닳음" },
              ]}
            />
          )}
          <SignButton onClick={p.onNext}>사업자 등록하러 가기</SignButton>
        </div>
      ) : (
        <GhostButton onClick={() => setReady(true)}>바로 보기</GhostButton>
      )}
    </div>
  );
}

export function License({ life, path, seed, onStamp }: { life: LifeResult; path: Path; seed: number; onStamp: () => void }) {
  const [stamped, setStamped] = useState(false);
  const debt = life.years[0]?.debt ?? 0;
  const rows: [string, string][] = [
    ["상호", shopName(seed, path)],
    ["대표자", `당신 (${life.openedAge}세)`],
    ["업종", PATH_NAME[path]],
    ["창업 자금", `${formatWon(life.startupCost)}  (내 돈 ${formatWon(life.startupCost - debt)} + 대출 ${formatWon(debt)})`],
  ];
  return (
    <div className="flex flex-col gap-5">
      <Doc title="사 업 자 등 록 증">
        <p className="mb-3 text-center font-mono text-xs text-ink-2">등록번호 ○○○-○○-○○○○○ (가상)</p>
        <dl className="divide-y divide-rule border-y border-rule text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[5.5rem_1fr] gap-2 py-2.5">
              <dt className="text-office">{k}</dt>
              <dd className={k === "상호" ? "font-sign text-xl" : "font-bold"}>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-3 flex h-20 items-center justify-end">{stamped && <Stamp>개업</Stamp>}</div>
        <p className="text-[11px] text-ink-2">상호와 등록번호는 지어낸 것이며 실제 가게와 관계가 없습니다.</p>
      </Doc>
      <SignButton
        disabled={stamped}
        onClick={() => {
          setStamped(true);
          setTimeout(onStamp, 1000);
        }}
      >
        {stamped ? "개업했습니다!" : "도장 찍고 개업하기"}
      </SignButton>
    </div>
  );
}
