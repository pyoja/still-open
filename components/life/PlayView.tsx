"use client";
// 게임 화면: 왼쪽 사람·가족·돈 / 가운데 올해와 인생 기록 / 오른쪽 인생 지도·생존 곡선 (docs/LIFE-PLAN.md 4·6절)
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Cite, Doc, Meter, Panel } from "@/components/ui";
import { cite, dist, num } from "@/lib/engine/data";
import { sameDay } from "@/lib/life/cohort";
import type { Ctx, LifeEvent } from "@/lib/life/events";
import { HOME_NAME, survivalCurve, type BirthFacts } from "@/lib/life/facts";
import { formatMan, narrate, STATUS_NAME, type LogLine } from "@/lib/life/narrate";
import { lifeRun, type DecisionId, type Job, type Life, type Status, type YearRow } from "@/lib/life/simulate";
import { bandTable } from "@/lib/life/tables";
import { stageOf, type Outfit } from "@/lib/art/avatar";
import { HometownCard } from "./HometownCard";
import { PixelAvatar } from "./PixelAvatar";
import { StageScene } from "./StageScene";
import type { Basis } from "./BirthStages";
import { FocusPanel, focusFor } from "./FocusPanel";
import { ChoiceModal, FoldStrip, NoticeModal, outText, type ChoiceOption } from "./Modals";
import { LifeLog, type UiLine } from "./LifeLog";
import { YearClock } from "./YearClock";
import { StandingBar } from "./play/StandingBar";
import { useReducedMotion } from "./play/useReducedMotion";
import { autoAllowed, isInstantReveal, revealDelay, standingLong, standingShort, visibleCount, workYearsOf, STATE_LABEL } from "./play/pure";

const SPEEDS = [1, 2, 4, 8, 16];
const TB = "min-h-11 rounded text-sm lg:min-h-0 lg:py-1"; // 툴바 버튼 공통: 모바일 터치 44px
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

/** 큰 갈림길(사건 id). 모든 선택은 가운데 팝업이고, 큰 갈림길·갈림길 결정·합격 통지서는 자동으로 정해지지 않는다 */
const MAJOR_EVENTS = new Set(["track", "startup", "retire"]);

const OUTFIT: Partial<Record<Status, Outfit>> = { school: "uniform", military: "military", job: "work", selfemp: "apron" };

/** 가운데 장면: 나이·처지·가족에 따라 집, 학교, 캠퍼스·군부대, 일터, 가족, 노년의 집으로 바뀐다 */
function SceneSlot({ age, cur, facts, seed }: { age: number; cur: YearRow | undefined; facts: BirthFacts; seed: number }) {
  const fam = facts.family;
  const siblings = Math.min(3, facts.older.length + (fam.youngerAt !== null && age >= fam.youngerAt ? 1 : 0));
  return (
    <StageScene
      input={{ age, status: cur?.status ?? "baby", marital: cur?.marital ?? "single", children: cur?.children ?? 0, ownerHome: cur?.owner ?? false, siblings, parents: 2, sex: facts.sex }}
      seed={seed}
      home={facts.home}
      caption={`${facts.region} · ${HOME_NAME[facts.home]} · ${age}세${cur ? ` · ${STATUS_NAME[cur.status]}` : ""}`}
    />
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
      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-ink-2">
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
      <p className="text-[13px] text-ink-2">같은 해 태어난 한국인 중 <b className="text-ink">{c[Math.min(age, 100)].toFixed(0)}%</b>가 {age}세까지 삽니다 · <Cite id={`life.lx.${sex}`} /></p>
    </div>
  );
}

export interface PlayProps { seed: number; basis: Basis; name: string; facts: BirthFacts; onEnd: (life: Life, log: LogLine[]) => void }

export function PlayView({ seed, basis, name, facts, onEnd }: PlayProps) {
  const gen = useRef<ReturnType<typeof lifeRun> | null>(null);
  const [rows, setRows] = useState<YearRow[]>([]);
  const [log, setLog] = useState<UiLine[]>([]);
  const [decision, setDecision] = useState<{ id: DecisionId; age: number; default: boolean } | null>(null);
  const [pending, setPending] = useState<{ kind: "event"; age: number; event: LifeEvent; ctx: Ctx } | { kind: "notice"; age: number; job: Job; income: number } | null>(null);
  const [speed, setSpeed] = useState(8);
  const [paused, setPaused] = useState(false);
  const [auto, setAuto] = useState(false);
  const [ff, setFf] = useState(false); // 다음 결정까지 최대 속도
  const [skip, setSkip] = useState(0); // Enter: 한 해 즉시 넘기기
  const [folded, setFolded] = useState(false); // 결정 창을 잠깐 내려 둠
  const [industry, setIndustry] = useState<string | undefined>(undefined); // 첫 직장 업종(합격 통지서에서)
  const [shown, setShown] = useState(0); // 인생 기록에서 화면에 나온 줄 수(한 줄씩 차례로)
  const reduced = useReducedMotion();
  const rowsRef = useRef<YearRow[]>([]);
  const focusKeyRef = useRef<string | undefined>(undefined);
  const [focusKey, setFocusKey] = useState<string | undefined>(undefined);
  const peers = useMemo(() => sameDay(seed, { basis }), [seed, basis]);
  const logRef = useRef<UiLine[]>([]);

  const [curRegion, setCurRegion] = useState(facts.region);
  const blockedRef = useRef(false);
  const advance = useCallback(
    (answer?: boolean | number) => {
      if (!gen.current) gen.current = lifeRun(seed, { basis, interactive: true, focus: () => focusFor(focusKeyRef.current, rowsRef.current.length) });
      const r = gen.current.next(answer);
      if (r.done) { onEnd(r.value, logRef.current); return; }
      if (r.value.kind !== "year") { blockedRef.current = true; setFf(false); setFolded(false); }
      if (r.value.kind === "event") { setPending({ kind: "event", age: r.value.age, event: r.value.event, ctx: r.value.ctx }); return; }
      if (r.value.kind === "notice") { setIndustry(r.value.job.industry); setPending({ kind: "notice", age: r.value.age, job: r.value.job, income: r.value.income }); return; }
      if (r.value.kind === "decision") { setDecision({ id: r.value.id, age: r.value.age, default: r.value.default }); return; }
      const row = r.value.row;
      setCurRegion(r.value.life.region);
      const prev = rowsRef.current[rowsRef.current.length - 1] ?? null;
      const hadJob = rowsRef.current.some((x) => x.status === "job" || x.status === "selfemp");
      rowsRef.current = [...rowsRef.current, row];
      setRows(rowsRef.current);
      const lines = narrate(prev, row, hadJob);
      if (lines.length) { logRef.current = [...logRef.current, ...lines]; setLog(logRef.current); }
    },
    [seed, basis, onEnd],
  );

  // 시간이 흐른다: 결정 창·사건 카드가 떠 있으면 엔진이 서 있다(YearClock도 멈춘다)
  const blocked = !!(decision || pending);
  const onYear = useCallback(() => { if (!blockedRef.current) advance(); }, [advance]);

  const addPick = (age: number, label: string) => {
    logRef.current = [...logRef.current, { age, text: `▸ 선택: ${label}`, tone: "plain", pick: true }];
    setLog(logRef.current);
  };
  const pick = (v: boolean) => {
    if (decision) addPick(decision.age, (() => { const t = decisionText(decision.id, decision.age, facts); return v ? t.yes : t.no; })());
    blockedRef.current = false; setDecision(null); advance(v);
  };
  const resume = (v?: number) => {
    if (pending?.kind === "event" && v !== undefined) addPick(pending.age, pending.event.options[v].label);
    blockedRef.current = false; setPending(null); advance(v);
  };
  const cur = rows[rows.length - 1];
  const age = cur?.age ?? 0;
  const workYears = workYearsOf(rows);
  const standing = cur ? { status: cur.status, age, workYears, industry } : { status: "baby" as const, age: 0, workYears: 0 };
  // 연도 머리줄: 나이 -> "사원 · 제조업 · 1년 차"
  const heads = useMemo(() => {
    const h: Record<number, string> = {};
    let w = 0;
    for (const x of rows) { if (x.status === "job") w += 1; h[x.age] = standingLong({ status: x.status, age: x.age, workYears: w, industry }); }
    return h;
  }, [rows, industry]);
  // 이야기 줄은 한 줄씩 차례로(16배속·달리기·움직임 줄이기면 한꺼번에)
  const instant = isInstantReveal(speed, ff, reduced);
  const visible = visibleCount(shown, log.length, instant);
  useEffect(() => {
    if (!instant && visible >= log.length) return;
    const id = setTimeout(() => setShown(instant ? log.length : visible + 1), instant ? 0 : revealDelay(speed));
    return () => clearTimeout(id);
  }, [instant, visible, log.length, speed]);
  const le = facts.lifeExpectancy.mine;
  const dText = decision ? decisionText(decision.id, decision.age, facts) : null;
  const eventMajor = pending?.kind === "event" && (pending.event.major ?? MAJOR_EVENTS.has(pending.event.id));
  const noAuto = !autoAllowed(auto, !!decision || !!eventMajor || pending?.kind === "notice"); // 큰 갈림길·결정·합격 통지서는 자동 없음
  const modalTitle = decision ? dText!.title : pending?.kind === "event" ? pending.event.title : pending?.kind === "notice" ? "합격 통지서" : "";
  const isModal = !!decision || !!pending;

  // 키보드: Space 멈춤/계속 · 1~4 선택 · Enter 다음(접힌 결정은 펼치기, 아니면 한 해 넘기기)
  const keyApi = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    blockedRef.current = blocked;
    keyApi.current = (e) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[1-4]$/.test(e.key)) {
        if (isModal && folded) return;
        const i = Number(e.key) - 1;
        if (decision && i < 2) { e.preventDefault(); pick(i === 0); }
        else if (pending?.kind === "event" && i < pending.event.options.length) { e.preventDefault(); resume(i); }
        return;
      }
      if (t?.tagName === "BUTTON") return; // 버튼에 초점이 있으면 Space·Enter는 그 버튼 몫
      if (e.key === " ") { e.preventDefault(); setPaused((p) => !p); }
      else if (e.key === "Enter") {
        e.preventDefault();
        if (blocked) { if (isModal) setFolded(false); }
        else setSkip((s) => s + 1);
      }
    };
  });
  useEffect(() => {
    const h = (e: KeyboardEvent) => keyApi.current(e);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-4">
      <div className="z-10 mb-4 flex flex-wrap items-center gap-2 rounded-md border border-rule bg-paper/95 px-3 py-2 backdrop-blur lg:sticky lg:top-0" role="toolbar" aria-label="진행 조절">
        <button type="button" className={`${TB} border-2 border-[#1a1f26] bg-sign px-3 font-bold text-[#1a1f26]`} onClick={() => setPaused((p) => !p)} aria-pressed={paused} aria-label={paused ? "시간 이어서 흐르기" : "시간 멈춤"}>{paused ? "▶ 이어서" : "❚❚ 멈춤"}</button>
        <div className="flex gap-1" role="group" aria-label="배속">
          {SPEEDS.map((s) => (
            <button key={s} type="button" onClick={() => setSpeed(s)} aria-pressed={speed === s} aria-label={`${s}배속`} className={`${TB} min-w-11 px-2 font-bold ${speed === s ? "bg-office text-white dark:text-[#0d0f13]" : "border border-rule"}`}>{s}×</button>
          ))}
        </div>
        <button type="button" onClick={() => { setFf(true); setPaused(false); }} disabled={ff} aria-label="다음 결정이나 사건이 나올 때까지 최대 속도로 흘리기" className={`${TB} border-2 border-[#1a1f26] bg-sheet px-3 font-bold disabled:opacity-60`} title="다음 결정이나 사건이 나올 때까지 최대 속도로 흘려요">{ff ? "달리는 중…" : "다음 결정까지 »"}</button>
        <button type="button" onClick={() => setAuto((a) => !a)} aria-pressed={auto} aria-label={`자동 결정 ${auto ? "켜짐" : "꺼짐"}. 켜 두면 일반 사건이 12초 뒤 기본 선택으로 정해져요. 큰 갈림길은 늘 직접 고릅니다`} title="켜 두면 일반 사건이 12초 뒤 기본 선택으로 정해져요. 큰 갈림길은 늘 직접 고릅니다" className={`${TB} border-2 px-3 font-bold ${auto ? "border-open bg-open text-white dark:text-[#0d0f13]" : "border-rule bg-sheet text-ink-2"}`}>자동 결정 {auto ? "ON" : "OFF"}</button>
        <details className="relative">
          <summary aria-label="키보드 안내 열기" className={`${TB} grid min-w-11 cursor-pointer list-none place-items-center border border-rule font-bold text-ink-2 [&::-webkit-details-marker]:hidden`}>?</summary>
          <div className="absolute left-0 top-full z-20 mt-1 w-56 rounded-md border-2 border-[#1a1f26] bg-sheet p-3 text-sm leading-relaxed shadow-[3px_3px_0_#1a1f26]">
            <p className="mb-1 font-bold">키보드</p>
            <ul className="flex flex-col gap-0.5 text-ink-2">
              <li><kbd className="font-mono font-bold text-ink">1~4</kbd> 선택지 고르기</li>
              <li><kbd className="font-mono font-bold text-ink">Space</kbd> 멈춤 / 이어서</li>
              <li><kbd className="font-mono font-bold text-ink">Enter</kbd> 한 해 넘기기 · 접힌 결정 펼치기</li>
            </ul>
          </div>
        </details>
        <div className="flex min-w-[180px] basis-full items-center gap-2 lg:ml-auto lg:basis-[260px]">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-rule" role="progressbar" aria-label="인생 진행" aria-valuemin={0} aria-valuemax={Math.round(le)} aria-valuenow={Math.min(age, Math.round(le))}>
            <div className="h-full bg-seal" style={{ width: `${Math.min(100, (age / le) * 100)}%` }} />
          </div>
          <span className="whitespace-nowrap font-mono text-sm font-bold">{age}세 <span className="font-normal text-ink-2">/ 기대 {le.toFixed(0)}세</span></span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[250px_minmax(0,1fr)_310px]">
        {/* 모바일: 열을 풀어(contents) order로 장면 → 초점 → 기록 → 상태 → 지도·곡선·같은 날 4명 → 사람 카드 */}
        <div className="contents lg:order-1 lg:flex lg:flex-col lg:gap-3">
          <Panel className="order-[90] lg:order-none">
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="min-w-0"><p className="break-words text-lg font-bold">{name}</p><p className="text-[15px] text-ink-2">{standingShort(standing)} · {age}세</p></div>
              <PixelAvatar stage={stageOf(age)} sex={facts.sex} seed={seed} outfit={cur ? OUTFIT[cur.status] : undefined} size={72} />
            </div>
            <p className="text-[15px] text-ink-2">{facts.region} · {facts.sex === "male" ? "남" : "여"} · {HOME_NAME[facts.home]}</p>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-[15px]">
              <Info k="지금" v={cur ? STATUS_NAME[cur.status] : "—"} />
              <Info k="혼인" v={cur ? { single: "미혼", married: "결혼", divorced: "이혼", widowed: "사별" }[cur.marital] : "—"} />
              <Info k="자녀" v={`${cur?.children ?? 0}명`} />
              <Info k="내 집" v={cur?.owner ? "있음" : "없음"} />
              <Info k="월 소득" v={cur && cur.income > 0 ? formatMan(cur.income) : "—"} />
              <Info k="가구 자산" v={cur && cur.assets > 0 ? formatMan(cur.assets) : "—"} />
            </dl>
            <p className="mt-2 text-[13px] text-ink-2">소득·자산은 같은 나이 한국인의 분포에서 이 사람의 위치로 뽑은 값입니다.</p>
          </Panel>
          {cur && (
            <Panel title="상태" className="order-[40] lg:order-none">
              <div className="grid grid-cols-2 gap-2">
                <Meter label={STATE_LABEL.health} value={cur.state.health} />
                <Meter label={STATE_LABEL.mind} value={cur.state.mind} />
                <Meter label={STATE_LABEL.skill} value={cur.state.skill} />
                <Meter label={STATE_LABEL.bond} value={cur.state.bond} />
              </div>
              <p className="mt-2 text-[13px] text-ink-2">막대는 사건 선택의 결과를 보여 줍니다. 소득·사망 위험은 선택지에 ‘결과’로 적힌 것만 바꿉니다.</p>
            </Panel>
          )}
        </div>

        <div className="contents lg:order-2 lg:flex lg:min-w-0 lg:flex-col lg:gap-3">
          <div className="order-[5] lg:order-none"><StandingBar age={age} standing={standingLong(standing)} income={cur?.income ?? 0} assets={cur?.assets ?? 0} /></div>
          <Doc title="인생 기록" className="order-[10] min-w-0 lg:order-none"><LifeLog log={log} visible={visible} heads={heads} /></Doc>
          <div className="order-[11] lg:order-none"><YearClock running={!paused && !blocked} ms={ff ? 250 : YEAR_MS / speed} age={age} skip={skip} onYear={onYear} /></div>
          <div className="order-[20] lg:order-none"><FocusPanel age={age} value={focusKey} onChange={(k) => { focusKeyRef.current = k; setFocusKey(k); }} /></div>
        </div>

        <div className="contents lg:order-3 lg:flex lg:flex-col lg:gap-3">
          <div className="order-[45] lg:order-none"><SceneSlot age={age} cur={cur} facts={facts} seed={seed} /></div>
          <Panel title="내 동네" className="order-[52] lg:order-none">
            <details>
              <summary className="cursor-pointer text-sm font-bold">{curRegion}{curRegion !== facts.region ? ` (태어난 곳: ${facts.region})` : ""} · 고향 카드 보기</summary>
              <div className="mt-2"><HometownCard region={curRegion} birthRegion={facts.region} /></div>
            </details>
          </Panel>
          <Panel title="인생 지도" className="order-[50] lg:order-none"><LifeMap rows={rows} expect={le} /></Panel>
          <Panel title="생존 곡선" className="order-[51] lg:order-none"><SurvivalChart sex={facts.sex} age={age} /></Panel>
          <Panel title="같은 날 태어난 4명" className="order-[52] lg:order-none">
            <ul className="flex flex-col gap-2 text-sm">
              {peers.map((p) => {
                const r = p.life.rows[age];
                return (
                  <li key={p.life.seed} className="rounded bg-sheet-2 px-2 py-1.5">
                    <p className="font-bold">{p.name} <span className="text-[13px] font-normal text-ink-2">{p.life.region} · {p.life.sex === "male" ? "남" : "여"}</span></p>
                    <p className="text-[13px] text-ink-2">{r ? `${STATUS_NAME[r.status]} · ${{ single: "미혼", married: "결혼", divorced: "이혼", widowed: "사별" }[r.marital]}${r.children ? ` · 자녀 ${r.children}` : ""}` : `† ${p.life.deathAge}세 · ${p.life.cause}`}</p>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-[13px] text-ink-2">같은 해, 다른 동네와 형편에서 태어나 같은 통계로 살아가는 사람들입니다.</p>
          </Panel>
        </div>
      </div>

      {isModal && folded && <FoldStrip title={modalTitle} onOpen={() => setFolded(false)} />}
      {!folded && pending?.kind === "event" && (
        <ChoiceModal key={`ev-${pending.age}-${pending.event.id}`} kicker={eventMajor ? `중대 결정 · ${pending.age}세` : `${pending.age}세의 한 해`} title={pending.event.title} body={pending.event.body} note={pending.event.note?.(pending.ctx)} options={eventOptions(pending.event)} defIndex={pending.event.def} auto={!noAuto} onPick={resume} onFold={() => setFolded(true)} />
      )}
      {pending?.kind === "notice" && !folded && <NoticeModal key="notice" age={pending.age} job={pending.job} income={pending.income} onOk={() => resume()} onFold={() => setFolded(true)} />}
      {decision && dText && !folded && (
        <ChoiceModal key={`${decision.id}-${decision.age}`} kicker={`중대 결정 · ${decision.age}세`} title={dText.title} body={dText.body} note={dText.note} options={[{ label: dText.yes }, { label: dText.no }]} defIndex={decision.default ? 0 : 1} auto={false} onPick={(i) => pick(i === 0)} onFold={() => setFolded(true)} />
      )}
    </div>
  );
}

function eventOptions(e: LifeEvent): ChoiceOption[] {
  return e.options.map((o) => ({ label: o.label, fx: o.fx, out: outText(o) || undefined, hint: o.hint ? `${o.hint.text} · ${cite(o.hint.id).source.split("·")[0].trim()} · ${cite(o.hint.id).year}` : undefined }));
}

function Info({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded bg-sheet-2 px-2 py-1.5"><dt className="text-[13px] text-ink-2">{k}</dt><dd className="font-bold">{v}</dd></div>
  );
}
