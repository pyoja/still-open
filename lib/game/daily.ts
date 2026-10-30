// 오늘의 공채: 한국 날짜로 씨앗을 정해, 그날은 누구나 같은 가게·같은 사람·같은 카드를 받는다.
import { simulateLife } from "../engine/simulate";
import { pickPath } from "./play";

/** 한국 날짜 "2026-10-30" */
export function dateKST(nowMs: number): string {
  return new Date(nowMs + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

export function dailySeed(date: string): number {
  let h = 2166136261;
  for (let i = 0; i < date.length; i++) h = Math.imul(h ^ date.charCodeAt(i), 16777619) >>> 0;
  return (h % 2 ** 30) + 1;
}

/** 오늘의 공채 미리보기: 업종과 가게 자리, 나이 */
export function dailyPreview(date: string) {
  const seed = dailySeed(date);
  const path = pickPath(seed);
  const life = simulateLife(seed, path);
  return { seed, path, region: life.start.region, age: life.start.age };
}
