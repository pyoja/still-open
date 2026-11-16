// 출생 신고서와 결과 화면이 보여 줄 값. 숫자는 data/*.json에서만 읽고, 어느 통계인지 id를 같이 돌려준다.
import { dist, num } from "../engine/data";
import { createRng, type Rng } from "../engine/rng";
import { P } from "./params";
import type { Family, ParentWork } from "./content";
import { peekBirth, peekFamily } from "./simulate";
import { LE, parseBand, QX, type Sex } from "./tables";
import { parentName, randomName, siblingName } from "./names";
import type { Custom } from "./custom";

export type HomeKind = "basement" | "villa" | "apartment" | "house";

const METRO = ["서울", "경기", "인천"];

/** 형편(1~5분위)과 동네로 어린 시절 집의 모양을 정한다 */
export function homeKind(region: string, quintile: number): HomeKind {
  const rural = region.endsWith("군");
  if (rural) return "house";
  if (quintile === 1 && METRO.includes(region.split(" ")[0])) return "basement";
  if (quintile <= 2) return "villa";
  return "apartment";
}

export const HOME_NAME: Record<HomeKind, string> = {
  basement: "반지하 빌라",
  villa: "빌라·다세대",
  apartment: "아파트",
  house: "시골 단독주택",
};

export const QUINTILE_NAME = ["하위 20%", "하위 20~40%", "중간 40~60%", "상위 20~40%", "상위 20%"];

const byLabel = (id: string, label: string) => dist(id).find((d) => d.label === label)!.value;

const ORDER_LABEL = ["첫째", "둘째", "셋째", "넷째 이상"];

/** 출생 신고서가 2026년생으로 적는 해 */
export const BIRTH_YEAR = 2026;

export type AreaKind = "대도시" | "중소도시" | "농어촌";
const BIG_CITY = ["서울", "부산", "대구", "인천", "광주", "대전", "울산"];

/** 시·군·구 이름으로 동네 유형. "군"으로 끝나면 농어촌(homeKind와 같은 규칙), 광역시·서울의 구는 대도시, 그 밖의 시는 중소도시 */
export function areaKind(region: string): AreaKind {
  if (region.endsWith("군")) return "농어촌";
  return BIG_CITY.includes(region.split(" ")[0]) ? "대도시" : "중소도시";
}

export interface Sibling { age: number; sex: Sex; term: string; /** 성 뺀 이름. 바로 위 형제자매는 가족 설정(elderName)과 같다 */ name: string }

export interface Parent { role: "어머니" | "아버지"; name: string; /** 내가 태어날 때 부모 나이 */ ageAtBirth: number; /** 생명표(life.qx)로 굴린 세상을 떠나는 나이 */ deathAge: number }

/** 가족 칸의 어머니·아버지: 이름은 지어내고(아버지 성 = 내 성), 떠나는 나이는 부모 성별 생명표로 굴린다(씨앗값 하나에서 항상 같은 값) */
export function parentsOf(seed: number, sex: Sex, motherAge: number, fatherAge: number, name?: string): Parent[] {
  const rng = createRng(seed).fork("parents");
  const die = (s: Sex, from: number) => { let a = from; while (a < 105 && !rng.chance(QX[s][Math.min(a, 100)])) a++; return a; };
  const surname = (name ?? randomName(seed, sex)).slice(0, 1); // 커스텀 이름이면 그 성
  return [
    { role: "어머니", name: parentName(seed * 7 + 1, "female"), ageAtBirth: motherAge, deathAge: die("female", motherAge) },
    { role: "아버지", name: parentName(seed * 7 + 2, "male", surname), ageAtBirth: fatherAge, deathAge: die("male", fatherAge) },
  ];
}

/** 5세가 되기 전에 숨질 확률(%) = 1 − Π(1 − qx[0..4]). 생명표(life.qx.<성별>)의 0~4세 사망확률로 계산 */
export function under5Death(sex: Sex): number {
  return 100 * (1 - QX[sex].slice(0, 5).reduce((p, q) => p * (1 - q), 1));
}

/** 위로 형제자매와 부모 나이 — 씨앗값 하나에서 항상 같은 값. 출산 순위는 birth.order.dist, 어머니 나이는 birth.mother_age.dist, 아버지는 어머니보다 P.spouseAgeGap세 많게 */
export function familyOf(seed: number, sex: Sex, fam?: Family, name?: string): { order: number; older: Sibling[]; motherAge: number; fatherAge: number; month: number } {
  const rng: Rng = createRng(seed).fork("certificate");
  const orders = dist("birth.order.dist");
  const o = rng.pickWeighted(orders, orders.map((d) => d.value));
  const order = fam ? fam.order : orders.indexOf(o) + 1; // 첫째=1 … 넷째 이상=4 (엔진 가족이 있으면 그 순서)
  const olderN = order - 1;
  const gaps = Array.from({ length: olderN }, () => rng.int(2, 4));
  const gapSum = gaps.reduce((a, b) => a + b, 0);
  const bands = dist("birth.mother_age.dist");
  let motherAge = 0;
  for (let i = 0; i < 30; i++) {
    const b = rng.pickWeighted(bands, bands.map((d) => d.value));
    const [lo, hi] = parseBand(b.label);
    motherAge = rng.int(lo, Math.min(hi, 49));
    if (motherAge >= 20 + gapSum) break;
  }
  motherAge = Math.max(motherAge, 20 + gapSum);
  let age = 0;
  const me = (name ?? randomName(seed, sex)).slice(1);
  const taken: string[] = [me, ...(fam ? [fam.youngerName] : [])];
  const older: Sibling[] = gaps.map((g, i) => {
    age += g;
    const drawn: Sex = rng.chance(0.5) ? "male" : "female";
    const sibSex: Sex = fam && age === g ? fam.elderSex : drawn; // 바로 위 형제자매의 성별은 엔진 가족과 같게
    const term = sex === "male" ? (sibSex === "male" ? "형" : "누나") : sibSex === "male" ? "오빠" : "언니";
    const name = i === 0 && fam ? fam.elderName : siblingName(seed, sibSex, i === 0 ? "elder" : "older" + i, taken);
    taken.push(name);
    return { age, sex: sibSex, term, name };
  });
  return { order, older, motherAge, fatherAge: Math.round(motherAge + P.spouseAgeGap), month: rng.int(1, 12) };
}

const hasFinal = (w: string) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 !== 0; };

// 부모님 일(집안 설정, 게임 상상)
const PARENT_WORK: Record<ParentWork, string> = { dual: "두 분 모두 일을 합니다", single: "아버지 혼자 벌어 살림을 꾸립니다", shop: "함께 작은 가게를 꾸립니다", shift: "교대 근무를 합니다", farm: "농사를 짓습니다" };

/** 0세 첫 소개 줄(인생 기록 맨 처음, 태어남은 이 한 줄뿐). 출생 신고서와 같은 값(태어난 달, 동네, 형편, 성별, 이름, 부모님, 위 형제자매)으로 만든다 */
export function introText(f: { month: number; region: string; quintile: number; sex: Sex; older: Sibling[]; name?: string; parents?: { motherAge: number; fatherAge: number; work: ParentWork } }): string {
  let head = `${BIRTH_YEAR}년 ${f.month}월, ${f.region} ${QUINTILE_NAME[f.quintile - 1]} 가정에서 ${f.sex === "male" ? "남자" : "여자"}아이로 태어났습니다.`;
  if (f.name) head += ` 이름은 ${f.name}입니다.`;
  if (f.parents) head += ` 어머니는 ${f.parents.motherAge}세, 아버지는 ${f.parents.fatherAge}세이고 ${PARENT_WORK[f.parents.work]}.`;
  if (f.older.length === 0) return f.parents ? `${head} 첫째입니다.` : head;
  const items = [...f.older].sort((a, b) => b.age - a.age).map((o) => `${o.age}세 ${o.term} ${o.name}`);
  const last = items[items.length - 1];
  const front = items.slice(0, -1).join(", ");
  const lst = `${last}${hasFinal(last) ? "이" : "가"} 있습니다.`;
  return `${head} 위로 ${front ? `${front}${hasFinal(front) ? "과" : "와"} ` : ""}${lst}`;
}

export interface CompareRow { k: string; mine: number; national: number; unit: string; digits: number; id: string }

export interface BirthFacts {
  seed: number;
  basis: "births" | "pop";
  /** 시·군·구 이름만(예: 화성시) */
  sigungu: string;
  area: AreaKind;
  order: number;
  older: Sibling[];
  parents: { motherAge: number; fatherAge: number };
  /** 엔진(이야기)이 쓰는 집안 설정 — 부모님 일과 조부모 돌봄 여부는 게임 상상 */
  family: Family;
  /** 태어난 달(1~12, 연출용 무작위) */
  month: number;
  /** 5세 전 사망 확률(%) — 생명표 계산 */
  under5: { pct: number; id: string };
  /** 이 시·도의 비중과 출생 규모 */
  sidoShare: { pct: number; count: number; oneIn: number; id: string };
  /** 시·도 값과 전국 값이 나란히 있는 항목 */
  compare: CompareRow[];
  /** R18 어린 시절 통계(전국 값) */
  early: { daycare0to2: number; postpartumCenter: number; postpartumId: string; dualIncome: number; momCaregiver: number };
  region: string;
  sido: string;
  sex: Sex;
  quintile: number;
  /** 이 아기가 이 동네에서 태어날 확률(%) */
  probability: number;
  lifeExpectancy: { mine: number; national: number; id: string };
  motherAge: { mine: number; national: number; id: string };
  householdIncome: { mine: number; national: number; id: string };
  infantDeath: { mine: number; id: string };
  home: HomeKind;
  /** 이 시·도의 출생 성비(여아 100명당 남아) */
  sexRatio: { mine: number; id: string };
  /** 첫째·둘째… 가운데 내 순서가 차지하는 비율(%) */
  orderShare: { pct: number; id: string };
  /** 커스텀 모드로 정한 값(커스텀 판만) */
  custom?: Custom;
}

export function birthFacts(seed: number, basis: "births" | "pop" = "births", custom?: Custom): BirthFacts {
  const b = peekBirth(seed, basis, custom);
  const src = dist(basis === "births" ? "region.births.sigungu" : "region.pop.sigungu");
  const total = src.reduce((s, d) => s + d.value, 0);
  const leId = `region.life_expectancy.${b.sex}.sido`;
  const family = peekFamily(seed, basis, custom);
  const fam = familyOf(seed, b.sex, family, custom?.name);
  const sidoSum = src.filter((d) => d.label.startsWith(b.sido + " ")).reduce((s, d) => s + d.value, 0);
  const area = areaKind(b.region);
  const lifeMine = byLabel(leId, b.sido);
  const motherMine = byLabel("birth.mother_age.avg.sido", b.sido);
  const incomeMine = byLabel("region.household_income.sido", b.sido);
  const aptMine = byLabel("region.apt_price.sido", b.sido);
  return {
    ...b,
    seed,
    basis,
    sigungu: b.region.split(" ").slice(1).join(" "),
    area,
    order: fam.order,
    older: fam.older,
    parents: { motherAge: fam.motherAge, fatherAge: fam.fatherAge },
    family,
    month: fam.month,
    under5: { pct: under5Death(b.sex), id: "life.qx." + b.sex },
    sidoShare: { pct: (100 * sidoSum) / total, count: sidoSum, oneIn: Math.round(total / sidoSum), id: basis === "births" ? "region.births.sigungu" : "region.pop.sigungu" },
    compare: [
      { k: "기대수명", mine: lifeMine, national: LE[b.sex], unit: "세", digits: 1, id: leId },
      { k: "어머니의 출산 나이", mine: motherMine, national: num("birth.mother_age.avg"), unit: "세", digits: 1, id: "birth.mother_age.avg.sido" },
      { k: "가구 소득(연)", mine: incomeMine, national: num("region.household_income.national"), unit: "만 원", digits: 0, id: "region.household_income.sido" },
      { k: "아파트 1㎡ 가격", mine: aptMine, national: num("region.apt_price.national"), unit: "만 원", digits: 0, id: "region.apt_price.sido" },
    ],
    early: {
      daycare0to2: byLabel("early.daycare.rate.by_group", "만 0~2세(영아)"),
      postpartumCenter: byLabel("early.postpartum_center.rate.by_area", area === "농어촌" ? "읍·면 지역" : "동 지역"),
      postpartumId: "early.postpartum_center.rate.by_area",
      dualIncome: byLabel("early.parents.dual_income.by_youngest_age", "막내 6세 이하"),
      momCaregiver: byLabel("early.care.main_caregiver.dist", "어머니"),
    },
    probability: (100 * src.find((d) => d.label === b.region)!.value) / total,
    lifeExpectancy: { mine: byLabel(leId, b.sido), national: LE[b.sex], id: leId },
    motherAge: { mine: byLabel("birth.mother_age.avg.sido", b.sido), national: num("birth.mother_age.avg"), id: "birth.mother_age.avg.sido" },
    householdIncome: { mine: byLabel("region.household_income.sido", b.sido), national: num("region.household_income.national"), id: "region.household_income.sido" },
    infantDeath: { mine: QX[b.sex][0] * 1000, id: "life.qx." + b.sex },
    home: homeKind(b.region, b.quintile),
    sexRatio: { mine: byLabel("region.sex_ratio.sido", b.sido), id: "region.sex_ratio.sido" },
    orderShare: { pct: byLabel("birth.order.dist", ORDER_LABEL[Math.min(fam.order, 4) - 1]), id: "birth.order.dist" },
    ...(custom ? { custom } : {}),
  };
}

/** 지금 태어나는 아기가 많이 나오는 동네 상위 n곳(%) */
export function topRegions(basis: "births" | "pop", n = 10): { label: string; pct: number }[] {
  const src = dist(basis === "births" ? "region.births.sigungu" : "region.pop.sigungu");
  const total = src.reduce((s, d) => s + d.value, 0);
  return [...src].sort((a, b) => b.value - a.value).slice(0, n).map((d) => ({ label: d.label, pct: (100 * d.value) / total }));
}

/** 태어날 동네 후보의 수(시·군·구) */
export function regionCount(): number {
  return dist("region.births.sigungu").length;
}

/** 같은 해 태어난 한국인 중 deathAge보다 더 오래 산 사람의 비율(%) — 생명표 생존자 수로 */
export function livedLongerShare(sex: Sex, deathAge: number): number {
  const lx = dist(`life.lx.${sex}`).map((d) => d.value);
  return (100 * lx[Math.min(100, deathAge + 1)]) / lx[0];
}

/** 나이별 생존 비율(%) 곡선 0~100세 */
export function survivalCurve(sex: Sex): number[] {
  const lx = dist(`life.lx.${sex}`).map((d) => d.value);
  return lx.map((v) => (100 * v) / lx[0]);
}

/** 집안 종교(화면 표시용). 별도 난수 줄기라 인생 결과에 영향이 없다. 비중은 birth.religion.dist(2015, C등급) */
export function religionOf(seed: number): string {
  const d = dist("birth.religion.dist");
  return createRng(seed).fork("religion").pickWeighted(d.map((x) => x.label), d.map((x) => x.value));
}

/** 부모님 직업(화면 표시용, 게임 상상). 집안 설정(맞벌이, 외벌이, 가게, 농사, 교대근무)에서 파생한다.
 *  외벌이에서 일하는 쪽은 남편 70%(household.single_earner.husband_share, D등급). 65세부터는 은퇴 */
export function parentJobOf(seed: number, family: Family, role: "어머니" | "아버지", age: number): string {
  if (age >= 65) return "은퇴";
  switch (family.parent) {
    case "dual": return "직장인";
    case "single": {
      const fatherWorks = createRng(seed).fork("earner").chance(num("household.single_earner.husband_share") / 100);
      return (role === "아버지") === fatherWorks ? "직장인" : "전업 가사";
    }
    case "shop": return "가게 운영";
    case "farm": return "농사";
    case "shift": return role === "아버지" ? "교대근무" : "시간제 일";
  }
}
