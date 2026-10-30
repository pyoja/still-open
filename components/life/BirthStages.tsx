"use client";
// 시작 연출: 소개 → 출생 룰렛 → 출생 신고서 → 0세 아기 장면 (docs/LIFE-PLAN.md 2절)
import { useEffect, useMemo, useState } from "react";
import { Cite, Doc, GhostButton, Segmented, SignButton } from "@/components/ui";
import { sameDay } from "@/lib/life/cohort";
import { BIRTH_YEAR, HOME_NAME, QUINTILE_NAME, regionLabels, topRegions, type BirthFacts } from "@/lib/life/facts";
import { HomeCanvas } from "./HomeCanvas";
import { KoreaMap } from "./KoreaMap";

export type Basis = "births" | "pop";

const PARENT_WORK = { dual: "부모님 맞벌이", single: "한 분이 일하고 한 분이 돌봄", shop: "부모님이 작은 가게를 함", shift: "교대·야간 근무가 잦음", farm: "농사를 지음" } as const;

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

const fmt = (v: number, digits: number) => v.toLocaleString("ko-KR", { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** 출생 신고서의 한 칸: 이름 · 값 · (있으면) 설명과 출처 */
function Row({ k, v, sub, id, delay }: { k: string; v: string; sub?: string; id?: string; delay: number }) {
  return (
    <div className="reveal py-2" style={{ animationDelay: `${delay}ms` }}>
      <div className="flex flex-wrap justify-between gap-x-3"><dt className="text-ink-2">{k}</dt><dd className="min-w-0 break-words text-right font-bold">{v}</dd></div>
      {(sub || id) && <p className="min-w-0 break-words text-xs text-ink-2">{sub}{sub && id && " · "}{id && <Cite id={id} />}</p>}
    </div>
  );
}

function basisText(f: BirthFacts) {
  const s = f.sidoShare;
  return f.basis === "births"
    ? `지금 태어나는 아기 중 ${s.pct.toFixed(1)}%가 ${f.sido}에서 태어납니다. 1년에 약 ${s.count.toLocaleString("ko-KR")}명, ${s.oneIn}명 중 1명꼴입니다.`
    : `지금 한국에 사는 사람 중 ${s.pct.toFixed(1)}%가 ${f.sido}에 삽니다. 약 ${s.count.toLocaleString("ko-KR")}명, ${s.oneIn}명 중 1명꼴입니다.`;
}

export function Certificate({ facts, name, serial, onNext }: { facts: BirthFacts; name: string; serial: string; onNext: () => void }) {
  const f = facts;
  const peers = useMemo(() => sameDay(f.seed, { basis: f.basis }), [f.seed, f.basis]);
  const baby = f.sex === "male" ? "남자아이" : "여자아이";
  const sexName = f.sex === "male" ? "남자" : "여자";
  const siblings = f.older.map((o) => `${o.age}세 ${o.term}`).join(", ");
  const story = `${BIRTH_YEAR}년 ${f.month}월, ${f.region}(${f.area})에서 ${baby}로 태어났습니다. 나라 안 ${QUINTILE_NAME[f.quintile - 1]} 형편의 가정이고, 집은 ${HOME_NAME[f.home]}입니다. ${f.older.length === 0 ? "첫째로 태어났습니다." : `위로 ${siblings}이(가) 있습니다.`} 어머니는 ${f.parents.motherAge}세, 아버지는 ${f.parents.fatherAge}세입니다.`;
  const per1000 = f.under5.pct * 10;
  const areaNote = f.area === "농어촌" ? "군 지역" : f.area === "대도시" ? "서울·광역시" : "시 지역";
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 px-5 py-8">
      <Doc title="출 생 신 고 서">
        <p className="mb-1 text-right font-mono text-xs text-ink-2">No. {serial}</p>
        <p className="reveal text-center font-sign text-5xl" style={{ animationDelay: "100ms" }}>{name}</p>
        <p className="reveal mt-1 text-center text-sm text-ink-2" style={{ animationDelay: "250ms" }}>{BIRTH_YEAR}년생 · {f.region} · {f.sex === "male" ? "남" : "여"} · 가상의 이름입니다</p>
        <p className="reveal mt-4 rounded-md bg-sheet-2 px-3 py-2 text-sm leading-relaxed" style={{ animationDelay: "350ms" }}>{story}</p>
        <p className="mt-1 text-[11px] text-ink-2">형제 순서·부모 나이는 통계 분포에서 뽑은 가상의 값입니다 · <Cite id="birth.order.dist" /> · <Cite id="birth.mother_age.dist" /> · 태어난 달은 무작위</p>

        <dl className="mt-4 divide-y divide-rule border-y border-rule text-sm">
          <Row k="출생 연월" v={`${BIRTH_YEAR}년 ${f.month}월`} delay={450} />
          <Row k="지역" v={`${f.sido} ${f.sigungu}`} sub={`${f.area} (${areaNote})`} delay={500} />
          <Row k="성별" v={f.sex === "male" ? "남" : "여"} delay={550} />
          <Row k="가정 형편" v={`${"●".repeat(f.quintile)}${"○".repeat(5 - f.quintile)}  나라 안 ${QUINTILE_NAME[f.quintile - 1]}`} sub="5단계 중 무작위로 정해지며 통계가 아닙니다" delay={600} />
          <Row k="부모의 나이" v={`어머니 ${f.parents.motherAge}세 · 아버지 ${f.parents.fatherAge}세`} sub={`아버지는 어머니보다 ${f.parents.fatherAge - f.parents.motherAge}세 많게(평균 초혼 나이 차이)`} delay={650} />
          <Row k="부모님 집" v={HOME_NAME[f.home]} delay={700} />
          <Row k="부모님 일" v={PARENT_WORK[f.family.parent]} sub={`${f.family.grand ? "가까이 사는 조부모가 돌봐 주실 수 있습니다" : "조부모의 도움을 받기 어렵습니다"} · 게임에서 정한 집안 설정(통계 아님)`} delay={725} />
          <Row k="형제자매" v={f.older.length === 0 ? "위로 없음" : `위로 ${f.older.length}명`} sub={f.older.length ? siblings : "출산 순위 첫째"} id="birth.order.dist" delay={750} />
          <Row k="기대수명" v={`${f.lifeExpectancy.mine}세`} sub={`전국 ${sexName} ${f.lifeExpectancy.national}세`} id={f.lifeExpectancy.id} delay={800} />
          <Row k="5세가 되기 전에 숨질 확률" v={`1000명 중 ${per1000.toFixed(1)}명`} sub={`계산식: 1 − Π(1 − 0~4세 사망확률) = ${f.under5.pct.toFixed(2)}% (생명표, 전국 ${sexName})`} id={f.under5.id} delay={850} />
        </dl>

        <div className="mt-4">
          <p className="mb-1 text-sm font-bold">당신이 태어난 곳</p>
          <KoreaMap sido={f.sido} label={`한국 지도에서 ${f.sido} 위치. ${f.region}에서 태어났습니다. 시·도 단위 근사 위치`} />
          <p className="mt-1 text-center text-sm">
            {basisText(f)}
            <span className="block text-xs text-ink-2">점은 시·도 단위 근사 좌표입니다(시·군·구는 소속 시·도 점으로 표시) · <Cite id={f.sidoShare.id} /></span>
          </p>
        </div>

        <div className="mt-4">
          <p className="mb-1 text-sm font-bold">전국 평균과 나란히</p>
          <table className="w-full table-fixed text-sm">
            <thead><tr className="border-b border-rule text-xs text-ink-2"><th className="w-1/2 py-1 text-left font-normal">항목</th><th className="text-right font-normal">{f.sido}</th><th className="text-right font-normal">전국</th></tr></thead>
            <tbody>
              {f.compare.map((c) => (
                <tr key={c.k} className="border-b border-rule align-top">
                  <td className="break-words py-1.5 pr-2">{c.k}<br /><Cite id={c.id} /></td>
                  <td className="break-words py-1.5 text-right font-bold">{fmt(c.mine, c.digits)}{c.unit}</td>
                  <td className="break-words py-1.5 text-right">{fmt(c.national, c.digits)}{c.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <details className="group mt-4 rounded-md border border-rule px-3 py-2 text-sm">
          <summary className="min-h-6 cursor-pointer font-bold">이 아기가 자라는 환경(전국 통계) <span className="text-xs font-normal text-ink-2">누르면 펼쳐져요</span></summary>
          <ul className="mt-1 flex flex-col gap-1 text-xs leading-relaxed text-ink-2">
            <li>산후조리원 이용 {f.early.postpartumCenter.toFixed(1)}% ({f.area === "농어촌" ? "읍·면 지역" : "동 지역"}) · <Cite id={f.early.postpartumId} /></li>
            <li>만 0~2세 아이의 {f.early.daycare0to2.toFixed(1)}%가 어린이집을 다닙니다 · <Cite id="early.daycare.rate.by_group" /></li>
            <li>어린이집 밖 시간에 영유아를 주로 돌보는 사람은 {f.early.momCaregiver}%가 어머니입니다 · <Cite id="early.care.main_caregiver.dist" /></li>
            <li>막내가 6세 이하인 부부 가구의 {f.early.dualIncome}%가 맞벌이입니다 · <Cite id="early.parents.dual_income.by_youngest_age" /></li>
          </ul>
        </details>

        <div className="mt-4">
          <p className="mb-1 text-sm font-bold">같은 날 태어난 아기들</p>
          <ul className="grid grid-cols-2 gap-2 text-xs">
            {peers.map((q) => (
              <li key={q.name} className="min-w-0 break-words rounded-md border border-rule bg-sheet-2 px-2 py-1.5">
                <span className="block text-sm font-bold">{q.name}</span>
                {q.life.region} · {q.life.sex === "male" ? "남" : "여"}<br />
                형편 {"●".repeat(q.life.quintile)}{"○".repeat(5 - q.life.quintile)}
              </li>
            ))}
          </ul>
          <p className="mt-1 text-[11px] text-ink-2">이 아기들의 인생이 어떻게 흘러가는지는 살아 보면서 알게 됩니다.</p>
        </div>

        <p className="mt-3 text-xs text-ink-2">가정 형편은 5단계 중 무작위로 정해지며 통계가 아닙니다. 동네와 성별에 따른 값만 통계입니다. 게임이며 창업·투자 조언이 아닙니다.</p>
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
