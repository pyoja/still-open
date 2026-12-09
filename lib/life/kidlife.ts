// 자녀 한 사람의 평생 이정표(가족 깊이 M1, 2026-12-08). 해마다 굴리지 않고, 태어날 때 한 번 통계 비율로 정한다.
// 내 인생과 같은 값을 쓴다: 대학 진학(P.collegeRate), 군 복무(P.serveRate), 평생 결혼(P.everMarry), 초혼 나이 분포, 첫 일자리까지 기다린 기간, 첫 일자리 업종.
// 꿈 카드의 대답(answer)은 여기서 정한 결과를 바꾸지 않는다. 결과를 받아들이는 말투만 바꾼다(intent/family-depth-m.md).
import { dist, num } from "../engine/data";
import type { Rng } from "../engine/rng";
import { P } from "./params";
import { parseBand, type Sex } from "./tables";
import { dreamOf } from "./content/pick";
import { pickGiven } from "./names";

export type KidTrack = "college" | "work" | "athlete";

export interface KidLife {
  /** 성 뺀 이름 */
  name: string;
  sex: Sex;
  /** 0 말수가 적다 · 1 잘 웃는다 · 2 고집이 세다(글 변주에만 쓴다) */
  temper: 0 | 1 | 2;
  /** 초등학생 때 적는 꿈(family.child_hope_job.elementary 상위 다섯) */
  dream: string;
  track: KidTrack;
  /** 운동부 아이가 열여덟 살에 실업, 프로 팀에 들어갔는가 */
  pro: boolean;
  /** 입대하는 아이 나이(아들이고 복무할 때만) */
  army: number | null;
  /** 첫 일자리 나이(프로 선수면 팀에 들어간 나이) */
  jobAge: number;
  /** 첫 일자리 업종(work.first_job.industry.dist) */
  job: string;
  /** 첫 일자리가 꿈과 같은 쪽인가(업종을 통계대로 뽑은 결과일 뿐, 대답과 무관) */
  dreamJob: boolean;
  marryAge: number | null;
  /** 첫 손주가 태어나는 아이 나이 */
  grandAge: number | null;
  /** 첫 손주(가족 깊이 L): 성 뺀 이름, 성별, 손주가 결혼하는 손주 나이(안 하면 null) */
  grand: { name: string; sex: Sex; marryAge: number | null } | null;
  /** 꿈 카드에서 고른 대답(0~2)과 그때 내 나이. 묻지 않았으면 없다 */
  answer?: number;
  askedAt?: number;
}

const band = (label: string) => {
  const [lo, hi] = parseBand(label);
  return { lo: Math.max(lo, 18), hi: hi >= 200 ? lo + 8 : hi };
};
const MARRY: Record<Sex, { lo: number; hi: number; w: number }[]> = {
  male: dist("family.first_marriage_age.husband.dist").map((d) => ({ ...band(d.label), w: d.value })),
  female: dist("family.first_marriage_age.wife.dist").map((d) => ({ ...band(d.label), w: d.value })),
};
const WAIT_M: Record<string, [number, number]> = { "3개월 미만": [0, 3], "3~6개월 미만": [3, 6], "6개월~1년 미만": [6, 12], "1~2년 미만": [12, 24], "2~3년 미만": [24, 36], "3년 이상": [36, 60] };
const WAIT = dist("work.first_job.wait.dist").map((d) => ({ range: WAIT_M[d.label], w: d.value }));
const INDUSTRY = dist("work.first_job.industry.dist");
const HAS_KIDS = num("family.kid_life.has_kids_if_married") / 100;
export const ATHLETE = num("family.kid_life.athlete_track") / 100;
const PRO = num("family.kid_life.athlete_pro") / 100;

/** 꿈과 같은 쪽으로 보는 업종 글자 */
const DREAM_FIELD: Record<string, string> = { 의사: "보건", 교사: "교육", 요리사: "음식점", 크리에이터: "정보통신" };

export function drawKidLife(rng: Rng, sex: Sex, name: string, avoid: string[] = []): KidLife {
  const temper = rng.int(0, 2) as 0 | 1 | 2;
  const dream = dreamOf(name);
  const athlete = dream === "운동선수" && rng.chance(ATHLETE);
  const pro = athlete && rng.chance(PRO);
  const college = rng.chance(P.collegeRate);
  const track: KidTrack = athlete ? "athlete" : college ? "college" : "work";
  const army = sex === "male" && rng.chance(P.serveRate) ? 20 : null;
  const w = rng.pickWeighted(WAIT, WAIT.map((x) => x.w)).range;
  const wait = Math.round(rng.int(w[0], w[1]) / 12);
  const ind = rng.pickWeighted(INDUSTRY, INDUSTRY.map((d) => d.value)).label;
  // 운동을 그만둔 아이는 일을 찾고, 대학에 간 아이는 졸업 뒤에 찾는다. 군대는 그 사이 두 해
  const jobAge = pro ? 18 : (college && !athlete ? 23 : 19) + (army !== null ? 2 : 0) + wait;
  const job = pro ? "운동" : ind;
  const field = DREAM_FIELD[dream];
  const dreamJob = pro || (!!field && ind.includes(field));
  let marryAge: number | null = null;
  if (rng.chance(P.everMarry)) {
    const r = rng.pickWeighted(MARRY[sex], MARRY[sex].map((x) => x.w));
    marryAge = Math.max(rng.int(r.lo, r.hi), jobAge + 1);
  }
  const grandAge = marryAge !== null && rng.chance(HAS_KIDS) ? marryAge + rng.int(1, 3) : null;
  // 첫 손주(가족 깊이 L): 위 굴림이 끝난 뒤에만 뽑아 앞의 값은 그대로다. 성별은 반반(형제자매와 같은 게임 가정), 결혼은 자녀와 같은 통계
  let grand: KidLife["grand"] = null;
  if (grandAge !== null) {
    const gs: Sex = rng.chance(0.5) ? "male" : "female";
    const gn = pickGiven(rng, gs, [name, ...avoid]);
    let gm: number | null = null;
    if (rng.chance(P.everMarry)) { const r = rng.pickWeighted(MARRY[gs], MARRY[gs].map((x) => x.w)); gm = rng.int(r.lo, r.hi); }
    grand = { name: gn, sex: gs, marryAge: gm };
  }
  return { name, sex, temper, dream, track, pro, army, jobAge, job, dreamJob, marryAge, grandAge, grand };
}

export type KidMile = "school" | "club" | "teen" | "match" | "suneung" | "grad" | "pro" | "quit" | "army" | "leave" | "discharge" | "job" | "wedding" | "grand" | "gschool" | "gwed" | "call" | "nine";

/** 이 아이가 올해(아이 나이 a) 맞는 이정표. 첫째의 입학은 초등 입학 카드(child_school)가 맡는다 */
export function kidMiles(k: KidLife, order: number, a: number): KidMile[] {
  const out: KidMile[] = [];
  if (a === 7 && order > 1) out.push("school");
  if (k.track === "athlete" && a === 10) out.push("club");
  if (a === 9) out.push("nine"); // 아홉 살 기질 줄(가족 깊이 L 다듬기)
  if (a === 14) out.push("teen");
  if (k.track === "athlete" && a === 15) out.push("match");
  if (a === 18) out.push(k.track === "college" ? "suneung" : k.track === "athlete" ? (k.pro ? "pro" : "quit") : "grad");
  if (k.army === a) out.push("army", "leave"); // 입영 날과 첫 휴가는 같은 해, 전역은 이듬해(복무 18개월, 부모 쪽에서 본 군대)
  if (k.army !== null && k.army + 1 === a) out.push("discharge");
  if (!k.pro && k.jobAge === a) out.push("job");
  if (k.marryAge === a) out.push("wedding");
  if (k.grandAge === a) out.push("grand");
  if (k.grandAge !== null && k.grandAge + 7 === a) out.push("gschool"); // 손주 초등 입학(아이 입학 줄과 같은 일곱 살)
  if (k.grandAge !== null && k.grand?.marryAge != null && k.grandAge + k.grand.marryAge === a) out.push("gwed");
  if (a === 27) out.push("call"); // 다 큰 아이와 연락하는 결(기질 따라, 가족 깊이 L 다듬기)
  return out;
}

/** 업종 이름을 글에 쓰는 일터 말로(지어낸 이름이 아니라 흔한 말) */
export function workplace(industry: string): string {
  const m: [string, string][] = [
    ["농업", "농장"], ["제조", "공장"], ["건설", "건설 현장"], ["도매", "유통 회사"], ["운수", "물류 회사"], ["음식점", "식당 주방"],
    ["정보통신", "소프트웨어 회사"], ["금융", "은행"], ["전문", "연구소"], ["사업시설", "시설 관리 회사"], ["공공", "구청"],
    ["교육", "학교"], ["보건", "병원"], ["예술", "공연장"], ["협회", "작은 사무실"], ["운동", "실업 팀"],
  ];
  return m.find(([k]) => industry.includes(k))?.[1] ?? "회사";
}
