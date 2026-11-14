"use client";
// 결과 화면의 칸들. 계산은 lib/life/result.ts 에서 하고 여기서는 보여 주기만 한다.
import { causeLabel, causeShare } from "@/lib/life/cause";
import { useMemo } from "react";
import { Chip, Cite, Doc, NoteLine } from "@/components/ui";
import { eduSummary } from "@/lib/life/edu";
import { lifeTitle } from "@/lib/life/ending";
import { livedLongerShare, type BirthFacts } from "@/lib/life/facts";
import { formatMan, type LogLine } from "@/lib/life/narrate";
import { assetCurve, compareTable, decades, ledger, lostThings, pickScenes, rankAmong, rollSummary, traitChips, turningPoints, unlivedLives, peerResults, lifetimeIncome, NETWORTH_ID, shareHook } from "@/lib/life/result";
import type { BirthOptions, Life } from "@/lib/life/simulate";
import { CAST_LABEL } from "@/lib/life/content/cast";
import { AssetChart } from "./AssetChart";

const SEX = { male: "남성", female: "여성" } as const;

export function TitleRecord({ life, facts }: { life: Life; facts: BirthFacts }) {
  const lt = lifeTitle(life);
  const chips = traitChips(life);
  const longer = livedLongerShare(life.sex, life.deathAge);
  const cs = causeShare(life.cause, life.sex, life.deathAge);
  return (
    <Doc title="사 망 기 록">
      <p className="reveal text-center font-sign text-4xl">{lt.title}</p>
      <ul className="mt-3 flex flex-wrap justify-center gap-1.5" aria-label="이 인생의 특징">
        {chips.map((c) => <li key={c} className="rounded-full border border-rule px-2.5 py-0.5 text-xs font-bold text-ink-2">{c}</li>)}
      </ul>
      <p className="mt-3 text-center text-sm text-ink-2">{lt.why}</p>
      <HookLine life={life} title={lt.title} />
      <dl className="mt-4 flex flex-col gap-1 text-sm">
        <div className="flex justify-between gap-3"><dt className="text-ink-2">사인</dt><dd className="text-right font-bold">{causeLabel(life.cause, life.deathAge)}</dd></div>
        <div className="flex justify-between gap-3"><dt className="text-ink-2">최종 학력</dt><dd className="text-right font-bold">{eduSummary(life.edu)}</dd></div>
        <div className="flex justify-between gap-3"><dt className="text-ink-2">수명</dt><dd className="text-right font-bold">{life.deathAge}세</dd></div>
      </dl>
      {cs && <p className="mt-3 text-sm">{cs.text}. <span className="text-xs text-ink-2">(게임에서 다루는 사인 기준)</span> <Cite id={cs.id} /></p>}
      <p className="mt-3 text-sm">같은 해 태어난 한국인 중 <b>{longer.toFixed(0)}%</b>가 {life.deathAge}세보다 더 오래 살았습니다. <Cite id={`life.lx.${life.sex}`} /></p>
      <p className="mt-1 text-xs text-ink-2">{facts.region}에서 태어난 {SEX[life.sex]}의 기대수명은 {facts.lifeExpectancy.mine}세였습니다. <Cite id={facts.lifeExpectancy.id} /></p>
    </Doc>
  );
}

/** 출발선 → 도착선 → 희귀도 한 줄. 좁은 화면에서는 화살표 앞에서 줄이 바뀐다 */
function HookLine({ life, title }: { life: Life; title: string }) {
  const h = shareHook(life, title);
  return (
    <div className="mt-3 rounded-md border border-rule px-3 py-2 text-center text-sm">
      <p className="font-bold">
        <span className="inline-block">{h.start}</span> <span className="inline-block">→ {h.end}</span> <span className="inline-block text-office">→ {h.rare}</span>
      </p>
      <p className="mt-1 text-xs text-ink-2">자산 분위는 전 가구 순자산 5분위 평균에 견준 어림입니다. <Cite id={NETWORTH_ID} /> 결말 비율은 자동으로 1만 판을 살아 본 게임 속 비율이며 실제 통계가 아닙니다.</p>
    </div>
  );
}

export function TurningDoc({ life }: { life: Life }) {
  const t = useMemo(() => turningPoints(life), [life]);
  if (t.length === 0) return null;
  return (
    <Doc title="이 인생을 가른 일">
      <ol className="flex flex-col gap-3">
        {t.map((x, i) => (
          <li key={`${x.age}-${i}`} className="flex gap-3">
            <span className="w-10 shrink-0 font-mono text-sm font-bold text-office">{x.age}세</span>
            <div className="min-w-0">
              <p className="text-sm">{x.text}</p>
              {x.chips.length > 0 && <div className="mt-1 flex flex-wrap gap-1">{x.chips.map((c) => <Chip key={c} text={c} />)}</div>}
            </div>
          </li>
        ))}
      </ol>
    </Doc>
  );
}

export function AssetDoc({ life }: { life: Life }) {
  const pts = useMemo(() => assetCurve(life), [life]);
  const ds = useMemo(() => decades(life), [life]);
  const signed = (v: number) => (v < 0 ? `−${formatMan(-v)}` : formatMan(v));
  return (
    <Doc title="남은 재산 곡선">
      <AssetChart points={pts} />
      {ds.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[420px] border-collapse text-sm tabular-nums">
            <thead><tr className="border-b border-rule text-left text-[13px] text-ink-2"><th className="py-1.5 pr-2">나이</th><th className="py-1.5 pr-2 text-right">번 돈</th><th className="py-1.5 pr-2 text-right">쓴 돈</th><th className="py-1.5 pr-2 text-right">남은 재산</th><th className="py-1.5">큰 지출</th></tr></thead>
            <tbody>
              {ds.map((d) => (
                <tr key={d.from} className="border-b border-rule">
                  <td className="py-1.5 pr-2 font-bold">{d.from < 20 ? "10대" : `${d.from}대`}</td>
                  <td className="py-1.5 pr-2 text-right">{formatMan(d.earn)}</td>
                  <td className="py-1.5 pr-2 text-right">{formatMan(d.spent)}</td>
                  <td className="py-1.5 pr-2 text-right font-bold">{signed(d.assets)}</td>
                  <td className="py-1.5 text-[13px] text-ink-2">{d.big ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-1 text-xs text-ink-2">쓴 돈은 세금과 생활비. 집값, 결혼 비용처럼 한 번에 나간 돈은 큰 지출에 적었어요. 생활비와 세금은 게임 가정이에요.</p>
        </div>
      )}
    </Doc>
  );
}

export function LedgerDoc({ life }: { life: Life }) {
  const g = useMemo(() => ledger(life), [life]);
  const cells: { k: string; v: string; note: string }[] = [
    { k: "평생 번 돈(세전)", v: formatMan(g.totalIncome), note: "income" },
    { k: "일한 해", v: `${g.workYears}년`, note: "" },
    { k: "구직·준비 공백", v: `${g.seekYears}년`, note: "" },
    { k: "연 가게", v: g.shopCount ? `${g.shopCount}곳 · ${g.shopClosed}곳 폐업` : "없음", note: "shop" },
    { k: "내 집에서 산 해", v: `${g.homeYears}년`, note: "home" },
    { k: "마지막 가구 자산", v: formatMan(g.lastAssets), note: "asset" },
    { k: "마지막 상태", v: g.lastStatus, note: "" },
    { k: "결혼·이혼·자녀", v: `${life.marriages.length}·${life.divorces.length}·${life.births.length}`, note: "" },
  ];
  const rs = rollSummary(life);
  if (rs.n > 0) cells.push({ k: "🎲 게임 속 확률(통계 아님)", v: `${rs.n}번 굴려 ${rs.ok}번 성공`, note: "" });
  const st = g.avgState;
  return (
    <Doc title="평 생 가 계 부">
      <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {cells.map((c) => {
          const n = g.notes.find((x) => x.key === c.note);
          return (
            <div key={c.k} className="rounded bg-sheet-2 px-3 py-2">
              <dt className="text-[11px] text-ink-2">{c.k}</dt>
              <dd className="font-bold">{c.v}</dd>
              {n && <NoteLine className="mt-1" text={n.text} id={n.id} />}
            </div>
          );
        })}
      </dl>
      <p className="mt-3 text-xs text-ink-2">평생 평균 — 건강 {st.health} · 행복 {st.mind} · 역량 {st.skill} · 관계 {st.bond} (0~100, 게임 안의 점수)</p>
    </Doc>
  );
}

export function PeersDoc({ life, seed, basis }: { life: Life; seed: number; basis?: BirthOptions["basis"] }) {
  const peers = useMemo(() => peerResults(seed, basis, (l) => lifeTitle(l).title), [seed, basis]);
  const rank = useMemo(() => rankAmong(life, peers), [life, peers]);
  return (
    <Doc title="같은 날 태어난 사람들의 끝">
      <p className="text-sm">같은 날 태어난 {rank.total}명 중 번 돈 <b>{rank.incomeRank}등</b> · 수명 <b>{rank.ageRank}등</b></p>
      <ul className="mt-3 flex flex-col gap-2">
        <li className="rounded border-2 border-office px-3 py-2 text-sm"><b>나</b> — {lifeTitle(life).title}<br /><span className="text-xs text-ink-2">{life.deathAge}세 · 평생 번 돈 {formatMan(lifetimeIncome(life))}</span></li>
        {peers.map((p) => (
          <li key={p.name} className="rounded bg-sheet-2 px-3 py-2 text-sm"><b>{p.name}</b> — {p.title}<br /><span className="text-xs text-ink-2">{p.deathAge}세 · 평생 번 돈 {formatMan(p.income)}</span></li>
        ))}
      </ul>
    </Doc>
  );
}

export function LostDoc({ life }: { life: Life }) {
  const lost = useMemo(() => lostThings(life), [life]);
  return (
    <Doc title="이 인생이 진 것">
      {lost.length === 0 ? (
        <p className="text-sm text-ink-2">크게 짊어진 짐 없이 지나온 인생입니다.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {lost.map((x) => (
            <li key={x.title}>
              <p className="text-sm"><b>{x.title}</b> <span className="font-mono text-xs text-ink-2">{x.years}</span></p>
              <p className="text-sm text-ink-2">{x.text}</p>
              {x.note && <NoteLine className="mt-1" text={x.note.text} id={x.note.id} />}
            </li>
          ))}
        </ul>
      )}
    </Doc>
  );
}

export function CompareDoc({ life }: { life: Life }) {
  const rows = useMemo(() => compareTable(life), [life]);
  return (
    <Doc title="이 게임 vs 실제 통계">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">이 인생의 값과 전국 통계 비교</caption>
          <thead><tr className="text-[11px] text-ink-2"><th scope="col" className="py-1 pr-2 font-normal">항목</th><th scope="col" className="py-1 pr-2 font-normal">이 인생</th><th scope="col" className="py-1 font-normal">전국</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.k} className="border-t border-rule align-top">
                <th scope="row" className="py-1.5 pr-2 font-normal text-ink-2">{r.k}</th>
                <td className="py-1.5 pr-2 font-bold">{r.mine}</td>
                <td className="py-1.5">{r.national}<br /><Cite id={r.id} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-ink-2">한 사람의 인생이라 통계와 어긋날 수 있습니다. 많이 모이면 통계를 닮습니다.</p>
    </Doc>
  );
}

export function ScenesDoc({ log }: { log: LogLine[] }) {
  const s = useMemo(() => pickScenes(log), [log]);
  if (s.length === 0) return null;
  return (
    <Doc title="떠오른 장면들">
      <ul className="flex flex-col gap-1.5 text-sm">
        {s.map((l, i) => (
          <li key={i} className={`flex gap-2 ${l.tone === "good" ? "text-open" : l.tone === "bad" ? "text-seal" : ""}`}>
            <span className="w-10 shrink-0 font-mono text-xs text-ink-2">{l.age}세</span>
            <span>{l.tone === "good" ? "▲ " : l.tone === "bad" ? "▼ " : ""}{l.text}</span>
          </li>
        ))}
      </ul>
    </Doc>
  );
}

/** 함께한 사람(S4): 이 판에서 만난 이름 있는 조연 */
export function CastDoc({ life }: { life: Life }) {
  if (life.cast.length === 0) return null;
  return (
    <Doc title="함께한 사람">
      <table className="w-full text-sm">
        <thead><tr className="text-left text-[11px] text-ink-2"><th className="pb-1 font-normal">사이</th><th className="pb-1 font-normal">이름</th><th className="pb-1 text-right font-normal">함께한 때</th></tr></thead>
        <tbody>
          {life.cast.map((c) => (
            <tr key={c.role} className="border-t border-rule">
              <td className="py-1.5 text-ink-2">{CAST_LABEL[c.role]}</td>
              <td className="py-1.5 font-bold">{c.name}</td>
              <td className="py-1.5 text-right font-mono text-xs">{c.first === c.last ? `${c.first}세` : `${c.first}~${c.last}세`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Doc>
  );
}

export function UnlivedDoc({ life }: { life: Life }) {
  const u = useMemo(() => unlivedLives(life), [life]);
  return (
    <Doc title="아직 살아 보지 않은 삶">
      <ul className="flex flex-col gap-2 text-sm">{u.map((t) => <li key={t} className="rounded bg-sheet-2 px-3 py-2">{t}</li>)}</ul>
    </Doc>
  );
}
