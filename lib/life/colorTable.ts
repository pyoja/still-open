// 인생 기록의 색 표(2026-11-13, intent/second-play-14.md 항목 1)와 분류 묶음(항목 4).
// 색은 글자 정규식이 아니라 "사건 id"로 정한다. 초록은 큰 전환과 좋은 일, 빨강은 큰 낙담.
// A등급은 언제나 칠하고, B등급은 logColor.ts의 간격 규칙(10줄 창 3줄, 연달아 금지, 한 해 3줄, 같은 id 5년에 한 번)을 따른다.
export type Color = "good" | "bad";
export type Grade = "A" | "B";

export interface ColorInput {
  id?: string;
  tone?: "good" | "bad" | "plain";
  text: string;
  cash?: number;
  help?: string;
  roll?: { pct: number; ok: boolean };
}
export interface ColorRule { c: Color; g: Grade; /** 창이 꽉 차도 한 칸 더 허용(첫 취업, 실직) */ prio?: boolean; when?: (l: ColorInput) => boolean }

const A = (c: Color, when?: ColorRule["when"]): ColorRule => ({ c, g: "A", when });
const B = (c: Color, when?: ColorRule["when"], prio = false): ColorRule => ({ c, g: "B", when, prio });

/** 사건 id → 색. 표에 없는 줄은 칠하지 않는다(애매하면 색 없음) */
export const COLOR_TABLE: Record<string, ColorRule> = {
  // narrate.ts가 만드는 줄(id는 n_로 시작)
  n_marry: A("good"), n_remarry: A("good"), n_kid: A("good"),
  n_widow: A("bad"), n_divorce: A("bad"),
  n_school6: B("good"), n_school13: B("good"), n_school16: B("good"),
  n_college_in: B("good"), n_firstjob: B("good", undefined, true), n_rehire: B("good"), n_discharge: B("good"),
  n_jobloss: B("bad", undefined, true), n_home: B("good"),
  // 이야기와 사건
  c2_sibling_now: B("good"), edu_in: B("good"),
  sal_promo: B("good"), sal_cut: B("bad", (l) => /깎|삭감|줄었|감봉/.test(l.text)),
  date_start: B("good"), cast_friend_meet: B("good"), cast_friend_high: B("good"),
  bigco_pass: B("good"), bigco_fail: B("bad"),
  shop_open: B("good"), shop_grow_corp: B("good"), shop_grow_end: B("good"),
  shop_close: B("bad", (l) => /문을 닫|폐업|접었/.test(l.text)),
  house_buy: B("good"), debt_relief: B("bad"),
  fm_pet_adopt: B("good"), pet_leave: B("bad"), fm_pet_farewell: B("bad"),
  health_dx: B("bad", (l) => l.tone === "bad"), l1_cancer_year: B("bad"),
  l1_parent_farewell: A("bad"), l1_parent_farewell_child: A("bad"), // 부모 별세
  csat_pick: B("good", (l) => !!l.roll?.ok),
};

/** shock_ 계열은 크게 잃었거나(3,000만 원 이상, 다침) 시험에서 떨어졌을 때만 빨강 */
const SHOCK_BAD = /떨어져|불합격|다쳤|사고|입원|골절/;
const DEATH = /세상을 떠|숨을 거|사망|생을 마/;
/** 사건 id 표를 먼저 보고, 없으면 id 접두사와 문장으로 찾는다. 줄에 색이 없으면 null */
export function ruleOf(l: ColorInput): ColorRule | null {
  const id = l.id ?? "";
  const r = COLOR_TABLE[id];
  if (r) return !r.when || r.when(l) ? r : null;
  if (id.startsWith("shock_")) return l.tone === "bad" && (Math.abs(l.cash ?? 0) >= 3000 || SHOCK_BAD.test(l.text)) ? B("bad") : null;
  if (l.tone === "bad" && DEATH.test(l.text) && !id.startsWith("pet_")) return A("bad"); // 마지막 해
  return null;
}

/** 분류 묶음(항목 4). 태그 첫 칸(영역)을 다섯 묶음으로 줄인다 */
export type Group = "family" | "people" | "work" | "money" | "mind";
export const GROUP_LABEL: Record<Group, string> = { family: "가족", people: "친구와 연애", work: "학교와 일", money: "돈과 몸", mind: "마음과 동네" };
const AREA_GROUP: Record<string, Group> = {
  가족: "family", 사람: "people", 학업: "work", 학교: "work", 일: "work", 돈: "money", 건강: "money", 마음: "mind", 동네: "mind",
};
const ID_GROUP: [RegExp, Group][] = [
  [/^(n_marry|n_remarry|n_divorce|n_widow|n_kid)$/, "family"],
  [/^(n_school|n_college|n_discharge|n_firstjob|n_rehire|n_jobloss|n_selfemp|n_retire|n_leave|n_job)/, "work"],
  [/^n_home$/, "money"],
  [/^(date_|cast_friend)/, "people"],
  [/^(sal_|shop_|bigco_|edu_|promotion|retire|csat|track|pre_mil|military)/, "work"],
  [/^(house_|debt_|wedding_cost|checkup|health_dx|jeonse)/, "money"],
  [/^(wedding_|divorce|partner)/, "family"],
  [/^shock_/, "mind"],
];
/** 줄 하나의 묶음. 태그가 없으면 id로, 그래도 없으면 마음과 동네 */
export function groupOf(l: { id?: string; tags?: string[] }): Group {
  const t = l.tags?.[0];
  if (t && AREA_GROUP[t]) return AREA_GROUP[t];
  const id = l.id ?? "";
  for (const [re, g] of ID_GROUP) if (re.test(id)) return g;
  return "mind";
}
