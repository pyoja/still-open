"use client";
// 출생 신고서: 칸이 한 칸씩 열린다(누르거나 Enter/Space면 한꺼번에, 움직임 줄이기면 바로 전부)
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Doc, SignButton } from "@/components/ui";
import { sameDay } from "@/lib/life/cohort";
import { BIRTH_YEAR, HOME_NAME, QUINTILE_NAME, type BirthFacts } from "@/lib/life/facts";
import { KoreaMap } from "../KoreaMap";
import { Note, Src } from "./Src";

const PARENT_WORK = { dual: "부모님 맞벌이", single: "한 분이 일하고 한 분이 돌봄", shop: "부모님이 작은 가게를 함", shift: "교대·야간 근무가 잦음", farm: "농사를 지음" } as const;
const STEPS = 13;

const fmt = (v: number, digits: number) => v.toLocaleString("ko-KR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
const dots = (q: number) => `${"●".repeat(q)}${"○".repeat(5 - q)}`;

/** 신고서의 한 칸. 열리기 전에는 이름표와 "…"만 보인다 */
function Slot({ open, k, v, children }: { open: boolean; k: string; v?: string; children?: ReactNode }) {
  return (
    <div className="py-3">
      <p className="text-xs font-bold text-ink-2">{k}</p>
      {open ? (
        <div className="reveal">
          {v && <p className="mt-0.5 break-words text-xl font-black leading-snug text-ink">{v}</p>}
          {children}
        </div>
      ) : (
        <p className="mt-0.5 text-xl leading-snug text-ink-2/40">…</p>
      )}
    </div>
  );
}

export function Certificate({ facts, name, serial, onNext }: { facts: BirthFacts; name: string; serial: string; onNext: () => void }) {
  const f = facts;
  const peers = useMemo(() => sameDay(f.seed, { basis: f.basis }), [f.seed, f.basis]);
  const [step, setStep] = useState(0);
  const done = step >= STEPS;

  useEffect(() => {
    if (done) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setStep(reduce ? STEPS : step + 1), reduce ? 0 : step === 0 ? 400 : 600);
    return () => clearTimeout(t);
  }, [step, done]);

  useEffect(() => {
    if (done) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setStep(STEPS); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [done]);

  const o = (i: number) => step > i;
  const sexName = f.sex === "male" ? "남자" : "여자";
  const siblings = f.older.map((s) => `${s.age}세 ${s.term}`).join(", ");
  const share = f.sidoShare;
  const shareLines = f.basis === "births"
    ? [`지금 태어나는 아기 중 ${share.pct.toFixed(1)}%가 ${f.sido}에서 태어납니다.`, `1년에 약 ${share.count.toLocaleString("ko-KR")}명, ${share.oneIn}명 중 1명꼴입니다.`]
    : [`지금 한국에 사는 사람 중 ${share.pct.toFixed(1)}%가 ${f.sido}에 삽니다.`, `약 ${share.count.toLocaleString("ko-KR")}명, ${share.oneIn}명 중 1명꼴입니다.`];
  const income = f.compare.find((c) => c.k === "가구 소득(연)")!;
  const apt = f.compare.find((c) => c.k === "아파트 1㎡ 가격")!;
  const lifeDiff = Math.round((f.lifeExpectancy.mine - f.lifeExpectancy.national) * 10) / 10;
  const motherDiff = Math.round((f.parents.motherAge - f.motherAge.mine) * 10) / 10;
  const areaNote = f.area === "농어촌" ? "군 지역" : f.area === "대도시" ? "서울·광역시" : "시 지역";
  const early = [
    { v: `${f.early.postpartumCenter.toFixed(1)}%`, t: `${f.area === "농어촌" ? "읍·면" : "동"} 지역 산모가 산후조리원을 씁니다.`, id: f.early.postpartumId },
    { v: `${f.early.daycare0to2.toFixed(1)}%`, t: "만 0~2세 아이가 어린이집을 다닙니다.", id: "early.daycare.rate.by_group" },
    { v: `${f.early.momCaregiver}%`, t: "어린이집 밖에서는 어머니가 주로 돌봅니다.", id: "early.care.main_caregiver.dist" },
    { v: `${f.early.dualIncome}%`, t: "막내가 6세 이하인 부부 가구가 맞벌이입니다.", id: "early.parents.dual_income.by_youngest_age" },
  ];

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 px-5 py-8" onClick={() => !done && setStep(STEPS)}>
      <Doc title="출 생 신 고 서">
        <p className="text-right font-mono text-xs text-ink-2">No. {serial}</p>
        <div className="divide-y divide-rule">
          <div className="pb-3 text-center">
            {o(0) ? (
              <div className="reveal">
                <p className="font-sign text-4xl">{name}</p>
                <p className="mt-1 text-sm text-ink-2">{BIRTH_YEAR}년 {f.month}월생</p>
              </div>
            ) : (
              <p className="font-sign text-4xl text-ink-2/40">…</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-x-4 divide-x divide-rule">
            <Slot open={o(1)} k="출생지" v={`${f.sido} ${f.sigungu}`} />
            <Slot open={o(2)} k="성별" v={sexName} />
          </div>

          <div className="grid grid-cols-2 gap-x-4 divide-x divide-rule">
            <Slot open={o(3)} k="가정 형편" v={`${dots(f.quintile)}`} />
            <Slot open={o(4)} k="부모 나이" v={`어머니 ${f.parents.motherAge}세`} />
          </div>

          <Slot open={o(5)} k="출생 정보(비교)" v={`기대수명 ${fmt(f.lifeExpectancy.mine, 1)}세`}>
             <p className="mt-1 text-sm text-ink-2">전국 {sexName} 평균보다 {Math.abs(lifeDiff)}년 {lifeDiff > 0 ? "깁니다" : "짧습니다"}.</p>
          </Slot>

          {/* 필요하면 슬롯을 더 간결하게 정리 */}
        </div>
        <p className="mt-3 text-xs text-ink-2">게임이며 창업·투자 조언이 아닙니다.</p>
      </Doc>

      <div className="sticky bottom-4 z-20">
        <SignButton onClick={onNext} className="w-full" disabled={!done}>삶 시작하기</SignButton>
      </div>
    </div>
  );
}
