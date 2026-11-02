// 랜딩의 움직이는 숫자: 연간 합계를 초로 나눈 환산값. 시각(ms)만 받는 순수 함수라 새로고침해도 이어진다.
import { dist, num } from "../engine/data";
import { PATH_NAME, PATHS, type Path } from "../engine/params";
import { createRng } from "../engine/rng";

export const OPENS_ID = "survival.openings.annual";
export const CLOSES_ID = "survival.closures.annual";
const OPENS_PER_YEAR = num(OPENS_ID);
const CLOSES_PER_YEAR = num(CLOSES_ID);
const YEAR_S = 365 * 86400;
export const OPEN_PERIOD_S = YEAR_S / OPENS_PER_YEAR; // 새 가게 1곳당 걸리는 초
export const CLOSE_PERIOD_S = YEAR_S / CLOSES_PER_YEAR;
const KST_MS = 9 * 3600 * 1000;

/** 한국 시간 기준 오늘 0시부터 지난 초 */
export const secondsSinceMidnightKST = (nowMs: number) => ((nowMs + KST_MS) % 86_400_000) / 1000;

export function opensToday(nowMs: number): number {
  return Math.floor((OPENS_PER_YEAR / YEAR_S) * secondsSinceMidnightKST(nowMs));
}
export function closesToday(nowMs: number): number {
  return Math.floor((CLOSES_PER_YEAR / YEAR_S) * secondsSinceMidnightKST(nowMs));
}
// 일생 편 첫 화면의 환산 숫자 3개(출생·혼인·새 가게). 계산은 모두 같다: 연간값 ÷ 365일 × 오늘 0시(한국 시간)부터 지난 초
export const BIRTHS_ID = "region.births.total";
export const MARRIAGES_ID = "family.marriage.count";
export const todayCount = (id: string, nowMs: number): number => Math.floor((num(id) / YEAR_S) * secondsSinceMidnightKST(nowMs));
/** 하루 환산 합계(소수 첫째 자리까지) */
export const perDay = (id: string): number => Math.round((num(id) / 365) * 10) / 10;

/** 하루 환산 합계 */
export const OPENS_PER_DAY = Math.round(OPENS_PER_YEAR / 365);
export const CLOSES_PER_DAY = Math.round(CLOSES_PER_YEAR / 365);

export interface TickEvent {
  type: "open" | "close";
  at: number; // ms
  region: string;
  path: Path;
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
}

/** k번째 사건. 같은 k면 누가 봐도 같다(서버 없이 같은 시각에 같은 줄이 보이게). 지역은 실제 지역 비중대로. */
export function eventAt(type: "open" | "close", k: number): TickEvent {
  const rng = createRng(hashStr(`${type}:${k}`));
  const regions = dist("start.region.dist");
  return {
    type,
    at: Math.round(k * (type === "open" ? OPEN_PERIOD_S : CLOSE_PERIOD_S) * 1000),
    region: rng.pickWeighted(regions.map((r) => r.label), regions.map((r) => r.value)),
    path: rng.pickWeighted(PATHS, [1, 1, 1, 1]),
  };
}

/** 지금까지 가장 최근 n개(최신이 앞) */
export function recentEvents(nowMs: number, n = 4): TickEvent[] {
  const out: TickEvent[] = [];
  for (const type of ["open", "close"] as const) {
    const period = (type === "open" ? OPEN_PERIOD_S : CLOSE_PERIOD_S) * 1000;
    const k = Math.floor(nowMs / period);
    for (let i = 0; i < n; i++) out.push(eventAt(type, k - i));
  }
  return out.sort((a, b) => b.at - a.at).slice(0, n);
}

export const eventText = (e: TickEvent) => `${e.region}의 ${PATH_NAME[e.path]} 한 곳이 문을 ${e.type === "open" ? "열었어요" : "닫았어요"}`;

export function ago(nowMs: number, at: number): string {
  const s = Math.max(0, Math.round((nowMs - at) / 1000));
  return s < 30 ? "방금" : s < 90 ? "1분 전" : `${Math.round(s / 60)}분 전`;
}
