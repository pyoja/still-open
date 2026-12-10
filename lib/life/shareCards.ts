// 공유 카드 5종의 내용과 배치(1080×1350). 화면 없이 계산한다: 결과는 "그리기 명령" 목록이고,
// 브라우저 캔버스(components/life/share/renderCard.ts)가 그대로 그린다. 글자 폭은 어림값이라 어느 환경에서도 같은 줄바꿈이 나온다.
import { causePhrase } from "./cause";
import type { Painter } from "../art/painter";
import { drawFace, FACE_SIZE, stageOf, type Outfit, type Sex } from "../art/avatar";
import { pickScene, type SceneInput } from "../art/family";
import type { HomeArt } from "../art/home";
import { drawStage, STAGE_H, STAGE_W } from "../art/stage";
import type { Peer } from "./cohort";
import { eduSummary } from "./edu";
import { lifeTitle } from "./ending";
import { shareHook } from "./result";
import { BIRTH_YEAR, type BirthFacts } from "./facts";
import type { LogLine } from "./narrate";
import type { Life, YearRow } from "./simulate";

export const CARD_W = 1080;
export const CARD_H = 1350;
const M = 72; // 바깥 여백

export type CardKind = "four" | "peers" | "quote" | "happy" | "record";
export const CARD_KINDS: CardKind[] = ["four", "peers", "quote", "happy", "record"];
export const CARD_LABEL: Record<CardKind, string> = { four: "네 컷", peers: "같은 날", quote: "한마디", happy: "행복 그래프", record: "인생 기록" };
export const HAPPY_DEFINITION = "행복 그래프 = 행복과 관계 점수의 평균(게임 속 점수이며 실제 통계가 아닙니다)";
export const DISCLAIMER = "게임이며 창업·투자 조언이 아닙니다";
export const SITE_NAME = "태어나 보니 한국";

// ───────── 그리기 명령 ─────────
export type ArtSpec =
  | { k: "stage"; input: SceneInput; home: HomeArt; seed: number; owner: boolean }
  | { k: "face"; stage: ReturnType<typeof stageOf>; sex: Sex; seed: number; outfit?: Outfit };

export type Op =
  | { t: "rect"; x: number; y: number; w: number; h: number; fill: string; r?: number }
  | { t: "text"; x: number; y: number; s: string; size: number; color: string; bold?: boolean; align?: "left" | "center" | "right" }
  | { t: "line"; pts: [number, number][]; color: string; width: number }
  | { t: "dot"; x: number; y: number; r: number; color: string }
  | { t: "art"; x: number; y: number; w: number; h: number; art: ArtSpec };

export const ART_SIZE = { stage: { w: STAGE_W, h: STAGE_H }, face: { w: FACE_SIZE, h: FACE_SIZE } };

/** 도트 그림 한 장을 어떤 Painter 에든 그린다(캔버스·메모리 버퍼 공용) */
export function paintArt(p: Painter, a: ArtSpec): void {
  if (a.k === "stage") drawStage(p, pickScene(a.input), 0, a.seed, a.home, a.owner);
  else drawFace(p, a.stage, a.sex, a.seed, a.outfit, 0);
}

// ───────── 글자 폭 어림과 줄바꿈 ─────────
export function charWidth(ch: string, size: number): number {
  if (ch === " ") return size * 0.3;
  if (/[.,'’"!:;|·()]/.test(ch)) return size * 0.36;
  if (/[0-9A-Za-z%~+\-/]/.test(ch)) return size * 0.58;
  return size; // 한글·한자·기타
}
export const textWidth = (s: string, size: number) => [...s].reduce((w, c) => w + charWidth(c, size), 0);

/** 단어(띄어쓰기) 단위로 줄을 바꾸고, 한 단어가 한 줄보다 길면 글자 단위로 자른다. maxLines 를 넘으면 마지막 줄 끝을 …로 줄인다 */
export function wrapText(s: string, size: number, maxW: number, maxLines = Infinity): string[] {
  const lines: string[] = [];
  let cur = "";
  const push = () => { lines.push(cur); cur = ""; };
  for (const word of s.split(/\s+/).filter(Boolean)) {
    const trial = cur ? cur + " " + word : word;
    if (textWidth(trial, size) <= maxW) { cur = trial; continue; }
    if (cur) push();
    cur = "";
    for (const ch of word) {
      if (textWidth(cur + ch, size) > maxW) push();
      cur += ch;
    }
  }
  if (cur) push();
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1];
    while (last && textWidth(last + "…", size) > maxW) last = last.slice(0, -1);
    kept[maxLines - 1] = last + "…";
    return kept;
  }
  return lines;
}

// ───────── 카드 재료 ─────────
export interface ShareInput {
  life: Life;
  log: LogLine[];
  name: string;
  facts: BirthFacts;
  seed: number;
  basis: "births" | "pop";
  /** 같은 날 태어난 사람들(cohort.sameDay) */
  peers: Peer[];
  /** 카드 아래에 적는 주소(현재 origin, 끝 슬래시 없이) */
  siteUrl: string;
}

export const lifeSpan = (life: Life) => `${BIRTH_YEAR} – ${BIRTH_YEAR + life.deathAge} · ${life.deathAge}세`;

/** 한 해 기록 → 장면 입력(PlayView 와 같은 규칙) */
export function sceneInputAt(life: Life, facts: BirthFacts, age: number): { input: SceneInput; owner: boolean } {
  const row: YearRow | undefined = life.rows.find((r) => r.age === age) ?? life.rows[life.rows.length - 1];
  const fam = facts.family;
  const siblings = Math.min(3, facts.older.length + (fam.youngerAt !== null && age >= fam.youngerAt ? 1 : 0));
  return {
    input: { age, status: row?.status ?? "baby", marital: row?.marital ?? "single", children: row?.children ?? 0, ownerHome: row?.owner ?? false, siblings, parents: age >= 75 ? 0 : 2, sex: facts.sex },
    owner: row?.owner ?? false,
  };
}

// ───────── 중요한 줄 고르기 ─────────
const KEYWORDS: [RegExp, number][] = [
  [/폐업|문을 닫|가게를 닫/, 6],
  [/일자리를 잃|해고|희망퇴직|구조조정/, 5],
  [/이혼|사별/, 5],
  [/자영업을 시작|창업|가게를 열|가게 문/, 5],
  [/내 집을 마련|집을 샀|집 장만/, 4],
  [/결혼/, 4],
  [/째 아이|아이가 태어/, 4],
  [/첫 일자리를 얻|입사/, 3],
  [/입대|전역/, 2],
  [/대학에 입학/, 2],
  [/일에서 물러|은퇴|퇴직/, 3],
  [/재혼/, 3],
  [/입학합니다|됩니다\.?$/, 0.5],
];

/** 굴린 줄의 꼬리말: "게임 확률 55% · 성공" */
export const rollTag = (l: Pick<LogLine, "roll">): string => (l.roll ? `게임 확률 ${l.roll.pct}% · ${l.roll.ok ? "성공" : "실패"}` : "");

export function importance(l: LogLine): number {
  let s = l.tone === "bad" ? 2 : l.tone === "good" ? 1 : 0;
  if (l.note) s += 0.5;
  if (l.roll) s += 1; // 확률을 굴린 갈림길은 기록에 남길 만하다
  let k = 0;
  for (const [re, w] of KEYWORDS) if (re.test(l.text)) k = Math.max(k, w);
  return s + k;
}

/** 공유 카드에 싣지 않는 줄: 아이를 먼저 보낸 해와 그 이듬해(가족 깊이 L) */
export const QUIET = new Set(["kid_gone", "kid_gone_after"]);

/** 중요한 줄 n개: 점수가 높은 것부터, 한 나이·한 문장에서 한 줄만, 나이 순으로 돌려준다. 같은 점수면 이른 나이가 먼저 */
export function pickHighlights(log: LogLine[], n: number, minAge = 0): LogLine[] {
  const ranked = log
    .map((l, i) => ({ l, i, s: importance(l) }))
    .filter((x) => x.l.age >= minAge && !QUIET.has(x.l.id ?? ""))
    .sort((a, b) => b.s - a.s || a.i - b.i);
  const out: LogLine[] = [];
  const ages = new Set<number>();
  const texts = new Set<string>();
  for (const x of ranked) {
    if (out.length >= n) break;
    if (ages.has(x.l.age) || texts.has(x.l.text)) continue; // 같은 나이·같은 문장은 한 번만
    ages.add(x.l.age);
    texts.add(x.l.text);
    out.push(x.l);
  }
  return out.sort((a, b) => a.age - b.age);
}

// ───────── 데이터: 네 컷 ─────────
export interface FourScene { age: number; caption: string; art: ArtSpec }

export function fourScenes(inp: ShareInput): FourScene[] {
  const { life, log, facts, seed } = inp;
  const stageArt = (age: number): ArtSpec => {
    const s = sceneInputAt(life, facts, age);
    return { k: "stage", input: s.input, home: facts.home, seed, owner: s.owner };
  };
  // ① 태어난 날
  const first: FourScene = { age: 0, caption: `${BIRTH_YEAR}년 ${facts.month}월, ${facts.sigungu}에서 태어났습니다.`, art: stageArt(0) };
  // ② 첫 일터(없으면 학교)
  const work = life.rows.find((r) => r.status === "job" || r.status === "selfemp");
  let second: FourScene;
  if (work) {
    const line = log.find((l) => l.age === work.age && /일자리|자영업|가게/.test(l.text));
    second = { age: work.age, caption: line ? line.text : `${work.age}세, 첫 일터에 나갔습니다.`, art: stageArt(work.age) };
  } else {
    second = { age: 6, caption: "6세, 초등학교에 입학했습니다.", art: stageArt(Math.min(6, life.deathAge)) };
  }
  // ④ 마지막
  const last: FourScene = { age: life.deathAge, caption: `${life.deathAge}세, ${causePhrase(life.cause, life.deathAge)} 눈을 감았습니다.`, art: stageArt(life.deathAge) };
  // ③ 가장 큰 사건: 두 번째·마지막 장면과 나이가 겹치지 않는 가장 중요한 줄
  const between = pickHighlights(log.filter((l) => l.age !== second.age && l.age < life.deathAge), 1, 7)[0];
  const mid = between ?? { age: Math.max(0, Math.round((second.age + life.deathAge) / 2)), text: "평범한 하루가 이어졌습니다.", tone: "plain" as const };
  const third: FourScene = { age: mid.age, caption: mid.text, art: stageArt(mid.age) };
  return [first, second, third, last].sort((a, b) => a.age - b.age);
}

// ───────── 데이터: 같은 날 태어난 사람들 ─────────
export interface PeerRow { name: string; me: boolean; title: string; deathAge: number; place: string; sex: Sex; seed: number; rank: number }

export function peerRows(inp: ShareInput): PeerRow[] {
  const mk = (name: string, life: Life, me: boolean): Omit<PeerRow, "rank"> => ({ name, me, title: lifeTitle(life).title, deathAge: life.deathAge, place: life.region.split(" ").slice(1).join(" ") || life.region, sex: life.sex, seed: life.seed });
  const all = [mk(inp.name, inp.life, true), ...inp.peers.map((p) => mk(p.name, p.life, false))];
  // 오래 산 순. 같으면 나(맨 앞)가 먼저
  const sorted = all.map((r, i) => ({ r, i })).sort((a, b) => b.r.deathAge - a.r.deathAge || a.i - b.i).map((x) => x.r);
  return sorted.map((r, i) => ({ ...r, rank: i + 1 }));
}

// ───────── 데이터: 행복 그래프 ─────────
export interface HappyData { series: { age: number; v: number }[]; peak: { age: number; v: number }; low: { age: number; v: number }; avg: number }

export function happySeries(life: Life): HappyData {
  const series = life.rows.map((r) => ({ age: r.age, v: Math.round((r.state.mind + r.state.bond) / 2) }));
  let peak = series[0], low = series[0];
  for (const s of series) { if (s.v > peak.v) peak = s; if (s.v < low.v) low = s; }
  const avg = Math.round(series.reduce((a, s) => a + s.v, 0) / series.length);
  return { series, peak, low, avg };
}

/** 그래프 상자 안의 좌표(0~100 점수, 0~maxAge 나이) */
export function graphPoint(age: number, v: number, maxAge: number, box: { x: number; y: number; w: number; h: number }): [number, number] {
  const x = box.x + (maxAge <= 0 ? 0 : (age / maxAge) * box.w);
  const y = box.y + box.h - (Math.min(100, Math.max(0, v)) / 100) * box.h;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

// ───────── 배치 ─────────
const INK = "#1A1F26", INK2 = "#5B6470", PAPER = "#F4F1EA", SIGN = "#C2362B", GOOD = "#1E8A5A", BAD = "#C2362B", RULE = "#D5D0C4", DARK = "#16191F";

function frame(inp: ShareInput, kind: CardKind, title: string, sub?: string): Op[] {
  const ops: Op[] = [
    { t: "rect", x: 0, y: 0, w: CARD_W, h: CARD_H, fill: PAPER },
    { t: "rect", x: 0, y: 0, w: CARD_W, h: 150, fill: DARK },
    { t: "text", x: M, y: 40, s: SITE_NAME, size: 30, color: "#F2B630", bold: true },
    { t: "text", x: CARD_W - M, y: 40, s: CARD_LABEL[kind], size: 30, color: "#A2AAB5", align: "right" },
    { t: "text", x: M, y: 88, s: title, size: 44, color: "#FFFFFF", bold: true },
  ];
  if (sub) ops.push({ t: "text", x: M, y: 172, s: sub, size: 26, color: INK2 });
  // 출발선 → 도착선 → 희귀도(모든 카드 바닥글 위, 1172~1226)
  const h = shareHook(inp.life, lifeTitle(inp.life).title);
  ops.push(
    { t: "text", x: M, y: 1172, s: wrapText(`${h.start} → ${h.end}`, 24, CARD_W - 2 * M, 1)[0], size: 24, color: INK, bold: true },
    { t: "text", x: M, y: 1202, s: `→ ${h.rare}`, size: 24, color: SIGN, bold: true },
  );
  // 바닥글
  ops.push(
    { t: "rect", x: M, y: 1236, w: CARD_W - 2 * M, h: 2, fill: RULE },
    { t: "text", x: M, y: 1256, s: `${SITE_NAME} · ${inp.siteUrl}`, size: 28, color: INK, bold: true },
  );
  return ops;
}

function fourCard(inp: ShareInput): Op[] {
  const ops = frame(inp, "four", `${inp.name}의 네 컷`, `${lifeSpan(inp.life)} · ${inp.facts.region}`);
  const gap = 32, cw = (CARD_W - 2 * M - gap) / 2, ah = Math.round((cw * STAGE_H) / STAGE_W);
  fourScenes(inp).forEach((sc, i) => {
    const x = M + (i % 2) * (cw + gap), y = 220 + Math.floor(i / 2) * (ah + 250);
    ops.push({ t: "rect", x: x - 6, y: y - 6, w: cw + 12, h: ah + 12, fill: DARK, r: 8 });
    ops.push({ t: "art", x, y, w: cw, h: ah, art: sc.art });
    ops.push({ t: "text", x, y: y + ah + 18, s: `${sc.age}세`, size: 40, color: SIGN, bold: true });
    wrapText(sc.caption, 28, cw, 3).forEach((l, j) => ops.push({ t: "text", x, y: y + ah + 70 + j * 38, s: l, size: 28, color: INK }));
  });
  return ops;
}

function peersCard(inp: ShareInput): Op[] {
  const rows = peerRows(inp);
  const ops = frame(inp, "peers", "같은 날 태어난 다섯 사람", `오래 산 순서 · 나는 ${rows.find((r) => r.me)!.rank}위 · 나머지 넷은 게임이 자동으로 살아 본 가상 인생`);
  rows.forEach((r, i) => {
    const y = 230 + i * 186, h = 168;
    ops.push({ t: "rect", x: M, y, w: CARD_W - 2 * M, h, fill: r.me ? "#FFF3C9" : "#FFFFFF", r: 14 });
    ops.push({ t: "text", x: M + 24, y: y + 56, s: String(r.rank), size: 60, color: r.rank === 1 ? SIGN : INK2, bold: true });
    ops.push({ t: "art", x: M + 110, y: y + 22, w: 128, h: 128, art: { k: "face", stage: stageOf(r.deathAge), sex: r.sex, seed: r.seed } });
    ops.push({ t: "text", x: M + 270, y: y + 28, s: r.me ? `${r.name} (나)` : r.name, size: 38, color: INK, bold: true });
    ops.push({ t: "text", x: M + 270, y: y + 82, s: r.title, size: 30, color: INK });
    ops.push({ t: "text", x: M + 270, y: y + 124, s: `${r.place} · ${r.sex === "male" ? "남성" : "여성"}`, size: 24, color: INK2 });
    ops.push({ t: "text", x: CARD_W - M - 24, y: y + 48, s: `${r.deathAge}세`, size: 56, color: INK, bold: true, align: "right" });
  });
  return ops;
}

function quoteCard(inp: ShareInput): Op[] {
  const { life, name, facts } = inp;
  const lt = lifeTitle(life);
  const ops = frame(inp, "quote", "한 사람의 일생");
  ops.push({ t: "rect", x: CARD_W / 2 - 150, y: 200, w: 300, h: 300, fill: "#FFFFFF", r: 24 });
  ops.push({ t: "art", x: CARD_W / 2 - 128, y: 222, w: 256, h: 256, art: { k: "face", stage: stageOf(life.deathAge), sex: life.sex, seed: inp.seed } });
  ops.push({ t: "text", x: CARD_W / 2, y: 530, s: name, size: 56, color: INK, bold: true, align: "center" });
  ops.push({ t: "text", x: CARD_W / 2, y: 604, s: `${lifeSpan(life)} · ${facts.region}`, size: 30, color: INK2, align: "center" });
  ops.push({ t: "text", x: CARD_W / 2, y: 638, s: `최종 학력 ${eduSummary(life.edu)}`, size: 24, color: INK2, align: "center" });
  wrapText(`「${lt.title}」`, 76, CARD_W - 2 * M, 2).forEach((l, i) => ops.push({ t: "text", x: CARD_W / 2, y: 670 + i * 92, s: l, size: 76, color: SIGN, bold: true, align: "center" }));
  const whyY = 670 + (wrapText(`「${lt.title}」`, 76, CARD_W - 2 * M, 2).length) * 92 + 24;
  wrapText(lt.why, 32, CARD_W - 2 * M - 40, 3).forEach((l, i) => ops.push({ t: "text", x: CARD_W / 2, y: whyY + i * 46, s: l, size: 32, color: INK, align: "center" }));
  ops.push({ t: "rect", x: M, y: 1058, w: CARD_W - 2 * M, h: 100, fill: DARK, r: 14 });
  ops.push({ t: "text", x: CARD_W / 2, y: 1068, s: `${BIRTH_YEAR}년 ${facts.region}에서`, size: 34, color: "#F2B630", bold: true, align: "center" });
  ops.push({ t: "text", x: CARD_W / 2, y: 1112, s: "첫울음으로 시작된 일생이었습니다.", size: 34, color: "#FFFFFF", bold: true, align: "center" });
  return ops;
}

function happyCard(inp: ShareInput): Op[] {
  const d = happySeries(inp.life);
  const maxAge = inp.life.deathAge;
  const ops = frame(inp, "happy", `${inp.name}의 행복 그래프`, HAPPY_DEFINITION);
  const box = { x: M + 70, y: 300, w: CARD_W - 2 * M - 100, h: 560 };
  ops.push({ t: "rect", x: M, y: 270, w: CARD_W - 2 * M, h: 650, fill: "#FFFFFF", r: 14 });
  for (const g of [0, 25, 50, 75, 100]) {
    const [, y] = graphPoint(0, g, maxAge, box);
    ops.push({ t: "line", pts: [[box.x, y], [box.x + box.w, y]], color: g === 0 ? INK2 : RULE, width: g === 0 ? 3 : 2 });
    ops.push({ t: "text", x: box.x - 14, y: y - 14, s: String(g), size: 22, color: INK2, align: "right" });
  }
  for (let a = 0; a <= maxAge; a += 20) {
    const [x] = graphPoint(a, 0, maxAge, box);
    ops.push({ t: "text", x, y: box.y + box.h + 14, s: `${a}세`, size: 24, color: INK2, align: "center" });
  }
  ops.push({ t: "line", pts: d.series.map((s) => graphPoint(s.age, s.v, maxAge, box)), color: SIGN, width: 6 });
  const [px, py] = graphPoint(d.peak.age, d.peak.v, maxAge, box);
  const [lx, ly] = graphPoint(d.low.age, d.low.v, maxAge, box);
  ops.push({ t: "dot", x: px, y: py, r: 14, color: GOOD }, { t: "dot", x: lx, y: ly, r: 14, color: INK });
  // 설명 글
  ops.push({ t: "text", x: M + 20, y: 940, s: `가장 행복했던 해 ${d.peak.age}세 (${d.peak.v}점)`, size: 36, color: GOOD, bold: true });
  ops.push({ t: "text", x: M + 20, y: 990, s: `가장 힘들었던 해 ${d.low.age}세 (${d.low.v}점)`, size: 36, color: INK, bold: true });
  ops.push({ t: "text", x: M + 20, y: 1040, s: `평생 평균 ${d.avg}점`, size: 36, color: INK2, bold: true });
  ops.push({ t: "text", x: M + 20, y: 1100, s: `${lifeSpan(inp.life)} · ${lifeTitle(inp.life).title}`, size: 28, color: INK2 });
  return ops;
}

function recordCard(inp: ShareInput): Op[] {
  const lines = pickHighlights(inp.log, 6, 1);
  const ops = frame(inp, "record", `${inp.name}의 인생 기록`, `${lifeSpan(inp.life)} · 가장 중요한 순간 ${lines.length}개`);
  const toneColor = { good: GOOD, bad: BAD, plain: INK2 };
  lines.forEach((l, i) => {
    const y = 226 + i * 154;
    ops.push({ t: "rect", x: M, y, w: CARD_W - 2 * M, h: 140, fill: "#FFFFFF", r: 14 });
    ops.push({ t: "rect", x: M, y, w: 12, h: 140, fill: toneColor[l.tone] });
    ops.push({ t: "text", x: M + 40, y: y + 54, s: `${l.age}세`, size: 40, color: toneColor[l.tone], bold: true });
    if (l.roll) ops.push({ t: "text", x: M + 40, y: y + 104, s: `🎲 ${l.roll.pct}% ${l.roll.ok ? "성공" : "실패"}`, size: 22, color: INK2 });
    const wrapped = wrapText(l.text, 32, CARD_W - 2 * M - 230, 3);
    const top = y + (140 - wrapped.length * 42) / 2;
    wrapped.forEach((t, j) => ops.push({ t: "text", x: M + 200, y: top + j * 42, s: t, size: 32, color: INK }));
  });
  if (lines.length === 0) ops.push({ t: "text", x: M, y: 260, s: "남은 기록이 없습니다.", size: 32, color: INK2 });
  return ops;
}

/** 9:16 스토리 카드 높이. 4:5 카드를 가운데에 두고 위아래를 어두운 띠로 채운다 */
export const STORY_H = 1920;

/** 4:5 카드 그리기 명령 → 9:16(1080×1920). 모든 명령을 (1920−1350)/2만큼 내린다 */
export function storyOps(ops: Op[]): Op[] {
  const dy = (STORY_H - CARD_H) / 2;
  const moved = ops.map((o): Op => (o.t === "line" ? { ...o, pts: o.pts.map(([x, y]): [number, number] => [x, y + dy]) } : { ...o, y: o.y + dy }));
  return [{ t: "rect", x: 0, y: 0, w: CARD_W, h: STORY_H, fill: DARK }, ...moved];
}

export function buildCard(kind: CardKind, inp: ShareInput): Op[] {
  switch (kind) {
    case "four": return fourCard(inp);
    case "peers": return peersCard(inp);
    case "quote": return quoteCard(inp);
    case "happy": return happyCard(inp);
    case "record": return recordCard(inp);
  }
}

/** 그림을 못 보는 사람을 위한 설명(미리보기 canvas 의 aria-label) */
export function cardAlt(kind: CardKind, inp: ShareInput): string {
  const lt = lifeTitle(inp.life);
  return `${cardAltBody(kind, inp, lt)} ${shareHook(inp.life, lt.title).text}.`;
}

function cardAltBody(kind: CardKind, inp: ShareInput, lt: ReturnType<typeof lifeTitle>): string {
  switch (kind) {
    case "four": return `${inp.name}의 네 컷: ${fourScenes(inp).map((s) => `${s.age}세 ${s.caption}`).join(" / ")}`;
    case "peers": return `같은 날 태어난 다섯 사람, 오래 산 순서: ${peerRows(inp).map((r) => `${r.rank}위 ${r.name} ${r.deathAge}세 ${r.title}`).join(", ")}`;
    case "quote": return `${inp.name}, ${lifeSpan(inp.life)}, 인생 제목 ${lt.title}. ${lt.why} ${BIRTH_YEAR}년 ${inp.facts.region}에서 첫울음으로 시작된 일생이었습니다.`;
    case "happy": { const d = happySeries(inp.life); return `${inp.name}의 행복 그래프. 가장 행복했던 해 ${d.peak.age}세, 가장 힘들었던 해 ${d.low.age}세, 평균 ${d.avg}점. ${HAPPY_DEFINITION}`; }
    case "record": return `${inp.name}의 인생 기록: ${pickHighlights(inp.log, 6, 1).map((l) => `${l.age}세 ${l.text}${l.roll ? ` (${rollTag(l)})` : ""}`).join(" / ")}`;
  }
}
