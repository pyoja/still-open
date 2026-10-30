// 내 기록: 문 닫은(또는 20년을 채운) 가게들을 내 브라우저에만 남긴다. 추모관·도감·훈장은 이 기록에서 계산한다.
import { CARDS } from "../cards/cards";
import { ENDING_NAMES, type LifeResult } from "../engine/simulate";
import { TARGET_3Y, type Path } from "../engine/params";
import { shopName } from "../game/play";

export interface RunRecord {
  id: string;
  seed: number;
  path: Path;
  shop: string;
  openedAge: number;
  years: number; // 영업한 햇수
  closed: boolean; // false면 20년을 채움
  ending: string;
  netWorth: number;
  endedAt: string; // ISO
  daily?: string; // 오늘의 공채였다면 그 날짜
  region: string;
  picks: Record<string, number>; // 만난 카드 → 고른 선택지
  statIds: string[]; // 이 판에서 본 통계 id
}

export interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

export const RUNS_KEY = "born-in-korea:runs";
export const GAME_KEY = "born-in-korea:game";
const MAX_RUNS = 200;

export function makeRecord(life: LifeResult, seed: number, endedAt: string, daily?: string): RunRecord {
  const picks: Record<string, number> = {};
  for (const y of life.years) if (y.card) picks[y.card.id] = y.card.choice;
  const stats = new Set<string>(["start.status.before_founding", "start.motive.dist", "start.region.dist", TARGET_3Y[life.path].id]);
  for (const c of CARDS) if (c.id in picks) for (const id of c.ids) stats.add(id);
  if (life.closedYear !== null) stats.add("survival.closure.aftermath");
  return {
    id: `${seed}:${endedAt}`,
    seed,
    path: life.path,
    shop: shopName(seed, life.path),
    openedAge: life.openedAge,
    years: life.closedYear ?? life.years.length,
    closed: life.closedYear !== null,
    ending: life.ending,
    netWorth: life.netWorthAtEnd,
    endedAt,
    ...(daily ? { daily } : {}),
    region: life.start.region,
    picks,
    statIds: [...stats],
  };
}

export function parseRuns(raw: string | null): RunRecord[] {
  try {
    const v = JSON.parse(raw ?? "[]");
    return Array.isArray(v) ? (v as RunRecord[]) : [];
  } catch {
    return [];
  }
}
export const loadRuns = (s: StorageLike): RunRecord[] => parseRuns(s.getItem(RUNS_KEY));

export function addRun(s: StorageLike, r: RunRecord): RunRecord[] {
  const runs = loadRuns(s).filter((x) => x.id !== r.id);
  runs.unshift(r);
  const kept = runs.slice(0, MAX_RUNS);
  s.setItem(RUNS_KEY, JSON.stringify(kept));
  return kept;
}

export const clearRuns = (s: StorageLike) => s.removeItem(RUNS_KEY);
export const exportRuns = (s: StorageLike) => JSON.stringify(loadRuns(s), null, 2);

/** 하던 판(이어서 하기용) */
export interface SavedGame {
  seed: number;
  waitYears: number;
  sideJob: boolean;
  choices: Record<number, number>;
  year: number;
  phase: "card" | "result";
  daily?: string;
}
export function parseGame(raw: string | null): SavedGame | null {
  try {
    const v = JSON.parse(raw ?? "null");
    return v && typeof v.seed === "number" ? (v as SavedGame) : null;
  } catch {
    return null;
  }
}
export const loadGame = (s: StorageLike): SavedGame | null => parseGame(s.getItem(GAME_KEY));
export const saveGame = (s: StorageLike, g: SavedGame) => s.setItem(GAME_KEY, JSON.stringify(g));
export const clearGame = (s: StorageLike) => s.removeItem(GAME_KEY);

export interface Medal {
  id: string;
  name: string;
  how: string;
  earned: (runs: RunRecord[]) => boolean;
}

const has = (runs: RunRecord[], f: (r: RunRecord) => boolean) => runs.some(f);
const union = (runs: RunRecord[], f: (r: RunRecord) => string[]) => new Set(runs.flatMap(f));

export const MEDALS: Medal[] = [
  { id: "first", name: "첫 개업", how: "한 가게의 이야기를 끝까지 본다", earned: (r) => r.length >= 1 },
  { id: "y3", name: "3년 고비 넘김", how: "3년 넘게 영업한다", earned: (r) => has(r, (x) => x.years > 3) },
  { id: "y10", name: "10년 버팀", how: "10년 넘게 영업한다", earned: (r) => has(r, (x) => x.years >= 10) },
  { id: "y20", name: "스무 해", how: "20년을 채운다", earned: (r) => has(r, (x) => !x.closed) },
  { id: "clean", name: "깔끔한 마무리", how: "빚 없이 정리한다(마지막 돈이 0 이상)", earned: (r) => has(r, (x) => x.closed && x.netWorth >= 0) },
  { id: "rest", name: "아파도 쉬어 감", how: "건강 카드에서 쉬는 쪽을 고른다", earned: (r) => has(r, (x) => x.picks["common-health"] === 0 || x.picks["common-health"] === 2) },
  { id: "body", name: "몸이 먼저", how: "건강 때문에 멈춘 결말을 본다", earned: (r) => has(r, (x) => x.ending === "건강 때문에 멈춘 가게") },
  { id: "four", name: "네 길 한 번씩", how: "카페·치킨집·스마트스토어·AI 앱을 모두 겪는다", earned: (r) => union(r, (x) => [x.path]).size === 4 },
  { id: "daily", name: "오늘의 공채 완주", how: "오늘의 공채를 끝까지 한다", earned: (r) => has(r, (x) => !!x.daily) },
  { id: "cards20", name: "카드 20장", how: "사건 카드 20장을 만난다", earned: (r) => union(r, (x) => Object.keys(x.picks)).size >= 20 },
  { id: "stats50", name: "통계 50개", how: "통계 숫자 50개를 만난다", earned: (r) => union(r, (x) => x.statIds).size >= 50 },
  { id: "regions5", name: "전국 일주", how: "다섯 지역에서 가게를 연다", earned: (r) => union(r, (x) => [x.region]).size >= 5 },
];

export function book(runs: RunRecord[]) {
  return {
    endings: union(runs, (x) => [x.ending]),
    endingTotal: ENDING_NAMES.length,
    cards: union(runs, (x) => Object.keys(x.picks)),
    stats: union(runs, (x) => x.statIds),
    regions: union(runs, (x) => [x.region]),
    medals: MEDALS.filter((m) => m.earned(runs)).map((m) => m.id),
    longest: runs.reduce<RunRecord | null>((a, x) => (!a || x.years > a.years ? x : a), null),
    richest: runs.reduce<RunRecord | null>((a, x) => (!a || x.netWorth > a.netWorth ? x : a), null),
  };
}
