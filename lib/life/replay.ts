// 한 판 다시 굴리기(2026-12-01 한마디): 화면이 엔진에 넘긴 값(next의 답, 투자 방식 버튼)을 차례대로 적어 두었다가
// 서버가 같은 씨앗으로 다시 굴려 사망 나이와 결말 이름을 직접 낸다. 브라우저가 보낸 결말을 믿지 않으려는 장치다.
import { lifeRun, type Answer, type Life } from "./simulate";

/** a: next()에 넘긴 답(없으면 null) 차례대로, inv: [투자 방식을 물은 횟수 번호, 고른 MIXES 번호] */
export interface Replay { a: (boolean | number | { i: number; name?: string } | null)[]; inv: [number, number][] }

export const REPLAY_MAX = 2000;

/** 화면 쪽 기록기. answer()는 next 직전에, invest()는 investPick 안에서 부른다 */
export function replayRecorder() {
  const r: Replay = { a: [], inv: [] };
  let calls = 0;
  return {
    data: r,
    answer(a: Answer) { r.a.push(a === undefined ? null : a); },
    invest(v: number | undefined) { if (v !== undefined) r.inv.push([calls, v]); calls++; },
  };
}

const isInt = (x: unknown, lo: number, hi: number): x is number => Number.isInteger(x) && (x as number) >= lo && (x as number) <= hi;

/** 밖에서 온 값을 Replay로 확인한다. 모양이 어긋나면 null */
export function parseReplay(x: unknown): Replay | null {
  if (!x || typeof x !== "object") return null;
  const { a, inv } = x as Record<string, unknown>;
  if (!Array.isArray(a) || !Array.isArray(inv) || a.length < 1 || a.length > REPLAY_MAX || inv.length > 200) return null;
  for (const v of a) {
    if (v === null || typeof v === "boolean" || isInt(v, 0, 20)) continue;
    if (typeof v === "object" && isInt((v as { i: unknown }).i, 0, 20)) {
      const n = (v as { name?: unknown }).name;
      if (n === undefined || (typeof n === "string" && n.length <= 20)) continue;
    }
    return null;
  }
  for (const p of inv) if (!Array.isArray(p) || p.length !== 2 || !isInt(p[0], 0, 200) || !isInt(p[1], 0, 50)) return null;
  return { a: a as Replay["a"], inv: inv as Replay["inv"] };
}

/** 같은 씨앗과 답으로 다시 굴린다. 마지막 답에서 꼭 끝나야 한다(남거나 모자라면 null) */
export function replayLife(seed: number, basis: "births" | "pop", r: Replay): Life | null {
  const inv = new Map(r.inv);
  let k = 0;
  const g = lifeRun(seed, { basis, interactive: true, investPick: () => inv.get(k++) });
  for (let i = 0; i < r.a.length; i++) {
    const s = g.next(r.a[i] ?? undefined);
    if (s.done) return i === r.a.length - 1 ? s.value : null;
  }
  return null;
}
