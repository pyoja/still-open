// 이야기 줄과 작은 선택을 "고르는 규칙". 별도 난수 줄기(root.fork("story"))만 쓴다 — 통계를 맞춘 줄기에 영향이 없다.
// 반복 방지: 쿨다운 · 같은 해 같은 태그 금지 · 가까운 해에 쓴 태그 감점 · 처지 가산 · 오래 안 나온 영역 보정 · 변주 문장.
import type { Rng } from "../../engine/rng";
import { dist } from "../../engine/data";
import { fillSlots } from "../josa";
import { petKind, randomName, siblingName } from "../names";
const formatMan = (man: number) => (man >= 10000 ? `${Math.floor(man / 10000)}억 ${(man % 10000).toLocaleString("ko-KR")}만 원`.replace(" 0만 원", " 원") : `${man.toLocaleString("ko-KR")}만 원`);
import type { Sex } from "../tables";
import type { LifeEvent, States } from "../events";
import { CAST_MEM, CAST_ROLES, FAMILY_ROLES, type CastRole, type FamilyRole } from "./cast";
import { EARLY_POOL_SIZE } from "./early_pool";
import { TODDLER_POOL_SIZE } from "./toddler_pool";
import { KIND_MEM, PET_KINDS } from "./pet_cards";
import { MONEY_SLOTS, type Area, type ChoiceDef, type Cond, type Family, type ParentWork, type SCtx, type StoryDef, type Tone } from "./types";

/** 아이 곁 한 줄(child_lines.ts)의 아이디 머리. 세부 태그는 이야기마다 달라 연속한 해에 같은 태그가 나오지 않는다 */
export const KID_DAILY = "kd_";
export const DOMAINS = ["가족", "건강", "돈", "사람", "학업", "일", "동네", "마음"];
/** 연봉 슬롯: 지금 연봉에 배수를 곱한 값(선택지 설명용). 위로금은 월급 서른 달 치 */
const SALARY_MULT: Record<string, number> = { 연봉: 1, 연봉조금: 1.05, 연봉올림: 1.08, 연봉이직: 1.1, 연봉크게: 1.12 };
const SALARY_SLOTS = [...Object.keys(SALARY_MULT), "위로금"];
export const SLOTS = ["이름", "엄마", "아빠", "부모", "내호칭", "가운데", "첫째나이", "꿈", "자녀", "손주", "조부모", "떠난부모", "동네", "시도", "집", "동생", "손위", "형제", "막내나이", "배우자호칭", "연인", "연인정보", "반려종", ...SALARY_SLOTS, ...CAST_ROLES, ...FAMILY_ROLES, ...MONEY_SLOTS];

const METRO = ["서울", "경기", "인천"];
export const areaOf = (region: string): Area => (region.endsWith("군") ? "rural" : METRO.includes(region.split(" ")[0]) ? "metro" : "city");

export function homeNoun(area: Area, quintile: number): string {
  if (area === "rural") return "시골집";
  if (quintile === 1 && area === "metro") return "반지하방";
  if (quintile <= 2) return "빌라";
  return "아파트";
}

/** 출생 때 한 번 정하는 집안 설정. 형제 순서는 출생 순위 통계 비중(birth.order.dist)대로, 나머지는 허구 */
export function drawFamily(rs: Rng, area: Area, quintile: number, orderShare: number[], seed: number, sex: Sex, name?: string): Family {
  const order = rs.pickWeighted([1, 2, 3] as const, orderShare);
  const wParent: [ParentWork, number][] = [
    ["dual", 0.42 + 0.03 * quintile],
    ["single", 0.28],
    ["shop", area === "rural" ? 0.1 : 0.16],
    ["shift", quintile <= 2 ? 0.16 : 0.08],
    ["farm", area === "rural" ? 0.5 : 0],
  ];
  const parent = rs.pickWeighted(wParent.map((x) => x[0]), wParent.map((x) => x[1]));
  const hasYounger = rs.chance(order === 3 ? 0.2 : 0.4);
  const youngerAt = hasYounger ? rs.int(2, 6) : null;
  const youngerSex: Sex = rs.chance(0.5) ? "male" : "female";
  const elderSex: Sex = rs.chance(0.5) ? "male" : "female";
  const grand = rs.chance(area === "rural" ? 0.6 : 0.4);
  // 형제 이름은 난수 줄기(rs)를 쓰지 않고 씨앗값에서 따로 뽑는다(다른 굴림이 그대로)
  const me = (name ?? randomName(seed, sex)).slice(1); // 커스텀 이름이면 그 이름과 겹치지 않게
  const elderName = siblingName(seed, elderSex, "elder", [me]);
  const youngerName = siblingName(seed, youngerSex, "younger", [me, elderName]);
  return { order, parent, youngerAt, youngerSex, elderSex, elderName, youngerName, grand };
}

const SCENERY = ["날씨", "장마", "장마공기", "폭염", "한파", "벚꽃", "단풍", "첫눈", "눈길", "밤하늘"];

// ───────── 문장 채우기 ─────────
const batchim = (ch: string) => {
  const c = ch.charCodeAt(0) - 0xac00;
  return c >= 0 && c <= 11171 && c % 28 !== 0;
};
const rieul = (ch: string) => (ch.charCodeAt(0) - 0xac00) % 28 === 8;
const JOSA: [RegExp, (b: boolean, r: boolean) => string][] = [
  [/(.)\(이\)가/g, (b) => (b ? "이" : "가")],
  [/(.)\(은\)는/g, (b) => (b ? "은" : "는")],
  [/(.)\(을\)를/g, (b) => (b ? "을" : "를")],
  [/(.)\(과\)와/g, (b) => (b ? "과" : "와")],
  [/(.)\(이\)라고/g, (b) => (b ? "이라고" : "라고")],
  [/(.)\(으\)로/g, (b, r) => (b && !r ? "으로" : "로")],
];

/** 문자열을 0 이상의 정수로(난수 줄기를 쓰지 않고 이름에서 정해지는 값) */
function hashStr(key: string): number {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13;
  return h >>> 0;
}
/** 스무 살이 넘어도 "엄마, 아빠"로 부르는 사람(가까운 사이). 비율은 게임 속 가정이다(어머니 쪽 40%, 아버지 쪽 25%) */
const STAY_MOM = 40, STAY_DAD = 25;
const parentWord = (c: SCtx, mom: boolean) => {
  if (c.age < 20 || hashStr(`${mom ? "엄마" : "아빠"}|${c.name}|${c.region}`) % 100 < (mom ? STAY_MOM : STAY_DAD)) return mom ? "엄마" : "아빠";
  return mom ? "어머니" : "아버지";
};
/** 초등학생 희망 직업 상위 다섯(교육부·직업능력연구원 2024, C 등급). 아이 이름으로 하나를 정해 평생 같은 꿈을 말한다 */
const HOPE_JOB = dist("family.child_hope_job.elementary").filter((d) => d.label !== "그 밖의 직업" && d.label !== "희망 직업 없음"); // 꿈은 이름 있는 상위 5개 안에서
export function dreamOf(kidName: string): string {
  const total = HOPE_JOB.reduce((a, d) => a + d.value, 0);
  let x = (hashStr(`꿈|${kidName}`) % 10000) / 10000 * total;
  for (const d of HOPE_JOB) { if (x < d.value) return d.label; x -= d.value; }
  return HOPE_JOB[0].label;
}

export function slotValue(slot: string, c: SCtx): string {
  switch (slot) {
    case "이름": return c.name;
    case "엄마": return parentWord(c, true);
    case "아빠": return parentWord(c, false);
    // 두 분이 다 계시면 "부모님", 한 분이면 그분 호칭, 아무도 안 계시면 "가족"(가족 깊이 M: 한 분만 계신 해의 "부모님" 복수 문장)
    case "부모": return !c.par || (c.par.mother && c.par.father) ? "부모님" : c.par.mother ? parentWord(c, true) : c.par.father ? parentWord(c, false) : "가족";
    case "내호칭": return c.sex === "male" ? "아빠" : "엄마";
    case "가운데": return c.kidList?.[1]?.name ?? "둘째";
    case "첫째나이": return c.kidList?.[0] ? nativeAge(c.kidList[0].age) : "어린";
    case "꿈": return c.focus?.dream ?? dreamOf(c.kidList?.[0]?.name ?? c.name);
    case "자녀": return c.focus?.name ?? c.kidList?.[0]?.name ?? "아이";
    case "손주": return c.focus?.grand ?? "손주";
    case "조부모": return c.par?.mother ? "할아버지" : "할머니"; // 아이 쪽에서 본 떠난 분. 두 분 다 떠났으면 어머니 쪽으로 부른다
    case "동네": return c.region.split(" ").slice(1).join(" ") || c.region;
    case "시도": return c.sido;
    case "떠난부모": return c.par?.who || "부모님";
    case "집": return homeNoun(c.area, c.quintile);
    case "동생": return c.family.youngerAt === null ? "동생" : `${c.family.youngerSex === "male" ? "남동생" : "여동생"} ${c.family.youngerName}`;
    case "손위": return `${c.sex === "male" ? (c.family.elderSex === "male" ? "형" : "누나") : c.family.elderSex === "male" ? "오빠" : "언니"} ${c.family.elderName}`;
    case "형제": return c.family.order > 1 ? slotValue("손위", c) : slotValue("동생", c); // 손위가 있으면 손위, 없으면 동생(형제 이야기, 가족 깊이 M5)
    case "월급": case "통장": case "밀린돈": case "가게": return c.money[slot];
    case "위로금": return c.annual === undefined ? "월급 두어 해 치" : formatMan(Math.round(c.annual * 2));
    case "연봉": case "연봉조금": case "연봉올림": case "연봉이직": case "연봉크게": return c.annual === undefined ? "지금 연봉" : formatMan(Math.round(c.annual * SALARY_MULT[slot]));
    case "막내나이": return c.kidAge === null ? "어린" : nativeAge(c.kidAge);
    case "배우자호칭": return c.sex === "male" ? "아내" : "남편";
    case "연인": return c.cast.연인 ?? c.cast.배우자 ?? "사귀는 사람";
    case "반려종": return PET_KINDS.find((k) => c.mem.has(KIND_MEM[k])) ?? petKind(c.cast.반려); // 카드로 고른 종류가 먼저, 없으면 이름으로 짐작
    case "연인정보": return c.cast.연인정보 ?? "비슷한 또래의 직장인";
    default:
      if ((FAMILY_ROLES as readonly string[]).includes(slot)) return c.cast[slot as FamilyRole] ?? (slot === "배우자" ? (c.sex === "male" ? "아내" : "남편") : slot);
      return (CAST_ROLES as readonly string[]).includes(slot) ? c.cast[slot as CastRole] : `{${slot}}`;
  }
}

const ONES = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"];
const TENS = ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"];
/** 나이를 입말로("일곱 살", "열여섯 살", "스무 살"). 숫자를 문장에 쓰지 못하는 규칙 때문에 글자로 만든다 */
export function nativeAge(n: number): string {
  if (n <= 0) return "갓난";
  if (n === 20) return "스무 살";
  if (n >= 100) return "백 살";
  return `${TENS[Math.floor(n / 10)]}${ONES[n % 10]} 살`;
}

export function fill(text: string, c: SCtx): string {
  let out = fillSlots(text, (s) => slotValue(s, c));
  if (out.includes(")")) for (const [re, f] of JOSA) out = out.replace(re, (_, ch: string) => ch + f(batchim(ch), rieul(ch)));
  return out;
}

// ───────── 조건 ─────────
const DEATH_WORDS = /떠나|세상을|산소|기일|영정|장례|유품|상속|돌아가셨|부고|제사|추모|떠난/;
/** 줄 속 "어머니, 아버지, 부모님" 말이 가족 칸(살아 계신지)과 어긋나지 않는지. 떠남을 다루는 줄은 직접 조건(parents, parLeft)을 쓴다 */
/** 조연 이름 게이트: 문장에 {친구} 같은 조연 이름이 있으면 그 사람을 이미 만났어야 한다. 만남 문장(그 기억을 남기거나 아직 없을 때만 나오는 문장)은 반대로 아직 못 만났을 때만 나온다 */
export function castOk(text: string, c: SCtx, intro: (mem: string) => boolean): boolean {
  for (const role of CAST_ROLES) {
    const mem = CAST_MEM[role];
    if (!mem || !text.includes(`{${role}}`)) continue;
    if (c.mem.has(mem) === intro(mem)) return false;
  }
  return true;
}
/** 자녀 이름 게이트: {가운데}는 셋 이상일 때, {첫째}와 {막내}를 한 줄에 함께 부르면 둘 이상일 때만 */
export function kinOk(text: string, c: SCtx): boolean {
  const n = c.kidList?.length ?? c.children;
  if (text.includes("{가운데}") && n < 3) return false;
  if (text.includes("{첫째}") && text.includes("{막내}") && n < 2) return false;
  return true;
}
/** 자녀 이정표 게이트(가족 깊이 M): 손주, 자녀 결혼, 자녀 입대를 말하는 줄은 아이의 기록(kidlife.ts)이 그 단계에 왔을 때만 */
const GRAND_WORDS = /손주|손녀|손자/;
export function kinLifeOk(text: string, tags: readonly string[], c: SCtx): boolean {
  const k = c.kin;
  if (!k) return true;
  if (tags.includes("손주없음")) return !k.grand;
  if (GRAND_WORDS.test(text) && !k.grand) return false;
  if ((tags.includes("자녀결혼") || tags.includes("자녀결혼지원")) && !k.wed) return false;
  if (tags.includes("자녀결혼앞") && !k.wedSoon) return false;
  if (tags.includes("자녀입대") && !k.enlist) return false;
  return true;
}
const storyIntro = (d: StoryDef, v: number) => (mem: string) => !!d.sets?.includes(mem) || !!d.vsets?.[v]?.includes(mem) || ([] as string[]).concat(d.when?.noMem ?? []).includes(mem);
const choiceIntro = (d: ChoiceDef) => (mem: string) => ([] as string[]).concat(d.when?.noMem ?? []).includes(mem);

export function parentWordsOk(text: string, c: SCtx): boolean {
  const p = c.par;
  if (!p || DEATH_WORDS.test(text)) return true;
  // 할아버지, 시어머니처럼 앞에 붙은 말은 내 부모가 아니다
  if (/(?<![할시])(어머니|어머님)|엄마/.test(text) && !p.mother) return false;
  if (/(?<![할시])(아버지|아버님)|아빠/.test(text) && !p.father) return false;
  // "부모님"은 두 분이 다 계실 때만(가족 깊이 S5). 시부모님, 양가는 한 분이라도 계시면 된다
  if (/(?<![시])부모님/.test(text) && !/양가/.test(text) && !(p.mother && p.father)) return false;
  if (/부모님|양가/.test(text) && !p.mother && !p.father) return false;
  return true;
}
const parentExplicit = (w: Cond | undefined) => w?.parents !== undefined || w?.parLeft !== undefined;
/** 첫 중대 결정 풀 번호: 이 사람의 이름, 형제 이름, 고향(모두 씨앗에서 정해진다)을 섞어 0부터 풀 크기 미만의 수로. 난수 줄기를 쓰지 않아 다른 굴림이 그대로다 */
export function earlyIdx(c: SCtx): number {
  let h = 2166136261;
  for (const ch of `첫결정|${c.earlyKey ?? `${c.name}|${c.family.elderName}|${c.family.youngerName}`}|${c.region}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13;
  return (h >>> 0) % EARLY_POOL_SIZE;
}
/** 두 번째 걸음마 결정 풀 번호(11차 N1): earlyIdx와 같은 재료에 다른 소금을 섞는다 */
export function toddlerIdx(c: SCtx): number {
  let h = 2166136261;
  for (const ch of `두번째결정|${c.earlyKey ?? `${c.name}|${c.family.elderName}|${c.family.youngerName}`}|${c.region}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13;
  return (h >>> 0) % TODDLER_POOL_SIZE;
}
export function matches(w: Cond | undefined, c: SCtx): boolean {
  if (!w) return true;
  if (w.early !== undefined && earlyIdx(c) !== w.early) return false;
  if (w.early2 !== undefined && toddlerIdx(c) !== w.early2) return false;
  if (w.notEarly2 !== undefined && toddlerIdx(c) === w.notEarly2) return false;
  const f = c.family;
  if (w.status && !w.status.includes(c.status)) return false;
  if (w.area && !w.area.includes(c.area)) return false;
  if (w.q && (c.quintile < w.q[0] || c.quintile > w.q[1])) return false;
  if (w.sex && w.sex !== c.sex) return false;
  if (w.order && !w.order.includes(f.order)) return false;
  if (w.parent && !w.parent.includes(f.parent)) return false;
  if (w.younger === "now" && f.youngerAt !== c.age) return false;
  if (w.younger === "has" && !(f.youngerAt !== null && f.youngerAt <= c.age)) return false;
  if (w.younger === "none" && !(f.youngerAt === null || f.youngerAt > c.age)) return false;
  if (w.sib && !(f.order > 1 || (f.youngerAt !== null && f.youngerAt <= c.age))) return false;
  if (w.grand !== undefined && w.grand !== f.grand) return false;
  if (w.enlistNext && !c.enlistNext) return false;
  if (w.yin && (c.yin < w.yin[0] || c.yin > w.yin[1])) return false;
  if (w.career) { const k = c.career ?? c.yin; if (k < w.career[0] || k > w.career[1]) return false; }
  if (w.marital && !w.marital.includes(c.marital)) return false;
  if (w.kids !== undefined && w.kids !== c.children > 0) return false;
  if (w.owner !== undefined && w.owner !== c.owner) return false;
  if (w.mem !== undefined) {
    const at = c.mem.get(w.mem);
    if (at === undefined) return false;
    if (w.memAgo && (c.age - at < w.memAgo[0] || c.age - at > w.memAgo[1])) return false;
  }
  if (w.noMem !== undefined && ([] as string[]).concat(w.noMem).some((m) => c.mem.has(m))) return false;
  if (w.industry && !(c.job && w.industry.some((k) => c.job!.industry.includes(k)))) return false;
  if (w.noIndustry && c.job && w.noIndustry.some((k) => c.job!.industry.includes(k))) return false;
  if (w.size && !(c.job && w.size.includes(c.job.size))) return false;
  if (w.jobType && !(c.job && w.jobType.includes(c.job.type))) return false;
  if (w.shop && !(c.shop && w.shop.includes(c.shop))) return false;
  if (w.kid && !(c.kidAge !== null && c.kidAge >= w.kid[0] && c.kidAge <= w.kid[1])) return false;
  if (w.kid1) {
    const a = c.kidList?.[0]?.age;
    if (a === undefined || a < w.kid1[0] || a > w.kid1[1]) return false;
  }
  if (w.mYears && (c.mYears < w.mYears[0] || c.mYears > w.mYears[1])) return false;
  if (w.parents && c.par) {
    const n = (c.par.mother ? 1 : 0) + (c.par.father ? 1 : 0);
    if (n < w.parents[0] || n > w.parents[1]) return false;
  }
  if (w.parLeft && !(c.par && c.par.left)) return false;
  if (w.focus && !c.focus) return false;
  return true;
}

// ───────── 고르는 상태 ─────────
export interface StoryState {
  last: Map<string, number>;
  used: Set<string>;
  log: { age: number; tags: string[] }[];
  mem: Map<string, number>;
  /** 마지막으로 큰 갈림길이 나온 나이 */
  lastMajor: number;
  /** 이야기 id → 이번 인생에서 이미 쓴 변주 번호(한 판 안 같은 문장 0) */
  seenV: Map<string, Set<number>>;
}
export const newStoryState = (): StoryState => ({ last: new Map(), used: new Set(), log: [], mem: new Map(), lastMajor: -99, seenV: new Map() });

/** 뽑힌 변주가 이미 쓰였으면 다음 안 쓴 변주로 넘긴다(난수는 한 번만 써서 다른 줄기에 영향이 없다). 다 썼으면 그대로 */
function freshVariant(s: StoryState, id: string, vi: number, n: number, ok: (v: number) => boolean = () => true): number {
  let seen = s.seenV.get(id);
  if (!seen) s.seenV.set(id, (seen = new Set()));
  for (let k = 0; k < n; k++) {
    const v = (vi + k) % n;
    if (!seen.has(v) && ok(v)) { seen.add(v); return v; }
  }
  for (let k = 0; k < n; k++) if (ok((vi + k) % n)) return (vi + k) % n; // 쓸 만한 변주를 다 썼으면 가족 칸과 맞는 것 중에서 다시 쓴다
  return vi;
}

const isDomain = (t: string) => DOMAINS.includes(t);
/** 지난 3년(올해 포함)에 이 태그가 몇 번 나왔나 */
const tagCount = (s: StoryState, tag: string, age: number) => s.log.reduce((n, l) => n + (l.age >= age - 3 && l.tags.includes(tag) ? 1 : 0), 0);

/** 영역 태그를 뺀 세부 태그가 지난 3년(올해 포함)에 가장 많이 나온 횟수 */
export const recentTag = (s: StoryState, tags: string[], age: number) => tags.filter((t) => !isDomain(t)).reduce((m, t) => Math.max(m, tagCount(s, t, age)), 0);

export function record(s: StoryState, id: string, tags: string[], age: number, mem?: string[]) {
  s.last.set(id, age);
  s.log.push({ age, tags });
  while (s.log.length > 0 && s.log[0].age < age - 3) s.log.shift(); // 3년 창 밖은 버린다
  for (const m of mem ?? []) s.mem.set(m, age);
}

export interface PickedLine { v: number; id: string; tags: string[]; text: string; tone: Tone; fx?: Partial<States>; def: StoryDef; back?: string }

/** 군 복무 중에는 when.status에 military가 든 줄과 선택, 부모님이 떠난 해의 작별 같은 예외만 후보가 된다(2026-11-10) */
export const militaryOk = (d: { when?: Cond }, c: SCtx) => c.status !== "military" || !!d.when?.status?.includes("military") || !!d.when?.parLeft;

const SPECIFIC: (keyof Cond)[] = ["area", "q", "order", "parent", "younger", "grand", "mem", "sex"];

/** 이 나이·처지에서 한 해에 몇 줄을 흘릴지 */
export function targetLines(c: SCtx, u: number): number {
  // 2026-11-05 사용자 결정: 한 해에 2~4줄, 대신 구체적으로(예전 3~5줄)
  if (c.age <= 12) return u < 0.5 ? 2 : 3;
  if (c.status === "military") return u < 0.5 ? 2 : 3;
  if (c.age <= 19 || c.status === "college") return u < 0.4 ? 2 : u < 0.85 ? 3 : 4;
  if (c.age >= 60) return u < 0.5 ? 2 : 3;
  const working = c.status === "job" || c.status === "selfemp";
  return working ? (u < 0.4 ? 2 : u < 0.85 ? 3 : 4) : u < 0.5 ? 2 : 3;
}

const buckets = new WeakMap<readonly { ages: [number, number] }[], { ages: [number, number] }[][]>();
/** 나이별로 미리 걸러 둔 목록(해마다 전체를 훑지 않으려고) */
function forAge<T extends { ages: [number, number] }>(defs: readonly T[], age: number): T[] {
  let b = buckets.get(defs);
  if (!b) {
    b = Array.from({ length: 121 }, (_, a) => defs.filter((d) => a >= d.ages[0] && a <= d.ages[1]));
    buckets.set(defs, b);
  }
  return b[Math.min(age, 120)] as T[];
}

export function pickStories(rs: Rng, c: SCtx, s: StoryState, defs: readonly StoryDef[]): PickedLine[] {
  let target = targetLines(c, rs.next());
  const out: PickedLine[] = [];
  const yearTags = new Set<string>();
  const take = (d: StoryDef) => {
    const explicit = parentExplicit(d.when);
    const vi = freshVariant(s, d.id, rs.int(0, d.variants.length - 1), d.variants.length, (v) => (explicit || parentWordsOk(d.variants[v], c)) && castOk(d.variants[v], c, storyIntro(d, v)) && kinOk(d.variants[v], c) && kinLifeOk(d.variants[v], d.tags, c));
    if (d.once || d.at !== undefined) s.used.add(d.id);
    const text = fill(d.variants[vi], c);
    const memAt = d.recall && d.when?.mem !== undefined ? c.mem.get(d.when.mem) : undefined;
    record(s, d.id, d.tags, c.age, [...(d.sets ?? []), ...(d.vsets?.[vi] ?? [])]);
    for (const t of d.tags) if (!isDomain(t)) yearTags.add(t);
    out.push({ v: vi, id: d.id, tags: d.tags, text, tone: d.vtone ? d.vtone[vi] ?? "plain" : d.tone ?? "plain", fx: d.vfx ? d.vfx[vi] : d.fx, def: d, back: memAt !== undefined ? `${memAt}세 · ${fill(d.recall!, c)}` : undefined });
  };
  const ok = (d: StoryDef) => {
    if (c.age < d.ages[0] || c.age > d.ages[1]) return false;
    if (s.used.has(d.id)) return false;
    if (c.bigYear && d.tags.some((t) => SCENERY.includes(t))) return false;
    if (!militaryOk(d, c)) return false;
    const last = s.last.get(d.id);
    if (last !== undefined && c.age - last < (d.cooldown ?? 8)) return false;
    return matches(d.when, c) && d.variants.some((v, vi) => (parentExplicit(d.when) || parentWordsOk(v, c)) && castOk(v, c, storyIntro(d, vi)) && kinOk(v, c) && kinLifeOk(v, d.tags, c));
  };
  const pool = forAge(defs, c.age).filter(ok);
  for (const d of pool) if (d.at === c.age || d.when?.parLeft) take(d); // 부모님이 떠난 해의 작별 줄은 반드시 낸다
  const free = pool.filter((d) => d.at === undefined && !d.when?.parLeft);
  const others = free.filter((d) => !d.id.startsWith(KID_DAILY)); // 아이 곁 줄은 아래에서 한 해 한 줄만
  // 아이가 열여덟 살까지인 해에는 아이 곁의 한 줄을 먼저 하나 고른다(가족 깊이 S3, 2026-12-08)
  // 새 변주가 남은 이야기를 먼저 쓰고, 다 쓴 이야기는 변주를 모두 본 뒤에만 되풀이한다(가족 조건으로 못 쓰는 변주가 있으면 건너뛴다)
  if (c.kidAge !== null && c.kidAge <= 18) {
    const vOk = (d: StoryDef, v: number) => (parentExplicit(d.when) || parentWordsOk(d.variants[v], c)) && castOk(d.variants[v], c, storyIntro(d, v)) && kinOk(d.variants[v], c) && kinLifeOk(d.variants[v], d.tags, c);
    const kd = free.filter((d) => d.id.startsWith(KID_DAILY));
    const fresh = kd.filter((d) => d.variants.some((_, v) => !s.seenV.get(d.id)?.has(v) && vOk(d, v)));
    const done = kd.filter((d) => (s.seenV.get(d.id)?.size ?? 0) >= d.variants.length);
    const pickFrom = fresh.length > 0 ? fresh : done;
    if (pickFrom.length > 0) take(rs.pickWeighted(pickFrom, pickFrom.map((d) => d.w ?? 1)));
  }
  target = Math.min(target, out.length + Math.floor(others.length / 3)); // 풀이 얇으면 줄 수를 줄인다: 같은 줄이 곧 되풀이되는 것보다 낫다
  const domainCount = new Map<string, number>();
  for (const o of out) domainCount.set(o.tags[0], (domainCount.get(o.tags[0]) ?? 0) + 1);
  while (out.length < target) {
    const cand = others.filter((d) => !out.some((o) => o.id === d.id) && !d.tags.some((t) => !isDomain(t) && yearTags.has(t)));
    if (cand.length === 0) break;
    const score = cand.map((d) => {
      let w = d.w ?? 1;
      for (const t of d.tags) w *= Math.pow(isDomain(t) ? 0.7 : 0.3, tagCount(s, t, c.age));
      if (d.when && SPECIFIC.some((k) => d.when![k] !== undefined)) w *= 1.4;
      if (tagCount(s, d.tags[0], c.age) === 0) w *= 1.4;
      w *= Math.pow(0.5, domainCount.get(d.tags[0]) ?? 0); // 한 해에 영역이 한쪽으로 쏠리지 않게
      return w;
    });
    const d = rs.pickWeighted(cand, score);
    take(d);
    domainCount.set(d.tags[0], (domainCount.get(d.tags[0]) ?? 0) + 1);
  }
  return out;
}

// ───────── 작은 선택·중대 결정 ─────────
/** 이 처지에서 지금 물어도 되는 선택인가(나이 범위는 보지 않는다) */
export function choiceFits(d: ChoiceDef, c: SCtx, s: StoryState): boolean {
    const last = s.last.get(d.id);
    if (last !== undefined && c.age - last < (d.cooldown ?? 8)) return false;
    if (!militaryOk(d, c)) return false;
    return matches(d.when, c) && (parentExplicit(d.when) || parentWordsOk(d.title + " " + d.body, c)) && castOk(d.title + " " + d.body + " " + d.options.map((o) => o.line).join(" "), c, choiceIntro(d)) && kinOk(d.title + " " + d.body + " " + d.options.map((o) => o.line).join(" "), c) && kinLifeOk(d.title + " " + d.body + " " + d.options.map((o) => o.line).join(" "), d.tags, c);
}

export function pickChoice(rs: Rng, c: SCtx, s: StoryState, defs: readonly ChoiceDef[]): ChoiceDef | null {
  const okWhen = (d: ChoiceDef) => choiceFits(d, c, s);
  const ok = (d: ChoiceDef) => c.age >= d.ages[0] && c.age <= d.ages[1] && okWhen(d);
  const pool = forAge(defs, c.age).filter(ok);
  // 정해진 나이의 선택은 그 해에 못 물었으면(간격 규칙으로 밀림) 두 해까지 다음 해로 미룬다
  const must = pool.find((d) => d.at === c.age) ?? defs.find((d) => d.at !== undefined && d.at < c.age && c.age <= d.at + 2 && (d.when?.early2 === undefined || c.age <= d.ages[1]) && !s.last.has(d.id) && okWhen(d));
  if (must) return must;
  const cand = pool.filter((d) => d.at === undefined && d.gate === undefined && !(d.major && c.age - s.lastMajor < 3) && !d.tags.some((t) => !isDomain(t) && tagCount(s, t, c.age) >= 1));
  if (cand.length === 0) return null;
  const total = cand.reduce((a, d) => a + d.p, 0);
  if (!rs.chance(Math.min(0.5, total))) return null;
  return rs.pickWeighted(cand, cand.map((d) => d.p));
}

/** 선택지가 통장에 남기는 돈: 고정 금액에 월급 몇 달 치(cashMonths)를 더한다 */
export function optCash(o: { cash?: number; cashMonths?: number }, c: Pick<SCtx, "annual">): number | undefined {
  if (o.cashMonths === undefined) return o.cash;
  return (o.cash ?? 0) + Math.round(((c.annual ?? 0) / 12) * o.cashMonths);
}

export function compileChoice(d: ChoiceDef, c: SCtx): LifeEvent {
  return {
    id: d.id,
    title: fill(d.title, c),
    body: fill(d.body, c),
    p: 0,
    when: () => true,
    options: d.options.map((o) => ({ label: fill(o.label, c), line: fill(o.line, c), tone: o.tone, fx: o.fx, cash: optCash(o, c), chance: o.chance, desc: o.desc ? fill(o.desc, c) : undefined })),
    def: d.def,
    note: d.note ? () => ({ text: d.note!.text(), id: d.note!.id }) : undefined,
    major: d.major,
    layer: d.layer,
  };
}
