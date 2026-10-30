// 공유 링크 규칙: 씨앗값 하나만 주소에 싣는다. 이름·연락처·개인정보는 절대 넣지 않는다.
// 같은 씨앗값이면 같은 출생·같은 이름·같은 기본 인생이 다시 나온다(엔진이 결정적이다).
// 형식: /life?seed=<1~2,000,000,000>&b=<births|pop>[&friend=<1~4>]
//   friend=n 은 "같은 날 태어난 사람(cohort.sameDay)의 n번째로 다시 살아 보기" 도전장이다.

export type ShareBasis = "births" | "pop";
export interface ShareParams { seed: number; basis: ShareBasis; friend?: number }

/** LifeGame이 뽑는 씨앗값 범위(1 ~ 2,000,000,000) */
export const SEED_MAX = 2_000_000_000;
export const SHARE_PATH = "/life";
/** 같은 날 태어난 사람 수(cohort.sameDay 기본값과 같다) */
export const FRIEND_COUNT = 4;

const intIn = (v: string | null, lo: number, hi: number): number | null => {
  if (v === null || !/^\d{1,10}$/.test(v)) return null;
  const n = Number(v);
  return n >= lo && n <= hi ? n : null;
};

/** 공유 주소(경로+쿼리). 잘못된 값은 던지지 않고 가장 가까운 안전한 값으로 바로잡는다 */
export function encodeShare(p: ShareParams): string {
  const seed = Math.min(SEED_MAX, Math.max(1, Math.floor(p.seed) || 1));
  const q = new URLSearchParams({ seed: String(seed), b: p.basis === "pop" ? "pop" : "births" });
  const f = p.friend === undefined ? null : Math.floor(p.friend);
  if (f !== null && f >= 1 && f <= FRIEND_COUNT) q.set("friend", String(f));
  return `${SHARE_PATH}?${q.toString()}`;
}

/** 전체 주소(origin 포함) */
export function shareUrl(origin: string, p: ShareParams): string {
  return origin.replace(/\/+$/, "") + encodeShare(p);
}

/** location.search("?seed=…")를 읽는다. 씨앗값이 없거나 잘못되면 null → 평소처럼 새 인생을 시작한다 */
export function parseShareQuery(search: string): ShareParams | null {
  const q = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const seed = intIn(q.get("seed"), 1, SEED_MAX);
  if (seed === null) return null;
  const basis: ShareBasis = q.get("b") === "pop" ? "pop" : "births";
  const friend = intIn(q.get("friend"), 1, FRIEND_COUNT);
  return friend === null ? { seed, basis } : { seed, basis, friend };
}

/** 전체 주소나 경로+쿼리 문자열을 읽는다 */
export function decodeShare(url: string): ShareParams | null {
  const i = url.indexOf("?");
  if (i < 0) return null;
  const hash = url.indexOf("#", i);
  return parseShareQuery(url.slice(i, hash < 0 ? undefined : hash));
}

/** cohort.sameDay 가 i번째(0부터) 이웃에게 주는 씨앗값과 같은 식 */
export function friendSeed(seed: number, i: number): number {
  return ((seed * 7919 + (i + 1) * 104729) % 2_000_000_000) + 1;
}

/** 실제로 시작할 씨앗값: friend 가 있으면 그 이웃의 씨앗값, 없으면 그대로 */
export function startSeed(p: ShareParams): number {
  return p.friend ? friendSeed(p.seed, p.friend - 1) : p.seed;
}
