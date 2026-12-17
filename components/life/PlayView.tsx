"use client";
// 게임 화면: 왼쪽 사람·가족·돈 / 가운데 올해와 인생 기록 / 오른쪽 인생 지도·생존 곡선 (docs/LIFE-PLAN.md 4·6절)
import { causeLabel } from "@/lib/life/cause";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chevron, Cite, Meter, Panel } from "@/components/ui";
import { STATE_HELP } from "@/lib/life/stateFx";
import { cite, num, share } from "@/lib/engine/data";
import { sameDay } from "@/lib/life/cohort";
import { LE } from "@/lib/life/tables";
import { INVEST_WAYS, investTo, shapeFx, type Ctx, type LifeEvent } from "@/lib/life/events";
import { BIRTH_YEAR, HOME_NAME, QUINTILE_NAME, parentJobOf, parentsOf, religionOf, survivalCurve, type BirthFacts } from "@/lib/life/facts";
import { formatMan, narrate, storyLine, statusOf, type LogLine } from "@/lib/life/narrate";
import { belongOf } from "@/lib/life/belong";
import { peopleOfTies, tieHint, tieLabel } from "@/lib/life/ties";
import { replayRecorder, type Replay } from "@/lib/life/replay";
import { lifeRun, type Answer, type DecisionId, type Job, type Life, type Status, type YearRow } from "@/lib/life/simulate";
import { stageOf, type Outfit } from "@/lib/art/avatar";
import { HometownCard } from "./HometownCard";
import { PixelAvatar } from "./PixelAvatar";
import { StageScene } from "./StageScene";
import type { Basis } from "./BirthStages";
import { ChoiceModal, FoldStrip, NoticeModal, outText, type ChoiceOption } from "./Modals";
import { LifeLog, type UiLine } from "./LifeLog";
import { YearClock } from "./YearClock";
import { StandingBar } from "./play/StandingBar";
import { occOf } from "@/lib/life/occupation";
import { useReducedMotion } from "./play/useReducedMotion";
import { autoAllowed, digitAction, yearSum, isInstantReveal, linesAtProgress, mapCells, standingLong, SPEEDS, visibleCount, workYearsOf, workLines, STATE_LABEL } from "./play/pure";

const TB = "min-h-10 rounded text-sm lg:min-h-0 lg:py-1"; // 툴바 버튼 공통: 모바일 터치 44px
const YEAR_MS = 28000; // 1배속에서 1년 ≈ 28초(80억분의 1 기준)

export const STATUS_COLOR: Record<Status, string> = {
  baby: "#CFE3F2", school: "#9FC4DE", college: "#7A5AA6", military: "#4A6B3B", job: "#24406B",
  selfemp: "#F2B630", seeking: "#C2362B", prep: "#9FA7B3", leave: "#E8A99B", home: "#F0C9A0", rest: "#C9C4D6", retired: "#B9B2A0",
};

interface DecisionText { title: string; body: string; yes: string; no: string; note?: { text: string; id: string } }
function decisionText(id: DecisionId, age: number, facts: BirthFacts): DecisionText {
  switch (id) {
    case "college":
      return { title: "대학에 갈까요?", body: `${age}세, 고등학교 졸업이 다가옵니다. 대학에 가면 4년을 더 공부하고 늦게 일을 시작합니다.${facts.sex === "male" ? " 군 복무도 이 무렵에 합니다." : ""}`, yes: "대학에 간다", no: "바로 일을 시작한다", note: { text: `고등학교 졸업자의 ${share("school.college_rate", "2024")}%가 바로 대학에 갑니다(2024년)`, id: "school.college_rate" } };
    case "child":
      return { title: "아이를 맞을까요?", body: `${age}세, 아이를 가질 수 있는 때가 왔습니다. 아이가 생기면 돈과 시간이 많이 듭니다.`, yes: "아이를 맞는다", no: "아직은 아니다", note: { text: `합계출산율은 ${num("region.tfr.national")}명으로 세계에서 가장 낮은 수준입니다`, id: "region.tfr.national" } };
  }
}

/** 큰 갈림길(사건 id). 모든 선택은 가운데 팝업이고, 큰 갈림길·갈림길 결정·합격 통지서는 자동으로 정해지지 않는다 */
const MAJOR_EVENTS = new Set(["track", "startup", "shop_kind", "retire", "home", "csat", "major", "grad"]);

const OUTFIT: Partial<Record<Status, Outfit>> = { school: "uniform", military: "military", job: "work", selfemp: "apron" };

/** 가운데 장면: 나이·처지·가족에 따라 집, 학교, 캠퍼스·군부대, 일터, 가족, 노년의 집으로 바뀐다 */
const PET_SCENE: Record<string, "dog" | "cat" | "bird" | "rabbit" | "fish"> = { 강아지: "dog", 고양이: "cat", 앵무새: "bird", 토끼: "rabbit", 물고기: "fish" };
function SceneSlot({ age, cur, facts, seed, rows }: { age: number; cur: YearRow | undefined; facts: BirthFacts; seed: number; rows: YearRow[] }) {
  const fam = facts.family;
  const bp = useMemo(() => belongOf(rows, undefined, seed).pet, [rows, seed]);
  const pet = bp && bp.goneAt === undefined && bp.kind ? PET_SCENE[bp.kind] : undefined;
  const siblings = Math.min(3, facts.older.length + (fam.youngerAt !== null && age >= fam.youngerAt ? 1 : 0));
  // 돌아가신 부모는 그림에서 뺀다(2026-11-18 7차 3번)
  const ps = parentsOf(seed, facts.sex, facts.parents.motherAge, facts.parents.fatherAge, facts.custom?.name);
  const parents = ps.filter((p) => p.ageAtBirth + age < p.deathAge).length;
  return (
    <StageScene
      input={{ age, status: cur?.status ?? "baby", marital: cur?.marital ?? "single", children: cur?.children ?? 0, ownerHome: cur?.owner ?? false, siblings, parents, sex: facts.sex, pet }}
      seed={seed}
      home={facts.home}
      caption={`${facts.region} · ${HOME_NAME[facts.home]} · ${age}세${cur ? ` · ${statusOf(cur)}` : ""}`}
    />
  );
}

/** 가족 칸(2026-11-05 사용자: 같은 날 태어난 4명보다 중요): 부모, 형제자매, 배우자, 아이의 이름과 나이 */
function FamilyPanel({ age, rows, facts, seed }: { age: number; rows: YearRow[]; facts: BirthFacts; seed: number }) {
  const parents = useMemo(() => parentsOf(seed, facts.sex, facts.parents.motherAge, facts.parents.fatherAge, facts.custom?.name), [seed, facts]);
  const cur = rows[rows.length - 1];
  const fam = facts.family;
  const younger = fam.youngerAt !== null && age >= fam.youngerAt ? { term: fam.youngerSex === "male" ? "남동생" : "여동생", name: fam.youngerName, age: age - fam.youngerAt } : null;
  let wedYears = 0;
  for (let i = rows.length - 1; i >= 0 && rows[i].marital === "married"; i--) wedYears++;
  const kids = rows.filter((r) => r.kid).map((r) => ({ ...r.kid!, age: age - r.age }));
  // 사이 한 마디(2026-11-05 사용자: 80억분의 1처럼). 관계 능력치 하나로 정한다
  const bond = cur?.state.bond ?? 50;
  const rel = bond >= 60 ? "가까운 사이" : bond >= 35 ? "무난한 사이" : "서먹한 사이";
  // 가족 깊이 M4(2026-12-08): 엔진이 사람마다 따로 센 사이가 있으면 그것을 쓴다
  const relOf = (key: string) => (cur?.ties?.[key] !== undefined ? tieLabel(cur.ties[key]) : rel);
  const bl = useMemo(() => belongOf(rows, undefined, seed), [rows, seed]);
  const FR = { met: "알게 된 사이", close: "친해진 사이", best: "단짝", drift: "멀어진 사이" } as const;
  // 함께한 사람(2026-11-17 C): 엔진이 정해 둔 이름, 나이, 직업. 헤어지거나 떠난 사람은 흐리게 줄을 긋는다
  const ppl = cur?.people ?? [];
  const lovers = ppl.filter((p) => p.rel === "연인");
  const loverYears = (n: string) => { let k = 0; for (let i = rows.length - 1; i >= 0 && rows[i].who?.연인 === n; i--) k++; return Math.max(1, k); };
  const lifeItems: { who: string; name?: string; v: string; gone?: boolean }[] = [
    ...lovers.filter((p) => !p.gone).map((p) => ({ who: "연인", name: p.name, v: `${p.age}세 · ${p.job} · ${loverYears(p.name.slice(1))}년째` })),
    ...(lovers.length === 0 && bl.lover ? [{ who: "연인", v: `${age - bl.lover.since + 1}년째` }] : []),
    ...lovers.filter((p) => p.gone).map((p) => ({ who: "옛 연인", name: p.name, v: `${p.age}세 · ${p.gone}`, gone: true })),
    ...(bl.friend ? [{ who: "친구", name: bl.friend.name, v: `${age}세 · ${FR[bl.friend.stage]}`, gone: bl.friend.stage === "drift" }] : []),
    ...ppl.filter((p) => p.rel === "상사" || p.rel === "선배").map((p) => ({ who: p.rel === "상사" ? `상사(${p.job})` : "일터 선배", name: p.name, v: `${p.age}세${p.gone ? ` · ${p.gone}` : ""}`, gone: !!p.gone })),
    ...ppl.filter((p) => p.rel === "동기" || p.rel === "전우").map((p) => ({ who: p.rel === "동기" ? "입사 동기" : "군대 동기", name: p.name, v: `${p.age}세` })),    ...(bl.pet ? [{ who: "반려동물", name: bl.pet.name, v: bl.pet.goneAt !== undefined ? `${bl.pet.goneAt}세에 떠남` : `${age - bl.pet.since + 1}년째`, gone: bl.pet.goneAt !== undefined }] : []),
    ...bl.hobbies.map((h) => ({ who: "취미", name: h.name, v: `Lv.${h.lv}` })),
    ...(bl.items.length ? [{ who: "가진 것", v: bl.items.map((t) => t.name).join(", ") }] : []),
  ];
  const items: { who: string; name?: string; v: string; gone?: boolean; rel?: string }[] = [
    ...parents.map((p) => {
      const pa = p.ageAtBirth + age;
      return pa >= p.deathAge ? { who: p.role, name: p.name, v: `${p.deathAge}세에 떠남`, gone: true } : { who: p.role, name: p.name, v: `${pa}세 · ${parentJobOf(seed, fam, p.role, pa)}`, rel: relOf(p.role === "어머니" ? "엄마" : "아빠") };
    }),
    ...facts.older.map((s) => ({ who: s.term, name: s.name, v: `${s.age + age}세`, rel: relOf("sib:" + s.name) })),
    ...(younger ? [{ who: younger.term, name: younger.name, v: `${younger.age}세`, rel: relOf("sib:" + younger.name) }] : []),
    ...(cur?.spouse ? [{ who: facts.sex === "male" ? "아내" : "남편", name: cur.spouse.name, v: `${cur.spouse.age}세 · 결혼 ${wedYears}년 차`, rel: relOf("배우자") }] : ppl.length === 0 && cur?.marital === "divorced" ? [{ who: "배우자", v: "이혼, 연락 끊김" }] : ppl.length === 0 && cur?.marital === "widowed" ? [{ who: "배우자", v: "사별", gone: true }] : []),
    ...ppl.filter((p) => p.rel === "배우자" && p.gone).map((p) => ({ who: "전 배우자", name: p.name, v: p.gone === "사별" ? "사별" : "이혼, 연락 끊김", gone: true })),
    ...kids.map((k) => ({ who: `${["첫째", "둘째", "셋째"][k.order - 1] ?? `${k.order}째`} ${k.sex === "male" ? "아들" : "딸"}`, name: k.name, v: `${k.age}세${k.age < 27 ? " · 함께 삶" : ""}`, rel: relOf("kid:" + k.name.slice(1)) })),
    ...lifeItems,
  ];
  return (
    <Panel title="가족과 삶">
      <ul className="flex flex-col gap-1.5 text-sm">
        {items.map((x, i) => (
          <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-2 rounded bg-sheet-2 px-2 py-1.5">
            <span className="min-w-0"><span className="text-[13px] text-ink-2">{x.who}</span>{x.name && <b className={`ml-1.5 ${x.gone ? "text-ink-2 line-through" : ""}`}>{x.name}</b>}</span>
            <span className={`shrink-0 text-[13px] ${x.gone ? "text-ink-2" : "font-bold"}`}>{x.v}</span>
            {x.rel && age >= 3 && <span className={`basis-full text-[12px] ${x.rel === "가까운 사이" || x.rel === "각별한 사이" ? "text-open" : "text-ink-2"}`}>{x.rel}</span>}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** 칸 글자가 흰색이어야 읽히는 진한 배경 */
const DARK_CELL = new Set<Status>(["college", "military", "job", "seeking"]);
/** 학교 단계별 칸 색(초 옅게, 중 중간, 고 진하게) */
const SCHOOL_SHADE = ["#BFD9EC", "#9FC4DE", "#6F9FC6"];

function LifeMap({ rows, total }: { rows: YearRow[]; total: number }) {
  const n = Math.max(total, rows.length);
  const cells = Array.from({ length: n }, (_, i) => rows[i]);
  const marks = useMemo(() => mapCells(rows), [rows]);
  return (
    <div>
      <div className="grid grid-cols-10 gap-[3px]" role="img" aria-label={`인생 지도: 한 칸이 1년, 지금까지 ${rows.length}칸`}>
        {cells.map((r, i) => {
          const m = marks[i];
          const now = i === rows.length - 1;
          const bg = r ? (r.status === "school" && m?.school !== undefined ? SCHOOL_SHADE[m.school] : STATUS_COLOR[r.status]) : "transparent";
          return (
            <div key={i} title={r ? `${r.age}세 ${statusOf(r)}${m?.marks.length ? ` · ${m.marks.join(" ")}` : ""}` : `${i}세`} className={`relative grid aspect-square place-items-center rounded-[3px] text-[12px] font-bold leading-none ${r && DARK_CELL.has(r.status) ? "text-white" : "text-[#1a1f26]"}`}
              style={{ background: bg, border: now ? "2px solid var(--ink)" : "1px solid var(--rule)" }}>
              {m?.char ?? null}
              {m?.marks.length ? <span className="absolute -bottom-[3px] -right-[3px] rounded-sm bg-[#1a1f26] px-[2px] text-[8px] leading-[10px] text-white">{m.marks.join("")}</span> : null}
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-[11px] leading-snug text-ink-2">초 중 고 학교, 대 대학, 군 군대, 준 취업 준비, 직 직장(회사를 옮긴 해도), 구 구직, 자 가게, 휴 휴직, 은 은퇴. 모서리 표시는 혼 결혼, 아 아이, 집 내 집 마련.</p>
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

export interface PlayProps { seed: number; basis: Basis; name: string; facts: BirthFacts; onEnd: (life: Life, log: LogLine[], replay: Replay) => void }

export function PlayView({ seed, basis, name, facts, onEnd }: PlayProps) {
  const gen = useRef<ReturnType<typeof lifeRun> | null>(null);
  const [rows, setRows] = useState<YearRow[]>([]);
  const [log, setLog] = useState<UiLine[]>([]);
  const [decision, setDecision] = useState<{ id: DecisionId; age: number; default: boolean } | null>(null);
  const [pending, setPending] = useState<{ kind: "event"; age: number; event: LifeEvent; ctx: Ctx } | { kind: "notice"; age: number; job: Job; income: number } | null>(null);
  const [speed, setSpeed] = useState(1); // 게임을 시작하면 언제나 1배속
  const [paused, setPaused] = useState(false);
  const [auto, setAuto] = useState(false);
  const [ff, setFf] = useState(false); // 다음 결정까지 최대 속도
  const [skip, setSkip] = useState(0); // Enter: 한 해 즉시 넘기기
  const [folded, setFolded] = useState(false); // 결정 창을 잠깐 내려 둠
  const [industry, setIndustry] = useState<string | undefined>(undefined); // 첫 직장 업종(합격 통지서에서)
  const [shown, setShown] = useState(0); // 인생 기록에서 화면에 나온 줄 수(이번 해 게이지가 찬 만큼)
  const baseRef = useRef(0); // 이번 해 이야기가 시작되는 줄 번호
  const nRef = useRef(0); // 이번 해 이야기 줄 수
  const reduced = useReducedMotion();
  const rowsRef = useRef<YearRow[]>([]);
  const leadIdx = useRef(new Map<string, number>()); // 결정 창 앞에 먼저 보인 줄: 한 해가 닫힐 때 같은 줄을 다시 넣지 않고 그 자리를 최종 줄로 바꾼다
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);
  const resShown = useRef(new Set<string>()); // 고른 직후 기록에 먼저 넣은 결과 줄(한 해가 끝날 때 다시 넣지 않는다)
  const peers = useMemo(() => sameDay(seed, { basis }), [seed, basis]);
  const logRef = useRef<UiLine[]>([]);
  const [names, setNames] = useState<string[]>([]); // 아는 사람 이름(인생 기록에서 굵게)

  // 굴리는 법 바꾸기 버튼(2026-11-17 D5): 고른 번호를 엔진이 다음 해에 한 번 가져간다
  const investReq = useRef<number | undefined>(undefined);
  const rec = useRef(replayRecorder()); // 한마디를 남길 때 서버가 이 판을 다시 굴려 보도록 답을 적어 둔다
  const [investOpen, setInvestOpen] = useState(false);
  const [curRegion, setCurRegion] = useState(facts.region);
  const blockedRef = useRef(false);
  const advanceRef = useRef<(answer?: Answer) => void>(() => {});
  const advance = useCallback(
    (answer?: Answer) => {
      if (!gen.current) gen.current = lifeRun(seed, { basis, interactive: true, custom: facts.custom, investPick: () => { const v = investReq.current; investReq.current = undefined; rec.current.invest(v); return v; } });
      rec.current.answer(answer);
      const r = gen.current.next(answer);
      if (r.done) { onEnd(r.value, logRef.current, rec.current.data); return; }
      if (r.value.kind === "result") {
        // 고른 결과는 창 없이 인생 기록에 바로 보인다(2026-11-05 사용자)
        const l = storyLine(r.value.age, r.value.line);
        resShown.current.add(`${l.age}|${l.text}`);
        logRef.current = [...logRef.current, l];
        setLog(logRef.current);
        baseRef.current = logRef.current.length; nRef.current = 0;
        setShown(logRef.current.length);
        advanceRef.current();
        return;
      }
      if (r.value.kind !== "year") { blockedRef.current = true; setFf(false); setFolded(false); }
      if (r.value.kind === "event") {
        const ev = r.value;
        const show = () => setPending({ kind: "event", age: ev.age, event: ev.event, ctx: ev.ctx });
        const fresh = (ev.lead ?? []).map((x) => storyLine(ev.age, x)).filter((l) => !leadIdx.current.has(`${l.age}|${l.text}`) && !resShown.current.has(`${l.age}|${l.text}`));
        if (!fresh.length) { show(); return; }
        // 결정 앞 이야기 줄을 먼저 한 줄씩 흘린 뒤 창을 띄운다(2026-12-17 사용자: 창이 늘 해 첫머리에 뜬다)
        const start = logRef.current.length;
        fresh.forEach((l, i) => leadIdx.current.set(`${l.age}|${l.text}`, start + i));
        logRef.current = [...logRef.current, ...fresh]; setLog(logRef.current);
        baseRef.current = logRef.current.length; nRef.current = 0;
        const gap = isInstantReveal(ff, reduced) ? 0 : Math.round(700 / speed);
        fresh.forEach((_, i) => { timers.current.push(setTimeout(() => setShown((c) => Math.max(c, start + i + 1)), gap * i)); });
        timers.current.push(setTimeout(() => { setShown((c) => Math.max(c, logRef.current.length)); show(); }, gap * fresh.length + (gap ? 500 : 0)));
        return;
      }
      if (r.value.kind === "notice") { setIndustry(r.value.job.name ? `${r.value.job.name}(${r.value.job.industry})` : r.value.job.industry); setPending({ kind: "notice", age: r.value.age, job: r.value.job, income: r.value.income }); return; }
      if (r.value.kind === "decision") { setDecision({ id: r.value.id, age: r.value.age, default: r.value.default }); return; }
      const row = r.value.row;
      setCurRegion(r.value.life.region);
      setNames(r.value.life.names);
      const prev = rowsRef.current[rowsRef.current.length - 1] ?? null;
      const hadJob = rowsRef.current.some((x) => x.status === "job" || x.status === "selfemp");
      rowsRef.current = [...rowsRef.current, row];
      setRows(rowsRef.current);
      let patched = false;
      const lines = narrate(prev, row, hadJob).filter((l) => {
        const k = `${l.age}|${l.text}`;
        if (resShown.current.delete(k)) return false;
        const i = leadIdx.current.get(k);
        if (i === undefined) return true;
        leadIdx.current.delete(k); // 먼저 보인 줄은 칩과 근거를 갖춘 최종 줄로 바꾼다
        if (!patched) { logRef.current = [...logRef.current]; patched = true; }
        logRef.current[i] = l;
        return false;
      });
      if (patched) setLog(logRef.current);
      baseRef.current = logRef.current.length; // 앞 해 이야기는 모두 보여 주고, 이번 해 이야기는 게이지를 따라 나온다
      nRef.current = lines.length;
      setShown((s) => Math.max(s, baseRef.current));
      if (lines.length) { logRef.current = [...logRef.current, ...lines]; setLog(logRef.current); }
    },
    [seed, basis, onEnd, facts.custom, ff, reduced, speed],
  );
  useEffect(() => { advanceRef.current = advance; }, [advance]);

  // 시간이 흐른다: 결정 창·사건 카드가 떠 있으면 엔진이 서 있다(YearClock도 멈춘다)
  const blocked = !!(decision || pending || investOpen);
  const onYear = useCallback(() => { if (!blockedRef.current) advance(); }, [advance]);

  const addPick = (age: number, label: string) => {
    logRef.current = [...logRef.current, { age, text: `결정: ${label}`, tone: "plain", pick: true }];
    setLog(logRef.current);
    baseRef.current = logRef.current.length; nRef.current = 0;
    setShown(logRef.current.length);
  };
  const pick = (v: boolean) => {
    if (decision) addPick(decision.age, (() => { const t = decisionText(decision.id, decision.age, facts); return v ? t.yes : t.no; })());
    blockedRef.current = false; setDecision(null); advance(v);
  };
  const resume = (v?: number, name?: string) => {
    const ev = pending?.kind === "event" ? pending.event : undefined;
    const nm = ev?.nameField && v !== undefined && name !== undefined ? name.trim() : undefined;
    if (ev && v !== undefined) addPick(pending!.age, `${ev.title} → ${ev.options[v].label}${nm ? ` (이름: ${nm})` : ""}`);
    blockedRef.current = false; setPending(null);
    advance(ev?.nameField && v !== undefined ? { i: v, name: nm } : v);
  };
  const cur = rows[rows.length - 1];
  const age = cur?.age ?? 0;
  const workYears = workYearsOf(rows);
  const standing = cur ? { status: cur.status, age, workYears, industry } : { status: "baby" as const, age: 0, workYears: 0 };
  // 연도 머리줄: 나이 -> "사원 · 제조업 · 1년 차"
  const heads = useMemo(() => {
    const h: Record<number, string> = {};
    let w = 0;
    for (const x of rows) {
      if (x.status === "job") w += 1;
      // 직장인 해는 "대리 · 한빛전자 6년 차 · 세후 월 395만"(2026-11-15 A, 랜덤입사게임처럼)
      h[x.age] = x.status === "job" && x.company ? [x.rank ?? "임시직", `${x.company} ${x.tenure}년 차`, x.net ? `세후 월 ${formatMan(x.net)}` : ""].filter(Boolean).join(" · ") : standingLong({ status: x.status, age: x.age, workYears: w, industry });
    }
    return h;
  }, [rows, industry]);
  // 연도 결산 한 줄: 번 돈, 세금과 보험, 쓴 돈, 모은 돈, 불린 돈, 남은 재산(일하는 해만)
  const sums = useMemo(() => {
    const out: Record<number, string> = {};
    for (const x of rows) {
      const t = yearSum(x);
      if (t) out[x.age] = t;
    }
    return out;
  }, [rows]);
  // 이야기 줄은 이번 해 게이지가 찬 만큼만 나온다(달리기·움직임 줄이기면 한꺼번에)
  const instant = isInstantReveal(ff, reduced);
  const visible = visibleCount(shown, log.length, instant);
  const onProgress = useCallback((p: number) => {
    const want = baseRef.current + linesAtProgress(p, nRef.current);
    setShown((s) => (s >= want ? s : want));
  }, []);
  const dText = decision ? decisionText(decision.id, decision.age, facts) : null;
  const eventMajor = pending?.kind === "event" && (pending.event.major ?? MAJOR_EVENTS.has(pending.event.id));
  const noAuto = !autoAllowed(auto, !!decision || !!eventMajor || pending?.kind === "notice"); // 큰 갈림길·결정·합격 통지서는 자동 없음
  const curWay = cur?.investWay ?? INVEST_WAYS[0].label;
  const otherWays = INVEST_WAYS.map((w, idx) => ({ w, idx })).filter((x) => x.w.label !== curWay); // 지금 방식은 고를 수 없게 뺀다(원래 번호는 idx로 지킨다)
  const modalTitle = decision ? dText!.title : pending?.kind === "event" ? pending.event.title : pending?.kind === "notice" ? "합격 통지서" : "";
  const isModal = !!decision || !!pending;

  // 키보드: Space 재생/멈춤 · 1~6 (창이 있으면 선택, 없으면 배속) · Enter 다음(접힌 결정은 펼치기, 아니면 한 해 넘기기)
  const keyApi = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    blockedRef.current = blocked;
    keyApi.current = (e) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const da = digitAction(e.key, { modal: isModal, folded, optionCount: decision ? 2 : pending?.kind === "event" ? pending.event.options.length : 0 });
      if (/^[1-6]$/.test(e.key)) {
        if (!da) return;
        e.preventDefault();
        if (da.kind === "speed") { setSpeed(da.speed); setFf(false); }
        else if (decision) pick(da.index === 0);
        else if (pending?.kind === "event") resume(da.index);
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

  const meters = cur && (
    <div className="grid grid-cols-2 gap-2">
      <Meter label={STATE_LABEL.health} value={cur.state.health} help={STATE_HELP.health} />
      <Meter label={STATE_LABEL.mind} value={cur.state.mind} help={STATE_HELP.mind} />
      <Meter label={STATE_LABEL.skill} value={cur.state.skill} help={STATE_HELP.skill} />
      <Meter label={STATE_LABEL.bond} value={cur.state.bond} help={STATE_HELP.bond} />
    </div>
  );
  // 상태 칸 접기(2026-11-17 D): 기본은 펼침, 접은 것은 이 브라우저에 기억한다
  const [statesOpen, setStatesOpen] = useState(true);
  // 저장값은 브라우저에서만 읽을 수 있어(서버 화면과 어긋나지 않게) 처음 그린 뒤에 반영한다
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { try { if (localStorage.getItem("life.statesOpen") === "0") setStatesOpen(false); } catch {} }, []);
  const toggleStates = () => setStatesOpen((o) => { try { localStorage.setItem("life.statesOpen", o ? "0" : "1"); } catch {} return !o; });

  // 80억분의 1처럼: 페이지 전체에 세로 스크롤 하나, 가운데 칸(컨트롤과 인생 기록)은 화면에 붙어 있고 기록만 안에서 따로 스크롤
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1700px] flex-col px-3 py-3 lg:px-4">
      <div className="grid flex-1 items-start gap-3 lg:grid-cols-[280px_minmax(0,1fr)_300px] xl:grid-cols-[330px_minmax(0,1fr)_370px] 2xl:grid-cols-[380px_minmax(0,1fr)_430px]">
        {/* 왼쪽: 사람·상태·같은 날 4명 (스크롤은 되고 막대만 숨김) */}
        <div className="hidden flex-col gap-3 lg:flex" aria-label="사람과 상태 칸">
          <Panel>
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="min-w-0"><p className="break-words text-lg font-bold">{name}</p></div>
              <PixelAvatar stage={stageOf(age)} sex={facts.sex} seed={seed} outfit={cur ? OUTFIT[cur.status] : undefined} size={64} />
            </div>
            {/* 신원: 태어날 때 정해진 것(3차 플레이 9번). 종교는 집안 설정(통계 비중대로 뽑은 가정) */}
            <dl className="flex flex-col gap-1.5 text-[15px]">
              <Row k="성별" v={facts.sex === "male" ? "남자" : "여자"} />
              <Row k="출생" v={`${BIRTH_YEAR}년 ${facts.month}월`} sub={facts.region} />
              <Row k="사는 곳" v={curRegion} />
              <Row k="출신 가정" v={`${QUINTILE_NAME[facts.quintile - 1]} 가정`} sub={`${HOME_NAME[facts.home]}, 부모님 ${parentJobOf(seed, facts.family, "아버지", 30) === parentJobOf(seed, facts.family, "어머니", 30) ? parentJobOf(seed, facts.family, "아버지", 30) : `${parentJobOf(seed, facts.family, "아버지", 30)}과 ${parentJobOf(seed, facts.family, "어머니", 30)}`}`} />
              <Row k="형제" v={`${["첫째", "둘째", "셋째 이상"][facts.family.order - 1]}${facts.older.length + (facts.family.youngerAt !== null ? 1 : 0) > 0 ? `, 형제자매 ${facts.older.length + (facts.family.youngerAt !== null ? 1 : 0)}명` : ", 외동"}`} />
              <Row k="종교" v={religionOf(seed)} />
            </dl>
            {/* 한 줄 = 한 이야기(2026-11-05 사용자: 랜덤입사게임처럼 일, 결혼, 아이, 집, 돈) */}
            <dl className="mt-3 flex flex-col gap-1.5 border-t border-rule pt-3 text-[15px]">
              <Row k="일" v={workLines(cur)[0]} sub={workLines(cur).slice(1)} />
              <Row k="학력" v={cur ? cur.edu ?? eduNow(cur.age) : "—"} />
              <Row k="결혼" v={!cur ? "—" : cur.marital === "married" ? `결혼 ${wedYearsOf(rows)}년 차` : { single: "미혼", married: "결혼", divorced: "이혼", widowed: "사별" }[cur.marital]} />
              <Row k="아이" v={kidsText(rows)} />
              <Row k="집" v={!cur ? "—" : cur.owner ? `내 집 ${formatMan(cur.houseValue)}` : cur.age < 20 ? "부모님 집" : "세 들어 삶"} sub={cur && cur.loan > 0 ? `대출 ${formatMan(cur.loan)}` : undefined} />
              <Row k="돈" v={cur && cur.age >= 20 ? `통장 ${signedMan(cur.bank)}` : "—"} sub={cur && cur.age >= 20 ? `순자산 ${signedMan(cur.assets)}` : undefined} />
              {cur?.money && <MoneyFold m={cur.money} />}
              {cur && cur.age >= 20 && (
                <div className="flex items-center justify-between gap-2 rounded bg-sheet-2 px-2 py-1.5 text-sm">
                  <span className="min-w-0 text-[13px] text-ink-2">투자 방식 <b className="text-ink">{cur.investWay ?? INVEST_WAYS[0].label}</b></span>
                  <button type="button" onClick={() => { setInvestOpen(true); setFf(false); }} disabled={!!(decision || pending)} className="shrink-0 rounded border border-rule bg-sheet px-2 py-0.5 text-[13px] font-bold disabled:opacity-50">투자 방식 바꾸기</button>
                </div>
              )}
            </dl>
          </Panel>
          {meters && (
            <Panel>
              <button type="button" onClick={toggleStates} aria-expanded={statesOpen} className={`flex w-full items-center justify-between gap-2 text-left ${statesOpen ? "mb-2" : ""}`}>
                <h3 className="text-sm font-bold">상태 <span className="font-normal text-[13px] text-ink-2">{statesOpen ? "막대에 마우스를 올리면 하는 일이 보여요" : "접힘"}</span></h3>
                <Chevron open={statesOpen} />
              </button>
              {statesOpen && meters}
            </Panel>
          )}
          <Panel title="같은 날 태어난 4명">
            <ul className="flex flex-col gap-1.5 text-sm">
              {peers.map((p) => {
                const r = p.life.rows[age];
                return (
                  <li key={p.life.seed} className="rounded bg-sheet-2 px-2 py-1.5">
                    <p className="font-bold">{p.name} <span className="text-[13px] font-normal text-ink-2">{p.life.region} · {p.life.sex === "male" ? "남" : "여"}</span></p>
                    <p className="text-[13px] text-ink-2">{r ? `${statusOf(r)} · ${{ single: "미혼", married: "결혼", divorced: "이혼", widowed: "사별" }[r.marital]}${r.children ? ` · 자녀 ${r.children}` : ""}` : `† ${p.life.deathAge}세 · ${causeLabel(p.life.cause, p.life.deathAge)}`}</p>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>

        {/* 가운데: 머리줄 · 인생 기록 · 컨트롤 */}
        <div className="flex h-[calc(100dvh-1.5rem)] min-h-0 min-w-0 flex-col gap-2 lg:sticky lg:top-3">
          <StandingBar age={age} standing={cur?.status === "job" ? cur.rank ?? "임시직" : standingLong(standing)} place={cur?.status === "job" && cur.company ? `${cur.company}${occOf(cur.occ) ? ` ${occOf(cur.occ)!.name}` : ""} · ${cur.tier ?? ""} ${cur.tenure}년 차` : undefined}
            net={cur?.status === "job" ? cur.net ?? 0 : cur?.income ?? 0} netLabel={cur?.status === "job" ? "월급(세후)" : cur?.status === "selfemp" ? "월 수입(가게)" : "월 수입"} bank={cur && cur.age >= 20 ? cur.bank : 0}
            clock={<YearClock running={!paused && !blocked} ms={ff ? 250 : YEAR_MS / speed} skip={skip} onYear={onYear} onProgress={onProgress} />}
            controls={<>
              <button type="button" className={`${TB} grid w-10 place-items-center rounded-full border border-rule bg-sign text-[#1a1f26]`} onClick={() => setPaused((p) => !p)} aria-pressed={paused} aria-label={paused ? "재생" : "일시정지"} title={paused ? "재생" : "일시정지"}>
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor">{paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.5 2h3.2v12H3.5zM9.3 2h3.2v12H9.3z" />}</svg>
              </button>
              <div className="inline-flex overflow-hidden rounded-full border border-rule" role="group" aria-label="배속">
                {SPEEDS.map((v) => (
                  <button key={v} type="button" onClick={() => { setSpeed(v); setFf(false); }} aria-pressed={speed === v && !ff} title={`${v}배속 (숫자 ${SPEEDS.indexOf(v) + 1}키)`} className={`${TB} min-w-10 px-2.5 font-bold ${speed === v && !ff ? "bg-office text-white dark:text-[#0d0f13]" : "bg-sheet-2 text-ink-2"}`}>{v}×</button>
                ))}
              </div>
              <button type="button" onClick={() => { setFf(true); setPaused(false); }} disabled={ff} className={`${TB} grid w-10 place-items-center rounded-full border border-rule bg-sheet-2 disabled:opacity-60`} aria-label="다음 결정까지 빠르게" title="다음 결정까지 빠르게">
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M2 2.5v11l7-5.5zM9 2.5v11l7-5.5z" /></svg>
              </button>
              <button type="button" role="switch" aria-checked={auto} onClick={() => setAuto((a) => !a)} title="일반 사건만 자동으로 넘겨요. 큰 결정은 항상 직접 골라요" className={`${TB} ml-auto inline-flex items-center gap-2 px-1 font-bold ${auto ? "text-ink" : "text-ink-2"}`}>
                <span className={`relative h-5 w-9 rounded-full ${auto ? "bg-open" : "bg-rule"}`}><span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow ${auto ? "left-[18px]" : "left-0.5"}`} /></span>자동 결정
              </button>
            </>} />
          <div className="lg:hidden">{meters}</div>

          <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[3px] border border-rule bg-sheet">
            <div className="bg-office px-4 py-1.5 text-xs font-bold tracking-[0.2em] text-white dark:text-[#0d0f13]">인생 기록</div>
            <div className="min-h-0 flex-1"><LifeLog log={log} visible={visible} heads={heads} sums={sums} names={names} /></div>
          </section>

        </div>

        {/* 오른쪽: 장면·동네·인생 지도·생존 곡선(작게) */}
        <div className="hidden flex-col gap-3 lg:flex" aria-label="장면과 가족, 인생 지도 칸">
          <SceneSlot age={age} cur={cur} facts={facts} seed={seed} rows={rows} />
          <FamilyPanel age={age} rows={rows} facts={facts} seed={seed} />
          <Panel title="내 동네">
            <details>
              <summary className="cursor-pointer text-sm font-bold">{curRegion}{curRegion !== facts.region ? ` (태어난 곳: ${facts.region})` : ""} · 고향 카드 보기</summary>
              <div className="mt-2"><HometownCard region={curRegion} birthRegion={facts.region} /></div>
            </details>
          </Panel>
          <Panel title="인생 지도"><LifeMap rows={rows} total={Math.round(LE[facts.sex])} /></Panel>
          <Panel title="생존 곡선"><SurvivalChart sex={facts.sex} age={age} /></Panel>
        </div>
      </div>

      {isModal && folded && <FoldStrip title={modalTitle} onOpen={() => setFolded(false)} />}
      {!folded && pending?.kind === "event" && (
        <ChoiceModal key={`ev-${pending.age}-${pending.event.id}`} kicker={eventMajor ? "중대 결정" : "한 해의 사건"} when={`${pending.age}세 · ${BIRTH_YEAR + pending.age}년`} title={pending.event.title} body={pending.event.body} note={pending.event.note?.(pending.ctx)} options={eventOptions(pending.event, cur, pending.age)} defIndex={pending.event.def} auto={!noAuto} nameField={pending.event.nameField} onPick={resume} onFold={() => setFolded(true)} onAutoAll={eventMajor || auto ? undefined : () => { setAuto(true); resume(pending.event.def); }} />
      )}
      {pending?.kind === "notice" && !folded && <NoticeModal key="notice" age={pending.age} job={pending.job} income={pending.income} onOk={() => resume()} onFold={() => setFolded(true)} />}
      {investOpen && (
        <ChoiceModal key="invest-switch" kicker="투자 방식" when={`${age}세 · ${BIRTH_YEAR + age}년`} title="남는 돈을 어떻게 굴릴까요?" body={`지금은 ${curWay}입니다. 고르면 다음 해부터 적용합니다.`}
          options={[...otherWays.map((x) => ({ label: x.w.label, out: x.w.desc })), { label: "바꾸지 않는다" }]} defIndex={otherWays.length} auto={false}
          onPick={(i) => { if (i < otherWays.length) { investReq.current = otherWays[i].idx; addPick(age, `투자 방식을 ${investTo(otherWays[i].w.label)} 바꾼다(다음 해부터)`); } setInvestOpen(false); }} />
      )}
      {decision && dText && !folded && (
        <ChoiceModal key={`${decision.id}-${decision.age}`} kicker="중대 결정" when={`${decision.age}세 · ${BIRTH_YEAR + decision.age}년`} title={dText.title} body={dText.body} note={dText.note} options={[{ label: dText.yes }, { label: dText.no }]} defIndex={decision.default ? 0 : 1} auto={false} onPick={(i) => pick(i === 0)} onFold={() => setFolded(true)} />
      )}
    </div>
  );
}

function eventOptions(e: LifeEvent, cur?: YearRow, age = 0): ChoiceOption[] {
  // 게임 속 성공 확률은 보이지 않는다(2026-11-05 사용자)
  // 가족 깊이 M4: 선택지가 부르는 사람과의 사이가 오르는지 내리는지 한 줄("하늘과 사이 ↑")
  const people = cur?.ties ? peopleOfTies(cur.ties, cur.spouse?.name.slice(1)) : [];
  return e.options.map((o) => {
    const tie = people.length ? tieHint(`${o.label} ${o.line ?? ""}`, o.fx?.bond, people, age) : "";
    return { label: o.label, fx: shapeFx(o.fx), cash: o.cash, out: [o.desc ?? (outText(o) || undefined), tie || undefined].filter(Boolean).join(" · ") || undefined, hint: o.hint ? `${o.hint.text} · ${cite(o.hint.id).source.split("·")[0].trim()} · ${cite(o.hint.id).year}` : undefined };
  });
}

const signedMan = (v: number) => (v < 0 ? `−${formatMan(-v)}` : formatMan(v));
/** 지금 결혼이 몇 해째인지(뒤에서부터 결혼 중인 해를 센다) */
function wedYearsOf(rows: YearRow[]) { let n = 0; for (let i = rows.length - 1; i >= 0 && rows[i].marital === "married"; i--) n++; return n; }
function kidsText(rows: YearRow[]) {
  const ks = rows.filter((r) => r.kid).map((r) => r.kid!);
  if (!ks.length) return "없음";
  const sons = ks.filter((k) => k.sex === "male").length;
  return [sons ? `아들 ${sons}명` : "", ks.length - sons ? `딸 ${ks.length - sons}명` : ""].filter(Boolean).join(", ");
}

/** 대학을 가지 않은 사람의 학력 칸: 나이로 지금 다니는 학교, 19세부터는 고등학교 졸업 */
function eduNow(age: number): string {
  return age < 7 ? "취학 전" : age < 14 ? "초등학교 재학" : age < 17 ? "중학교 재학" : age < 20 ? "고등학교 재학" : "고등학교 졸업";
}

function Row({ k, v, sub }: { k: string; v: string; sub?: string | string[] }) {
  const subs = sub === undefined ? [] : Array.isArray(sub) ? sub : [sub];
  return (
    <div className="grid grid-cols-[3.6em_1fr] items-baseline gap-2 rounded bg-sheet-2 px-2 py-1.5">
      <dt className="text-[13px] text-ink-2">{k}</dt>
      <dd className="min-w-0 break-keep font-bold">{v}{subs.map((t) => <span key={t} className="block text-[13px] font-normal text-ink-2">{t}</span>)}</dd>
    </div>
  );
}

/** 통장 칸 아래 "지난 1년" 결산 펼치기(2026-11-05 사용자: 80억분의 1처럼) */
function MoneyFold({ m }: { m: NonNullable<YearRow["money"]> }) {
  const items: [string, number][] = [["번 돈", m.earn], ["세금, 보험", -m.tax], ["생활비, 방값", -m.spend], ["이자", m.interest], ["투자", m.invest ?? 0], ["대출 상환", -m.loanPay], ["목돈(결혼, 집, 가게 등)", m.other]];
  const cls = (v: number) => (v > 0 ? "text-open" : v < 0 ? "text-seal" : "text-ink-2");
  return (
    <details className="rounded bg-sheet-2 px-2 py-1.5 text-sm">
      <summary className="cursor-pointer">지난 1년 <b className={cls(m.change)}>{m.change > 0 ? "+" : ""}{signedMan(m.change)}</b></summary>
      <table className="mt-1 w-full text-[13px] tabular-nums">
        <tbody>
          {items.filter(([, v]) => v !== 0).map(([k, v]) => (
            <tr key={k} className="border-b border-rule last:border-0"><td className="py-0.5">{k}</td><td className={`py-0.5 text-right ${cls(v)}`}>{v > 0 ? "+" : ""}{signedMan(v)}</td></tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

