// 결과 공유 링크(/r/<코드>): 끝난 인생의 결과를 주소 하나에 싣는다. 서버 저장 없음.
// 코드 = "1|태어난 곳|m·f|나이|결말 이름|마지막 줄 번호|일|이름"을 UTF-8 → base64url로 바꾼 것.
// 주소는 누구나 지어낼 수 있으니 열 때 모든 칸을 확인한다: 곳·일은 데이터 목록에 있어야 하고, 마지막 줄은 엔진 문장 번호(FINAL_LINES)만 받는다.
// 커스텀 판은 직접 적은 이름일 수 있어 이름을 싣지 않는다(lib/life/share.ts와 같은 규칙).
import { dist } from "../engine/data";
import { checkNote } from "../voices/voices";
import { FINAL_LINES } from "./cause";
import { lifeTitle } from "./ending";
import type { Life } from "./simulate";
import type { Sex } from "./tables";

export interface SharedResult {
  region: string;
  sex: Sex;
  age: number;
  /** 결말 이름(lifeTitle) */
  title: string;
  /** 마지막 장면의 마지막 줄 */
  last: string;
  /** 마지막으로 일한 분야(산업 이름 또는 "자영업"). 일한 적 없으면 null */
  job: string | null;
  /** 씨앗값으로 지어진 이름. 커스텀 판이면 null */
  name: string | null;
}

export const RESULT_PATH = "/r/";
const SELF = "자영업";
const REGIONS = new Set([...dist("region.births.sigungu"), ...dist("region.pop.sigungu")].map((d) => d.label));
const JOBS = new Set([...dist("work.first_job.industry.dist").map((d) => d.label), SELF]);
const TITLE = /^[가-힣 ]{2,20}$/;
const NAME = /^[가-힣]{2,5}$/;

/** 끝난 인생에서 공유할 값만 뽑는다 */
export function resultOf(life: Life, name: string): SharedResult {
  const work = [...life.rows].reverse().find((r) => r.status === "job" || r.status === "selfemp");
  const job = !work ? null : work.status === "selfemp" ? SELF : life.job?.industry ?? null;
  return { region: life.region, sex: life.sex, age: life.deathAge, title: lifeTitle(life).title, last: life.deathLines[1], job, name: life.custom ? null : name };
}

const toB64 = (s: string) => {
  let bin = "";
  for (const b of new TextEncoder().encode(s)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromB64 = (s: string) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

export function encodeResult(r: SharedResult): string {
  const i = FINAL_LINES.indexOf(r.last);
  return toB64(["1", r.region, r.sex === "female" ? "f" : "m", String(r.age), r.title, String(Math.max(0, i)), r.job ?? "", r.name ?? ""].join("|"));
}

/** 잘못되었거나 지어낸 값이 섞인 코드는 null */
export function decodeResult(code: string): SharedResult | null {
  if (!/^[A-Za-z0-9_-]{8,400}$/.test(code)) return null;
  let parts: string[];
  try { parts = fromB64(code).split("|"); } catch { return null; }
  if (parts.length !== 8 || parts[0] !== "1") return null;
  const [, region, sx, ageS, title, lastS, job, name] = parts;
  if (!REGIONS.has(region) || (sx !== "m" && sx !== "f")) return null;
  if (!/^\d{1,3}$/.test(ageS) || Number(ageS) > 120) return null;
  if (!TITLE.test(title) || !checkNote(title).ok) return null;
  if (!/^\d{1,3}$/.test(lastS) || Number(lastS) >= FINAL_LINES.length) return null;
  if (job && !JOBS.has(job)) return null;
  if (name && (!NAME.test(name) || !checkNote(name).ok)) return null;
  return { region, sex: sx === "f" ? "female" : "male", age: Number(ageS), title, last: FINAL_LINES[Number(lastS)], job: job || null, name: name || null };
}

export function resultUrl(origin: string, r: SharedResult): string {
  return origin.replace(/\/+$/, "") + RESULT_PATH + encodeResult(r);
}
