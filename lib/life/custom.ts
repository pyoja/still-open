// 커스텀 모드(2026-11-17 F, intent/fourth-play-28.md D6): 이름, 성별, 태어날 시군구, 집안 형편만 정하고 나머지는 씨앗값대로 굴린다.
// 커스텀 판은 기록에 "커스텀"으로 남고 훈장, 도감, 첫 화면 통계에 섞이지 않는다. 이름은 이 브라우저 안에서만 쓰고 링크나 서버로 보내지 않는다.
import { dist } from "../engine/data";
import type { Sex } from "./tables";

export interface Custom {
  /** 성 붙인 이름(한글 2~5자, 첫 글자를 성으로 쓴다) */
  name?: string;
  sex?: Sex;
  /** 시군구(예: "경기 화성시") */
  region?: string;
  /** 집안 형편 1~5(facts.QUINTILE_NAME) */
  quintile?: number;
}

/** 고를 수 있는 시군구(출생 통계의 252곳), 시도별로 묶음 */
const BIRTHS = dist("region.births.sigungu");
const LABELS = BIRTHS.map((d) => d.label);
const LABEL_SET = new Set(LABELS);
export const SIDO_LIST: string[] = [...new Set(LABELS.map((l) => l.split(" ")[0]))].sort((a, b) => a.localeCompare(b, "ko"));
export const sigunguOf = (sido: string): string[] => LABELS.filter((l) => l.split(" ")[0] === sido).sort((a, b) => a.localeCompare(b, "ko"));

/** 시도만 고르고 시군구는 무작위일 때: 그 시도 안에서 출생 수 비례로 하나(u는 0~1 난수). 화면이 시작할 때 한 번 정해 링크에도 그대로 싣는다 */
export function pickInSido(sido: string, u: number): string {
  const rows = BIRTHS.filter((d) => d.label.split(" ")[0] === sido);
  let t = u * rows.reduce((s, d) => s + d.value, 0);
  for (const d of rows) { t -= d.value; if (t < 0) return d.label; }
  return rows[rows.length - 1].label;
}

/** 이름에 쓰지 않을 말(욕설, 성적인 말, 운영자 사칭) */
const BANNED = ["시발", "씨발", "씨바", "시바", "병신", "븅신", "개새", "새끼", "좆", "존나", "니미", "니애미", "느금", "섹스", "자지", "보지", "운영자", "관리자", "엿먹"];

/** 입력한 이름 다듬기: 빈칸을 지우고 완성된 한글 2~5자만 받는다. 비우면 "", 받을 수 없으면 ok: false와 이유 */
export function cleanName(raw: string): { ok: true; name: string } | { ok: false; why: string } {
  const s = raw.normalize("NFC").replace(/\s+/g, "");
  if (s === "") return { ok: true, name: "" };
  if (!/^[가-힣]+$/.test(s)) return { ok: false, why: "이름은 완성된 한글로만 적어 주세요." };
  if (s.length < 2 || s.length > 5) return { ok: false, why: "이름은 성을 붙여 2~5자로 적어 주세요." };
  if (BANNED.some((b) => s.includes(b))) return { ok: false, why: "쓸 수 없는 말이 들어 있습니다." };
  return { ok: true, name: s };
}

/** 잘못된 값은 버리고(무작위로 돌림) 남은 값만 돌려준다. 정한 것이 하나도 없으면 undefined(평소 판) */
export function cleanCustom(c: Partial<Record<keyof Custom, unknown>> | undefined): Custom | undefined {
  if (!c) return undefined;
  const out: Custom = {};
  if (typeof c.name === "string") { const n = cleanName(c.name); if (n.ok && n.name) out.name = n.name; }
  if (c.sex === "male" || c.sex === "female") out.sex = c.sex;
  if (typeof c.region === "string" && LABEL_SET.has(c.region)) out.region = c.region;
  if (typeof c.quintile === "number" && Number.isInteger(c.quintile) && c.quintile >= 1 && c.quintile <= 5) out.quintile = c.quintile;
  return Object.keys(out).length ? out : undefined;
}

/** 기록 id에 붙는 커스텀 표시(이름은 넣지 않는다). 같은 씨앗의 평소 판과 겹치지 않게 한다 */
export function customKey(c: Custom): string {
  return `c-${c.sex ?? "-"}-${c.region ?? "-"}-${c.quintile ?? "-"}`;
}
