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
                <p className="font-sign text-5xl">{name}</p>
                <p className="mt-1 text-sm text-ink-2">{BIRTH_YEAR}년 {f.month}월생</p>
              </div>
            ) : (
              <p className="font-sign text-5xl text-ink-2/40">…</p>
            )}
          </div>

          <Slot open={o(1)} k="출생지" v={`${f.sido} ${f.sigungu}`}>
            <Note lines={[`${f.area} · ${areaNote}`, `${f.basis === "births" ? "지금 태어나는 아기" : "지금 사는 사람"} 중 ${f.probability.toFixed(2)}%`]} ids={[share.id]} />
          </Slot>

          <Slot open={o(2)} k="성별" v={f.sex === "male" ? "남자아이" : "여자아이"} />

          <Slot open={o(3)} k="가정 형편" v={`${dots(f.quintile)}  ${QUINTILE_NAME[f.quintile - 1]}`}>
            <Note
              lines={[`나라 안 가구를 5등분했을 때 ${f.quintile}번째 칸입니다.`, `${f.sido} 가구 소득은 연 ${fmt(income.mine, 0)}만 원, 전국은 ${fmt(income.national, 0)}만 원입니다.`]}
              ids={[income.id]}
            />
          </Slot>

          <Slot open={o(4)} k="부모 나이" v={`어머니 ${f.parents.motherAge}세 · 아버지 ${f.parents.fatherAge}세`}>
            <Note
              lines={[
                `${f.sido} 어머니의 평균 출산 나이는 ${fmt(f.motherAge.mine, 1)}세입니다.`,
                motherDiff === 0 ? "어머니는 평균과 같은 나이입니다." : `어머니는 평균보다 ${fmt(Math.abs(motherDiff), 1)}세 ${motherDiff > 0 ? "많습니다" : "적습니다"}.`,
              ]}
              ids={[f.motherAge.id]}
            />
          </Slot>

          <Slot open={o(5)} k="부모님 집·일" v={`${HOME_NAME[f.home]} · ${PARENT_WORK[f.family.parent]}`}>
            <Note
              lines={[
                f.family.grand ? "가까이 사는 조부모가 돌봐 주실 수 있습니다." : "조부모의 도움을 받기 어렵습니다.",
                `${f.sido} 아파트 1㎡ 가격은 ${fmt(apt.mine, 0)}만 원, 전국은 ${fmt(apt.national, 0)}만 원입니다.`,
              ]}
              ids={[apt.id]}
            />
          </Slot>

          <Slot open={o(6)} k="형제자매" v={f.older.length === 0 ? "위로 없음 (첫째)" : `위로 ${f.older.length}명`}>
            <Note lines={f.older.length ? [siblings] : ["첫째로 태어났습니다."]} ids={["birth.order.dist"]} />
          </Slot>

          <Slot open={o(7)} k="기대수명" v={`${fmt(f.lifeExpectancy.mine, 1)}세`}>
            <Note
              lines={[`전국 ${sexName}의 기대수명은 ${fmt(f.lifeExpectancy.national, 1)}세입니다.`, lifeDiff === 0 ? "전국 평균과 같습니다." : `전국보다 ${fmt(Math.abs(lifeDiff), 1)}년 ${lifeDiff > 0 ? "깁니다" : "짧습니다"}.`]}
              ids={[f.lifeExpectancy.id]}
            />
          </Slot>

          <Slot open={o(8)} k="5세가 되기 전 사망 확률" v={`1000명 중 ${fmt(f.under5.pct * 10, 1)}명`}>
            <Note lines={[`첫 돌 전 사망 확률은 1000명 중 ${fmt(f.infantDeath.mine, 1)}명입니다.`]} ids={[f.under5.id]} />
          </Slot>

          <Slot open={o(9)} k="당신이 태어난 곳">
            <KoreaMap sido={f.sido} label={`한국 지도에서 ${f.sido} 위치. ${f.region}에서 태어났습니다.`} />
            <Note lines={shareLines} ids={[share.id]} />
          </Slot>

          <Slot open={o(10)} k="전국 평균과 나란히">
            <table className="mt-1 w-full table-fixed text-sm">
              <thead><tr className="border-b border-rule text-xs text-ink-2"><th className="w-1/2 py-1 text-left font-normal">항목</th><th className="text-right font-normal">{f.sido}</th><th className="text-right font-normal">전국</th></tr></thead>
              <tbody>
                {f.compare.map((c) => (
                  <tr key={c.k} className="border-b border-rule align-top">
                    <td className="break-words py-1.5 pr-2">{c.k}<Src id={c.id} /></td>
                    <td className="break-words py-1.5 text-right text-base font-black">{fmt(c.mine, c.digits)}{c.unit}</td>
                    <td className="break-words py-1.5 text-right text-ink-2">{fmt(c.national, c.digits)}{c.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Slot>

          <Slot open={o(11)} k="자라는 환경">
            <ul className="mt-1 flex flex-col gap-2.5">
              {early.map((e) => (
                <li key={e.id} className="grid grid-cols-[4.5rem_1fr] items-baseline gap-x-2">
                  <span className="text-lg font-black text-ink">{e.v}</span>
                  <span className="min-w-0 border-l-2 border-rule bg-sheet-2 py-0.5 pl-2.5 pr-2">
                    <span className="block text-xs leading-relaxed text-ink-2">{e.t}</span>
                    <Src id={e.id} />
                  </span>
                </li>
              ))}
            </ul>
          </Slot>

          <Slot open={o(12)} k="같은 날 태어난 아기들">
            <ul className="mt-1 grid grid-cols-2 gap-2 text-xs">
              {peers.map((q) => (
                <li key={q.name} className="min-w-0 break-words rounded-md border border-rule bg-sheet-2 px-2 py-1.5">
                  <span className="block text-sm font-bold">{q.name}</span>
                  {q.life.region} · {q.life.sex === "male" ? "남" : "여"}<br />
                  형편 {dots(q.life.quintile)}
                </li>
              ))}
            </ul>
          </Slot>
        </div>
        <p className="mt-3 text-xs text-ink-2">게임이며 창업·투자 조언이 아닙니다.</p>
      </Doc>
      <SignButton onClick={onNext} disabled={!done}>삶 시작하기</SignButton>
    </div>
  );
}
