"use client";
// 게임 화면: 왼쪽 사람·가족·돈 / 가운데 올해와 인생 기록 / 오른쪽 인생 지도·생존 곡선 (docs/LIFE-PLAN.md 4·6절)
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Cite, Doc, Meter, Panel } from "@/components/ui";
import { dist, num } from "@/lib/engine/data";
import { sameDay } from "@/lib/life/cohort";
import { FOCUS, type Ctx, type Focus, type LifeEvent } from "@/lib/life/events";
import { HOME_NAME, survivalCurve, type BirthFacts } from "@/lib/life/facts";
import { formatMan, narrate, STATUS_NAME, type LogLine } from "@/lib/life/narrate";
import { lifeRun, type DecisionId, type Job, type Life, type Status, type YearRow } from "@/lib/life/simulate";
import { bandTable } from "@/lib/life/tables";
import { HomeCanvas } from "./HomeCanvas";
import type { Basis } from "./BirthStages";
import { EventModal, NoticeModal } from "./Modals";

const SPEEDS = [1, 2, 4, 8, 16];
const YEAR_MS = 20000; // 1배속에서 1년 ≈ 20초 (기대수명 83세 ≈ 28분)

export const STATUS_COLOR: Record<Status, string> = {
  baby: "#CFE3F2", school: "#9FC4DE", college: "#7A5AA6", military: "#4A6B3B", job: "#24406B",
  selfemp: "#F2B630", seeking: "#C2362B", prep: "#9FA7B3", leave: "#E8A99B", retired: "#B9B2A0",
};

interface DecisionText { title: string; body: string; yes: string; no: string; note?: { text: string; id: string } }
function decisionText(id: DecisionId, age: number, facts: BirthFacts): DecisionText {
  switch (id) {
    case "college":
      return { title: "대학에 갈까요?", body: `${age}세, 고등학교 졸업이 다가옵니다. 대학에 가면 4년을 더 공부하고 늦게 일을 시작합니다.${facts.sex === "male" ? " 군 복무도 이 무렵에 합니다." : ""}`, yes: "대학에 간다", no: "바로 일을 시작한다", note: { text: "전국 대학 진학률은 아직 통계를 못 찾아, 게임에서는 10명 중 7명으로 가정했습니다.", id: "school.tutoring.participation" } };
    case "marry":
      return { title: "결혼할까요?", body: `${age}세, 결혼 이야기가 나옵니다. 함께 사는 사람이 생기면 가족이 늘고 지출도 달라집니다.`, yes: "결혼한다", no: "혼자 산다", note: { text: `초혼 평균 나이 남편 ${dist("family.first_marriage_age.national")[0].value}세 · 아내 ${dist("family.first_marriage_age.national")[1].value}세`, id: "family.first_marriage_age.national" } };
    case "child":
      return { title: "아이를 맞을까요?", body: `${age}세, 아이를 가질 수 있는 때가 왔습니다. 아이가 생기면 돈과 시간이 많이 듭니다.`, yes: "아이를 맞는다", no: "아직은 아니다", note: { text: `합계출산율은 ${num("region.tfr.national")}명으로 세계에서 가장 낮은 수준입니다`, id: "region.tfr.national" } };
    case "home":
      return { title: "내 집을 마련할까요?", body: `${age}세, 살 만한 집이 나왔습니다. 사면 안정되지만 빚을 지고 한 곳에 묶입니다.`, yes: "집을 산다", no: "계속 세 들어 산다", note: { text: `이 나이대에서 집을 가진 사람은 ${bandTable("money.homeownership.by_age")(age)}%`, id: "money.homeownership.by_age" } };
  }
}

function DecisionModal({ d, facts, auto, onPick }: { d: { id: DecisionId; age: number; default: boolean }; facts: BirthFacts; auto: boolean; onPick: (v: boolean) => void }) {
  const t = decisionText(d.id, d.age, facts);
  const [left, setLeft] = useState(auto ? 1 : 0);
  useEffect(() => {
    if (!auto) return;
    const a = setInterval(() => setLeft((v) => Math.max(0, v - 0.05)), 100);
    const b = setTimeout(() => onPick(d.default), 2000);
    return () => { clearInterval(a); clearTimeout(b); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto]);
  return (
    <div className="fixed inset-0 z-30 grid place-items-center bg-black/50 px-4" role="dialog" aria-modal="true" aria-label={t.title}>
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-md border-2 border-[#1a1f26] bg-sheet p-5 shadow-[4px_4px_0_#1a1f26]">
        <p className="text-xs font-bold text-ink-2">{d.age}세의 갈림길</p>
        <h2 className="mt-1 font-sign text-3xl">{t.title}</h2>
        <p className="mt-2 text-sm leading-relaxed">{t.body}</p>
        {t.note && <p className="mt-2 rounded bg-sheet-2 px-3 py-2 text-xs text-ink-2">{t.note.text} · <Cite id={t.note.id} /></p>}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button type="button" className="sign-btn" onClick={() => onPick(true)}>{t.yes}</button>
          <button type="button" className="rounded-md border-2 border-[#1a1f26] bg-sheet px-3 py-3 text-sm font-bold shadow-[3px_3px_0_#1a1f26]" onClick={() => onPick(false)}>{t.no}</button>
        </div>
        {auto && (
          <div className="mt-3">
            <div className="h-1.5 overflow-hidden rounded-full bg-rule"><div className="h-full bg-office" style={{ width: `${left * 100}%` }} /></div>
            <p className="mt-1 text-center text-xs text-ink-2">자동 결정: {d.default ? t.yes : t.no}(으)로 잠시 뒤 정해집니다</p>
          </div>
        )}
      </div>
    </div>
  );
}

function LifeMap({ rows, expect: le }: { rows: YearRow[]; expect: number }) {
  const cells = Array.from({ length: 100 }, (_, i) => rows[i]);
  return (
    <div>
      <div className="grid grid-cols-10 gap-[3px]" role="img" aria-label={`인생 지도: 한 칸이 1년, 지금까지 ${rows.length}칸`}>
        {cells.map((r, i) => (
          <div key={i} title={r ? `${r.age}세 ${STATUS_NAME[r.status]}` : `${i}세`} className="aspect-square rounded-[2px]" style={{ background: r ? STATUS_COLOR[r.status] : "transparent", border: i === Math.round(le) ? "2px solid var(--seal)" : "1px solid var(--rule)" }} />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-ink-2">
        {(["school", "college", "military", "job", "selfemp", "seeking", "retired"] as Status[]).map((s) => (
          <li key={s} className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-[2px]" style={{ background: STATUS_COLOR[s] }} />{STATUS_NAME[s]}</li>
        ))}
        <li className="flex items-center gap-1"><span className="inline-block h-2.5 w-2.5 rounded-[2px] border-2 border-seal" />기대수명</li>
      </ul>
    </div>
  );
}

function SurvivalChart({ sex, age }: { sex: "male" | "female"; age: number }) {
  const c = useMemo(() => survivalCurve(sex), [sex]);
  const W = 300, H = 110;
  const pts = c.map((v, i) => `${(i / 100) * W},${H - (v / 100) * (H - 6) - 3}`).join(" ");
  const x = (Math.min(age, 100) / 100) * W;
  const y = H - (c[Math.min(age, 100)] / 100) * (H - 6) - 3;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`같은 해 태어난 한국인 중 ${age}세까지 사는 사람은 ${c[Math.min(age, 100)].toFixed(0)}%`}>
        <polyline points={pts} fill="none" stroke="var(--office)" strokeWidth="2" />
        <line x1={x} y1="0" x2={x} y2={H} stroke="var(--rule)" />
        <circle cx={x} cy={y} r="4" fill="var(--seal)" />
      </svg>
      <p className="text-xs text-ink-2">같은 해 태어난 한국인 중 <b className="text-ink">{c[Math.min(age, 100)].toFixed(0)}%</b>가 {age}세까지 삽니다 · <Cite id={`life.lx.${sex}`} /></p>
    </div>
  );
}

export interface PlayProps { seed: number; basis: Basis; name: string; facts: BirthFacts; onEnd: (life: Life, log: LogLine[]) => void }

export function PlayView({ seed, basis, name, facts, onEnd }: PlayProps) {
  const gen = useRef<ReturnType<typeof lifeRun> | null>(null);
  const [rows, setRows] = useState<YearRow[]>([]);
  const [log, setLog] = useState<LogLine[]>([]);
  const [decision, setDecision] = useState<{ id: DecisionId; age: number; default: boolean } | null>(null);
  const [pending, setPending] = useState<{ kind: "event"; age: number; event: LifeEvent; ctx: Ctx } | { kind: "notice"; age: number; job: Job; income: number } | null>(null);
  const [speed, setSpeed] = useState(8);
  const [paused, setPaused] = useState(false);
  const [auto, setAuto] = useState(false);
  const rowsRef = useRef<YearRow[]>([]);
  const focusRef = useRef<Focus | undefined>(undefined);
  const [focus, setFocus] = useState<Focus | undefined>(undefined);
  const peers = useMemo(() => sameDay(seed, { basis }), [seed, basis]);
  const logRef = useRef<LogLine[]>([]);
  const logEnd = useRef<HTMLOListElement>(null);

  const advance = useCallback(
    (answer?: boolean | number) => {
      if (!gen.current) gen.current = lifeRun(seed, { basis, interactive: true, focus: () => focusRef.current });
      const r = gen.current.next(answer);
      if (r.done) { onEnd(r.value, logRef.current); return; }
      if (r.value.kind === "event") { setPending({ kind: "event", age: r.value.age, event: r.value.event, ctx: r.value.ctx }); return; }
      if (r.value.kind === "notice") { setPending({ kind: "notice", age: r.value.age, job: r.value.job, income: r.value.income }); return; }
      if (r.value.kind === "decision") { setDecision({ id: r.value.id, age: r.value.age, default: r.value.default }); return; }
      const row = r.value.row;
      const prev = rowsRef.current[rowsRef.current.length - 1] ?? null;
      const hadJob = rowsRef.current.some((x) => x.status === "job" || x.status === "selfemp");
      rowsRef.current = [...rowsRef.current, row];
      setRows(rowsRef.current);
      const lines = narrate(prev, row, hadJob);
      if (lines.length) { logRef.current = [...logRef.current, ...lines]; setLog(logRef.current); }
    },
    [seed, basis, onEnd],
  );

  // 시간이 흐른다: 결정 창이 떠 있거나 멈춤이면 서 있는다
  useEffect(() => {
    if (decision || pending || paused) return;
    const id = setTimeout(() => advance(), rows.length === 0 ? 50 : YEAR_MS / speed);
    return () => clearTimeout(id);
  }, [rows.length, decision, pending, paused, speed, advance]);

  useEffect(() => { logEnd.current?.lastElementChild?.scrollIntoView({ block: "nearest" }); }, [log.length]);

  const pick = (v: boolean) => { setDecision(null); advance(v); };
  const resume = (v?: number) => { setPending(null); advance(v); };
  const cur = rows[rows.length - 1];
  const age = cur?.age ?? 0;
  const le = facts.lifeExpectancy.mine;

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-4">
      <div className="sticky top-0 z-10 mb-4 flex flex-wrap items-center gap-2 rounded-md border border-rule bg-paper/95 px-3 py-2 backdrop-blur" role="toolbar" aria-label="진행 조절">
        <button type="button" className="rounded border-2 border-[#1a1f26] bg-sign px-3 py-1 text-sm font-bold text-[#1a1f26]" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>{paused ? "▶ 이어서" : "❚❚ 멈춤"}</button>
        <div className="flex gap-1" role="group" aria-label="배속">
          {SPEEDS.map((s) => (
            <button key={s} type="button" onClick={() => setSpeed(s)} aria-pressed={speed === s} className={`rounded px-2 py-1 text-sm font-bold ${speed === s ? "bg-office text-white dark:text-[#0d0f13]" : "border border-rule"}`}>{s}×</button>
          ))}
        </div>
        <label className="ml-auto flex items-center gap-2 text-sm"><input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} />자동 결정</label>
        <span className="font-mono text-sm font-bold">{age}세</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)_300px]">
        <div className="flex flex-col gap-3 lg:order-1">
          <Panel title={name}>
            <p className="text-sm text-ink-2">{facts.region} · {facts.sex === "male" ? "남" : "여"} · {HOME_NAME[facts.home]}</p>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <Info k="지금" v={cur ? STATUS_NAME[cur.status] : "—"} />
              <Info k="혼인" v={cur ? { single: "미혼", married: "결혼", divorced: "이혼", widowed: "사별" }[cur.marital] : "—"} />
              <Info k="자녀" v={`${cur?.children ?? 0}명`} />
              <Info k="내 집" v={cur?.owner ? "있음" : "없음"} />
              <Info k="월 소득" v={cur && cur.income > 0 ? formatMan(cur.income) : "—"} />
              <Info k="가구 자산" v={cur && cur.assets > 0 ? formatMan(cur.assets) : "—"} />
            </dl>
            <p className="mt-2 text-[11px] text-ink-2">소득·자산은 같은 나이 한국인의 분포에서 이 사람의 위치로 뽑은 값입니다.</p>
          </Panel>
          {cur && age >= 6 && (
            <Panel title="올해의 초점">
              <div className="flex flex-wrap gap-2" role="group" aria-label="올해의 초점">
                {(Object.keys(FOCUS) as Focus[]).map((k) => (
                  <button key={k} type="button" aria-pressed={focus === k} onClick={() => { const v = focus === k ? undefined : k; focusRef.current = v; setFocus(v); }} className={`rounded-full border px-3 py-1 text-xs font-bold ${focus === k ? "border-[#1a1f26] bg-sign text-[#1a1f26]" : "border-rule"}`}>{FOCUS[k].label}</button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-ink-2">한 해 동안 어디에 마음을 쓸지 고릅니다. 상태 막대에만 영향을 줍니다.</p>
            </Panel>
          )}
          {cur && (
            <Panel title="상태">
              <div className="grid grid-cols-2 gap-2">
                <Meter label="건강" value={cur.state.health} />
                <Meter label="마음" value={cur.state.mind} />
                <Meter label="역량" value={cur.state.skill} />
                <Meter label="관계" value={cur.state.bond} />
              </div>
              <p className="mt-2 text-[11px] text-ink-2">막대는 사건 선택의 결과를 보여 줍니다. 소득·사망 위험은 선택지에 ‘결과’로 적힌 것만 바꿉니다.</p>
            </Panel>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-3 lg:order-2">
          {age <= 5 ? (
            <HomeCanvas kind={facts.home} seed={seed} label={`${age}세 아이가 ${HOME_NAME[facts.home]}에서 자랍니다`} />
          ) : (
            <div className="rounded-md border border-rule bg-sheet px-5 py-6 text-center">
              <p className="text-sm text-ink-2">{age}세</p>
              <p className="font-sign text-5xl">{cur ? STATUS_NAME[cur.status] : ""}</p>
              <p className="mt-2 text-sm text-ink-2">{cur?.events.length ? cur.events.join(" · ") : "평범한 한 해가 지나갑니다."}</p>
            </div>
          )}
          <Doc title="인생 기록">
            <ol ref={logEnd} className="flex max-h-[420px] min-h-[160px] flex-col gap-2 overflow-y-auto pr-1" aria-live="polite">
              {log.length === 0 && <li className="text-sm text-ink-2">아직 기록이 없습니다. 아기는 자라는 중입니다.</li>}
              {log.map((l, i) => (
                <li key={i} className="reveal text-sm" style={{ animationDuration: "0.25s" }}>
                  <span className="mr-2 font-mono text-xs font-bold text-ink-2">{l.age}세</span>
                  <span className={l.tone === "good" ? "text-open" : l.tone === "bad" ? "text-seal" : ""}>{l.text}</span>
                  {l.note && <p className="ml-9 text-[11px] text-ink-2">자료 · {l.note.text} · <Cite id={l.note.id} /></p>}
                </li>
              ))}
            </ol>
          </Doc>
        </div>

        <div className="flex flex-col gap-3 lg:order-3">
          <Panel title="인생 지도"><LifeMap rows={rows} expect={le} /></Panel>
          <Panel title="생존 곡선"><SurvivalChart sex={facts.sex} age={age} /></Panel>
          <Panel title="같은 날 태어난 4명">
            <ul className="flex flex-col gap-2 text-sm">
              {peers.map((p) => {
                const r = p.life.rows[age];
                return (
                  <li key={p.life.seed} className="rounded bg-sheet-2 px-2 py-1.5">
                    <p className="font-bold">{p.name} <span className="text-[11px] font-normal text-ink-2">{p.life.region} · {p.life.sex === "male" ? "남" : "여"}</span></p>
                    <p className="text-xs text-ink-2">{r ? `${STATUS_NAME[r.status]} · ${{ single: "미혼", married: "결혼", divorced: "이혼", widowed: "사별" }[r.marital]}${r.children ? ` · 자녀 ${r.children}` : ""}` : `† ${p.life.deathAge}세 · ${p.life.cause}`}</p>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-[11px] text-ink-2">같은 해, 다른 동네와 형편에서 태어나 같은 통계로 살아가는 사람들입니다.</p>
          </Panel>
        </div>
      </div>

      {pending?.kind === "event" && <EventModal key={`ev-${pending.age}`} age={pending.age} event={pending.event} ctx={pending.ctx} auto={auto} onPick={resume} />}
      {pending?.kind === "notice" && <NoticeModal key="notice" age={pending.age} job={pending.job} income={pending.income} auto={auto} onOk={() => resume()} />}
      {decision && <DecisionModal key={`${decision.id}-${decision.age}`} d={decision} facts={facts} auto={auto} onPick={pick} />}
    </div>
  );
}

function Info({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded bg-sheet-2 px-2 py-1.5"><dt className="text-[11px] text-ink-2">{k}</dt><dd className="font-bold">{v}</dd></div>
  );
}
