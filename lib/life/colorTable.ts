// 인생 기록의 색 표(2026-11-13, intent/second-play-14.md 항목 1).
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
  n_college_in: B("good"), n_firstjob: A("good"), n_rehire: B("good"), n_discharge: B("good"),
  n_jobloss: A("bad"), n_home: B("good"),
  // 이야기와 사건
  c2_sibling_now: A("good"), edu_in: B("good"),
  sal_promo: A("good"), sal_cut: B("bad", (l) => /깎|삭감|줄었|감봉/.test(l.text)),
  date_start: A("good"), love_end: A("bad"), cast_friend_meet: B("good"), cast_friend_high: B("good"), cast_friend_college: B("good"),
  bigco_pass: B("good"), bigco_fail: B("bad"),
  shop_open: A("good"), shop_grow_corp: B("good"), shop_grow_end: B("good"),
  shop_close: A("bad", (l) => /문을 닫|폐업|접었/.test(l.text)),
  house_buy: A("good"), debt_relief: B("bad"),
  fm_pet_adopt: B("good"), pet_leave: B("bad"),
  health_dx: B("bad", (l) => l.tone === "bad"), l1_cancer_year: B("bad"),
  l1_parent_farewell: A("bad"), l1_parent_farewell_child: A("bad"), // 부모 별세
  csat_pick: B("good", (l) => !!l.roll?.ok),
  // 시대의 큰 사건(2026-12-10): 부모 기억 가운데 힘들었던 쪽
  era_imf_hit: B("bad"), era_gfc_hit: B("bad"), era_covid_hit: B("bad"),
  // 3차 플레이(2026-11-14): 감동과 아픔을 조금 더 칠한다. 졸업식, 출생, 부부, 단짝
  c5_graduate_kinder: B("good"), c12_graduate: B("good"), s18_graduation: B("good"), partner: B("good"), early_sick_road: B("good"), love_card: A("good", (l) => l.tone === "good"), cast_friend_best: B("good"),
};

/** shock_ 계열(뜻밖의 일)은 말투(좋음, 나쁨)대로 칠한다. 칠하는 양은 logColor.ts의 간격 규칙이 줄인다 */
const DEATH = /세상을 떠|숨을 거|사망|생을 마/;
/** 사건 id 표를 먼저 보고, 없으면 id 접두사와 문장으로 찾는다. 줄에 색이 없으면 null */
export function ruleOf(l: ColorInput): ColorRule | null {
  const id = l.id ?? "";
  const r = COLOR_TABLE[id];
  if (r) return !r.when || r.when(l) ? r : null;
  if (id === "invest_year") return A(l.tone === "bad" ? "bad" : "good"); // 크게 오르거나 떨어진 해(2026-11-17 5차)
  if (id.startsWith("shock_")) return l.tone === "bad" ? B("bad") : l.tone === "good" ? B("good") : null;
  if (l.tone === "bad" && DEATH.test(l.text) && !id.startsWith("pet_")) return A("bad"); // 마지막 해
  return null;
}
