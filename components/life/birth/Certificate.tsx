"use client";
// 출생 신고서: 8칸이 처음부터 제자리에 있고, 글자만 한 칸씩 켜진다(칸 크기가 변하지 않는다).
// 누르거나 Enter/Space면 한꺼번에, 움직임 줄이기면 바로 전부.
import { useEffect, useMemo, useState } from "react";
import { CustomNote } from "../CustomNote";
import { cite, dist } from "@/lib/engine/data";
import { Chevron, Doc, SignButton } from "@/components/ui";
import { sameDay } from "@/lib/life/cohort";
import { BIRTH_YEAR, HOME_NAME, QUINTILE_NAME, type BirthFacts } from "@/lib/life/facts";
import { KoreaMap } from "../KoreaMap";

const PARENT_WORK = { dual: "맞벌이", single: "한 분이 돌봄", shop: "작은 가게", shift: "교대·야간 근무", farm: "농사" } as const;
const ORDER_NAME = ["첫째", "둘째", "셋째", "넷째"];
const CELLS = 8;
const STEPS = CELLS + 1; // 8칸 + 아래 묶음(통계 띠·같은 날 태어난 사람들)

const SIGUNGU = dist("region.births.sigungu").map((d) => d.label.split(" ").slice(1).join(" "));
/** 결정되기 전에 돌아가는 글자(값 후보). 같은 틱이면 같은 글자라 서버·브라우저 첫 화면이 같다 */
const hash = (n: number) => { let x = Math.imul(n + 1, 2654435761); x ^= x >>> 15; return (x >>> 0) % 997; };
const ROLL = {
  place: (t: number) => `${["서울", "부산", "경기", "광주", "전북", "강원", "충남", "제주"][hash(t) % 8]} ${SIGUNGU[hash(t + 7) % SIGUNGU.length]}`,
  sex: (t: number) => (hash(t) % 2 ? "남자" : "여자"),
  dots: (t: number) => dots(1 + (hash(t) % 5)),
  parents: (t: number) => `어머니 ${26 + (hash(t) % 12)}세 · 아버지 ${28 + (hash(t + 3) % 14)}세`,
  work: (t: number) => Object.values(PARENT_WORK)[hash(t) % 5],
  order: (t: number) => ORDER_NAME[hash(t) % 4],
  home: (t: number) => Object.values(HOME_NAME)[hash(t) % 4],
  life: (t: number) => `${(78 + (hash(t) % 100) / 10).toFixed(1)}세`,
};
const dots = (q: number) => `${"●".repeat(q)}${"○".repeat(5 - q)}`;

/** 한 칸: 크기는 처음부터 고정, 열리기 전에는 글자만 투명 */
function Cell({ open, k, tag, v, cap, roll, tick }: { open: boolean; k: string; tag?: string; v: string; cap: string; roll: (t: number) => string; tick: number }) {
  return (
    <div className="flex min-h-[5.6rem] min-w-0 flex-col gap-0.5 border-b border-r border-rule p-3 even:border-r-0 [&:nth-last-child(-n+2)]:border-b-0">
      <p className="text-xs font-bold text-office">
        {k}
        {tag && <span className="ml-1 rounded-full border border-rule px-1.5 text-[10px] font-medium text-ink-2">{tag}</span>}
      </p>
      <div className="flex flex-col gap-0.5">
        <p className={`break-keep break-words text-lg font-black leading-snug ${open ? "text-ink" : "text-ink-2/50"}`} aria-live="off">{open ? v : roll(tick)}</p>
        <p className={`break-keep break-words text-xs leading-snug text-ink-2 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}>{cap}</p>
      </div>
    </div>
  );
}

export function Certificate({ facts, name, serial, onNext }: { facts: BirthFacts; name: string; serial: string; onNext: () => void }) {
  const f = facts;
  const peers = useMemo(() => sameDay(f.seed, { basis: f.basis }), [f.seed, f.basis]);
  const [step, setStep] = useState(0);
  const [tick, setTick] = useState(0);
  const done = step >= STEPS;

  // 아직 정해지지 않은 칸의 글자가 슬롯머신처럼 돈다
  useEffect(() => {
    if (done) return;
    const id = setInterval(() => setTick((t) => t + 1), 90);
    return () => clearInterval(id);
  }, [done]);

  useEffect(() => {
    if (done) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setStep(reduce ? STEPS : step + 1), reduce ? 0 : step === 0 ? 1200 : 750);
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
  const apt = f.compare.find((c) => c.k === "아파트 1㎡ 가격")!;
  const terms = f.older.map((s) => `${s.age}세 ${s.term} ${s.name}`);
  const orderName = ORDER_NAME[Math.min(f.order, 4) - 1];
  const share = f.sidoShare;
  const shareLine = f.basis === "births"
    ? `지금 태어나는 아기 중 ${share.pct.toFixed(1)}%가 ${f.sido}에서 태어납니다.`
    : `지금 한국에 사는 사람 중 ${share.pct.toFixed(1)}%가 ${f.sido}에 삽니다.`;
  const storyHead = `${BIRTH_YEAR}년 ${f.month}월, ${f.sido} ${f.sigungu}에서 ${sexName}아이로 태어났습니다.`;
  const story = `${f.older.length ? ` 위로 ${terms.join(", ")}${(() => { const c = terms[terms.length - 1].charCodeAt(terms[terms.length - 1].length - 1) - 0xac00; return c % 28 !== 0 ? "이" : "가"; })()} 있습니다.` : " 첫째입니다."}`;

  const sourceIds = [...new Set([
    f.sidoShare.id, f.sexRatio.id, f.householdIncome.id, f.motherAge.id, "early.parents.dual_income.by_youngest_age",
    f.orderShare.id, apt.id, f.lifeExpectancy.id, f.under5.id,
  ])];
  const sources = sourceIds.map((id) => ({ id, ...cite(id) }));

  return (
    <div className="mx-auto flex w-full max-w-[44rem] flex-col gap-4 px-4 pb-28 pt-6" onClick={() => !done && setStep(STEPS)}>
      {f.custom && <CustomNote />}
      <Doc title="출 생 신 고 서">
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-xs text-ink-2">No. {serial}</p>
              <p className="font-sign text-4xl leading-tight">{name}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-2"><strong className="font-semibold text-ink">{storyHead}</strong>{story}</p>
            </div>
            <div className="w-28 flex-none sm:w-40"><KoreaMap sido={f.sido} label={`${f.sido} 위치`} mark={22} /></div>
          </div>

          <div className="grid grid-cols-2 overflow-hidden rounded-sm border border-rule">
            <Cell open={o(0)} k="출생지" v={`${f.sido} ${f.sigungu}`} roll={ROLL.place} tick={tick} cap={`태어날 확률 ${f.probability.toFixed(2)}%`} />
            <Cell open={o(1)} k="성별" v={sexName} roll={ROLL.sex} tick={tick} cap={`이 시·도 여아 100명당 남아 ${f.sexRatio.mine}명`} />
            <Cell open={o(2)} k="가정 형편" v={dots(f.quintile)} roll={ROLL.dots} tick={tick} cap={`전국 가구 중 ${QUINTILE_NAME[f.quintile - 1]}`} />
            <Cell open={o(3)} k="부모 나이" v={`어머니 ${f.parents.motherAge}세 · 아버지 ${f.parents.fatherAge}세`} roll={ROLL.parents} tick={tick} cap={`이 시·도 어머니 평균 출산 나이 ${f.motherAge.mine.toFixed(1)}세`} />
            <Cell open={o(4)} k="부모님 일" tag="설정" v={PARENT_WORK[f.family.parent]} roll={ROLL.work} tick={tick} cap={`막내 6세 이하 부부 가구의 ${f.early.dualIncome}%가 맞벌이`} />
            <Cell open={o(5)} k="형제" v={`${orderName}${terms.length ? ` · 위로 ${terms.join(", ")}` : ""}`} roll={ROLL.order} tick={tick} cap={`${orderName}로 태어나는 아기 ${f.orderShare.pct}%`} />
            <Cell open={o(6)} k="사는 집" tag="설정" v={HOME_NAME[f.home]} roll={ROLL.home} tick={tick} cap={`이 시·도 아파트 ㎡당 가격은 전국의 ${(apt.mine / apt.national).toFixed(1)}배`} />
            <Cell open={o(7)} k="기대수명" v={`${f.lifeExpectancy.mine.toFixed(1)}세`} roll={ROLL.life} tick={tick} cap={`5세 전 사망 확률 ${f.under5.pct.toFixed(2)}%`} />
          </div>

          <div className={`flex flex-col gap-4 transition-opacity duration-300 ${o(8) ? "opacity-100" : "opacity-0"}`} aria-hidden={!o(8)}>
            <div className="rounded bg-sheet-2 px-3 py-2 text-sm">
              <p>{shareLine}</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-rule">
                <div className="h-full bg-office" style={{ width: `${Math.min(100, share.pct)}%` }} />
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-bold text-ink-2">같은 날 태어난 사람들</p>
              <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {peers.map((p) => (
                  <li key={p.name} className="min-w-0 rounded border border-rule px-2 py-1.5 text-xs leading-snug text-ink-2">
                    <b className="block text-ink">{p.name}</b>
                    {p.life.sido} · {p.life.sex === "male" ? "남" : "여"} · {dots(p.life.quintile)}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-1 border-t border-dashed border-rule pt-2 text-xs text-ink-2">
              <details onClick={(e) => e.stopPropagation()}>
                <summary className="flex cursor-pointer list-none items-center gap-1.5">출처 {sources.length}건 <Chevron open={false} /></summary>
                <ul className="mt-1 flex flex-col gap-0.5">
                  {sources.map((s) => (
                    <li key={s.id}>{s.source} · {s.year}{s.grade === "C" || s.grade === "D" ? " · 기사 인용" : ""}</li>
                  ))}
                </ul>
              </details>
            </div>
          </div>
        </div>
      </Doc>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-paper/95 px-4 pb-4 pt-3 backdrop-blur" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto flex max-w-[44rem] flex-col items-center gap-1">
          <SignButton onClick={onNext} disabled={!done}>삶 시작하기</SignButton>
        </div>
      </div>
    </div>
  );
}
