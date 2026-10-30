"use client";
// 브라우저에만 있는 값(시각·저장된 기록·움직임 줄이기)을 읽는 훅. 서버 렌더에서는 늘 같은 빈 값이라 화면이 어긋나지 않는다.
import { useMemo, useSyncExternalStore } from "react";
import { GAME_KEY, RUNS_KEY, parseGame, parseRuns } from "@/lib/records/store";
import { LIVES_KEY, parseLives } from "@/lib/records/life-store";

const EVT = "born-in-korea:change";

function subscribeStorage(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVT, cb);
  };
}
/** 같은 탭에서 기록을 바꾼 뒤 화면에 알린다 */
export const notifyChange = () => window.dispatchEvent(new Event(EVT));

function read(key: string, fallback: string | null): string | null {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function useRuns() {
  const raw = useSyncExternalStore(subscribeStorage, () => read(RUNS_KEY, "[]"), () => "[]");
  return useMemo(() => parseRuns(raw), [raw]);
}

/** 끝낸 인생 기록(일생 편). saveLife 가 저장하면 notifyChange 로 화면에 알린다 */
export function useLifeRecords() {
  const raw = useSyncExternalStore(subscribeStorage, () => read(LIVES_KEY, "[]"), () => "[]");
  return useMemo(() => parseLives(raw), [raw]);
}

export function useSavedGame() {
  const raw = useSyncExternalStore(subscribeStorage, () => read(GAME_KEY, null), () => null);
  return useMemo(() => parseGame(raw), [raw]);
}

const subscribers = new Map<number, (cb: () => void) => () => void>();
/** ms마다 바뀌는 지금 시각(ms). 서버 렌더에서는 0 */
export function useNow(ms = 1000) {
  let sub = subscribers.get(ms);
  if (!sub) {
    sub = (cb) => {
      const t = setInterval(cb, ms);
      return () => clearInterval(t);
    };
    subscribers.set(ms, sub);
  }
  return useSyncExternalStore(sub, () => Math.floor(Date.now() / ms) * ms, () => 0);
}

function subscribeMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
export function useReducedMotion() {
  return useSyncExternalStore(subscribeMotion, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);
}
