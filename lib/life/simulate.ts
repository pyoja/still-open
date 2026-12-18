// 한 사람의 일생(0세~사망)을 1년씩 굴린다. 순수 함수 + 씨앗값 난수 하나(Math.random 금지).
// 지금은 자동 진행(선택은 규칙 기반)이다. 결정 창은 G3에서 이 위에 얹는다.
import { dist, num, share } from "../engine/data";
import { PATH_NAME, PATHS, simulateLife as simulateShop, type Path } from "../engine";
import { pathParams } from "../engine/params";
import { createRng, type Rng } from "../engine/rng";
import { moveTies, type TiePerson } from "./ties";
import { formatWon } from "../game/format";
import { formatMan } from "./narrate";
import { shopName } from "../game/play";
import { PROMO_SHORT_LABEL, optLine, applyShown, shapeFx, INVEST_RETIRE_EVENT, INVEST_WAYS, investSwingEvent, investTo, ARC_EVENTS, BIGCO_CHANCE, BIGCO_RETRY, EVENTS, FOCUS, LIFE_MAX, TOPICS, RETIRE_EVENT, SHOP_KIND_EVENT, STARTUP_EVENT, TEINEN_EVENT, TRACK_EVENT, pensionEvent, homeLoanEvent, teinenEvent, retireEvent, type Ctx, type Focus, type LifeEvent, type Out, type States } from "./events";
import { CHRONIC_CAUSES, careLine, causeDistId, deathLines as drawDeathLines, dxLine, symptomLines } from "./cause";
import { mindPull, mortMultOf, sepMultOf } from "./stateFx";
import { CHECKUP_IDS, causeOf, drawFinding, excessHazard, onCheckup, yearStep, type Dz } from "./health";
import { SHOCKS, shockText } from "./shocks";
import { buyHome, settleYear } from "./ledger";
import { netMonthly } from "./pay";
import { ASSET_NAME, MIXES, cpiOf, houseRealChange, investGain, yearReturns, type Asset } from "./invest";
import { bossOf, firstDayLine, groupOf, tierOf, workplaceName } from "./workplace";
import { majorWageMan, occOf, occPay, pickOcc, pickSeniorOcc } from "./occupation";
import { eraLines, eraPlan } from "./content/era";
import { OCC_LINES } from "./content/occupation_lines";
import { BRIDGE_LINES, JOB_MOVE_LINES } from "./content/career_lines";
import { HELP, helpFor } from "./help";
import { chancePct, type ChanceSpec } from "./chance";
import { MILESTONE_NOTES } from "./content/milestone_notes";
import { CHOICES, STORIES, areaOf, choiceFits, compileChoice, drawFamily, newStoryState, pickChoice, pickStories, record, recentTag, type Family, type SCtx } from "./content";
import { DOMAINS, dreamOf, fill, optCash } from "./content/pick";
import { SALARY_LINES, type SalaryKind } from "./content/salary";
import { childEvent, marryEvent, MISCARRIAGE_LINES } from "./content/family_cards";
import { cleanPetName, KIND_MEM, PET_ADOPT, PET_GRIEF, PET_KINDS, PET_LEAVE, PET_MID, petCostMonthly, petEvent, petLifespan, speciesWeights } from "./content/pet_cards";
import { lossCardFor } from "./content/job_cards";
import { DONGI_HEAD, DONGI_NAMES, DONGI_NEWS, MIN_WAGE_LINES, RAISE_HEAD, RETIRE_PREP, SEVERANCE_HEAD } from "./content/career_lines";
import { growHandover } from "./content/shop_growth";
import { LOVE_JOBS, LOVE_TRAITS, loveEvent, type LoveKind } from "./content/love_cards";
import { nativeAge } from "./content/pick";
import type { ChoiceOption } from "./content/types";
import { randomName, uniqueName } from "./names";
import { ATHLETE, drawKidLife, kidMiles, workplace as kidWorkplace, type KidLife } from "./kidlife";
import { KID_GONE_AFTER, KID_GONE_LINES, KID_MILE_LINES, KID_OLD_LINES, KID_RECALL, KID_TEMPER_MILE, MY_ATHLETE } from "./content/kid_milestones";
import type { Custom } from "./custom";
import { familyOf, introText, parentsOf } from "./facts";
import { CAST_ROLES, castIn, drawCast, type CastRole } from "./content/cast";
import { P, QUINTILE_Z } from "./params";
import { chronoOrder } from "./chrono";
import { bandOf, csatEvent, csatLine, csatZ, CSAT_CHANCE, eduBig, eduIncome, eduLabel, enterLine, gradEvent, gradLine, majorEvent, majorLine, majorWeights, masterChance, offeredMajors, PHD_CHANCE, studyYears, type Degree, type Edu, type Major, type Tier } from "./edu";
import { bandTable, LE, parseBand, QX, smoothTable, type Sex } from "./tables";

export type Status = "baby" | "school" | "college" | "military" | "job" | "selfemp" | "seeking" | "prep" | "leave" | "home" | "rest" | "retired";
export type Marital = "single" | "married" | "divorced" | "widowed";

export interface YearRow {
  /** 대학원 과정이면 1(석사), 2(박사). 화면 머리말 "대학생(석사)"용 */
  degree?: 1 | 2;
  age: number;
  status: Status;
  marital: Marital;
  children: number;
  owner: boolean;
  /** 월 소득(만원, 세전). 일하지 않으면 0 */
  income: number;
  /** 남는 돈을 굴리는 법(첫 월급 카드나 바꾸기 버튼에서 고른 것). 20세부터 */
  investWay?: string;
  /** 가구 자산(만원). 가계금융복지조사의 연령별 자산 분포에서 뽑는다. 20세 미만은 0 */
  assets: number;
  /** 통장(만원). 0원에서 시작해 번 돈·쓴 돈이 쌓이고, 집을 사면 줄어든다. 음수면 빚 */
  bank: number;
  /** 집값(만원, 안 가졌으면 0)과 남은 대출(만원) */
  houseValue: number;
  loan: number;
  events: string[];
  /** 상태 4개(건강·마음·역량·관계 0~100). 확률을 조금 바꾼다(stateFx.ts: 체력은 사망, 관계와 행복은 이혼과 이별, 행복은 번아웃, 역량은 확률 선택과 수능) */
  state: States;
  /** 이정표 줄(은퇴한 첫해, 아이가 태어난 해)이 상태에 준 변화. 화면 칩용(narrate가 그 줄에 붙인다) */
  mileFx?: { retire?: Partial<States>; kid?: Partial<States> };
  /** 사람마다 따로 가는 사이(0~100, 가족 깊이 M4). key는 "엄마", "아빠", "배우자", "kid:<이름>", "sib:<이름>". 그해 곁에 있는 사람만 */
  ties?: Record<string, number>;
  /** 이 해의 사건과 선택의 결과 문장 */
  story: StoryLine[];
  /** 다니는 회사 이름(지어낸 이름) */
  company?: string;
  /** 연봉(만원, 월 소득 x 12). 일하는 해만 */
  annual?: number;
  /** 직급(사원, 대리, 과장, 차장, 부장). 직장인으로 일한 햇수로 정하고 임시·일용 일자리에는 없다 */
  rank?: string;
  /** 지금 회사에서 일한 햇수(회사가 바뀌면 0부터) */
  tenure?: number;
  /** 이름 있는 사람(이름만, 성 빼고): 만난 뒤의 단짝 친구, 사귀는 사람, 반려동물. 가족과 삶 패널이 쓴다 */
  who?: { 친구?: string; 연인?: string; 반려?: string };
  /** 이 해에 태어난 아이(이름·성별) */
  kid?: { name: string; sex: Sex; order: number };
  /** 지금 배우자(결혼 중일 때만) */
  spouse?: { name: string; age: number };
  /** 올해 통장 결산(만 원, 20세부터). other = 결혼, 집, 선택처럼 한 번에 오간 돈 */
  money?: YearMoney;
  /** 학력 한 줄(예: "인서울 공학 석사과정"). 대학에 다녔을 때만 */
  edu?: string;
  /** 세후 월급(만 원, 4대 보험과 근로소득세를 뺀 값). 직장인으로 일하는 해만(2026-11-15 B1) */
  net?: number;
  /** 일터 구분(대기업, 중견기업, 중소기업, 동네 일터, 공기업 등). 직장인으로 일하는 해만 */
  tier?: string;
  /** 운영하는 가게 이름(가게를 하는 해만, 2026-11-17 E) */
  shop?: string;
  /** 직업 아이디(occupation.ts). 직장인으로 일하는 해만(2026-12-09) */
  occ?: string;
  /** 함께한 사람(2026-11-17 C): 연인, 배우자, 친구, 상사, 선배. 이름, 나이, 직업은 처음 정한 그대로이고 떠난 사람은 gone에 까닭 */
  people?: PersonRow[];
}

interface Person { name: string; gap: number; job: string; trait: string; rel: "연인" | "배우자"; since: number; end?: number; why?: string }
export interface PersonRow { name: string; rel: "연인" | "배우자" | "친구" | "상사" | "선배" | "동기" | "전우"; age: number; job?: string; gone?: string }

export interface YearMoney { earn: number; tax: number; spend: number; interest: number; loanPay: number; other: number; change: number; /** 예금 대신 굴린 몫이 더 벌거나 잃은 돈(첫 월급 카드에서 고른 사람만) */ invest?: number; /** 번 돈(earn) 가운데 내 국민연금(연, 65세부터)과 학생 수입, 병 봉급(평생 가계부 나누기용, 2026-11-17 E) */ pension?: number; side?: number }

export interface StoryLine {
  text: string;
  tone: "good" | "bad" | "plain";
  note?: { text: string; id: string };
  /** 이야기·사건 id(반복 지표와 디버깅용) */
  id?: string;
  /** 태그(첫 태그는 영역) */
  tags?: string[];
  /** 쓰인 문장 변주 번호(0부터) */
  variant?: number;
  /** 이 줄이 상태 4개에 준 변화(0은 뺌, 비면 생략). 화면 칩용 — 실제로 적용한 값과 같다 */
  fx?: Partial<States>;
  /** 이 줄이 통장에 준 변화(만원). 화면 칩용 */
  cash?: number;
  /** 무거운 장면 아래 작은 글씨 도움 줄(help.ts) */
  help?: string;
  /** 되돌아봄 줄의 회색 꼬리말("N세 · 지난 일") */
  back?: string;
  /** 게임 속 확률을 굴린 결과(보인 확률 %, 성공 여부) */
  roll?: { pct: number; ok: boolean };
  /** 이 줄이 부른 사람과의 사이를 몇 칸 움직이는가(ties.ts, 표시용). 없으면 관계 효과와 결로 정한다 */
  tie?: number;
}

/** 0인 항목을 빼고, 비면 undefined */
export function lineFx(fx: Partial<States> | undefined): Partial<States> | undefined {
  if (!fx) return undefined;
  const out: Partial<States> = {};
  for (const k of ["health", "mind", "skill", "bond"] as const) if (fx[k]) out[k] = fx[k];
  return Object.keys(out).length > 0 ? out : undefined;
}

/** 첫 일자리 통지서: 업종·규모·고용형태를 통계 비중대로 뽑는다 */
export interface Job { industry: string; size: string; type: string; pct: { industry: number; size: number; type: number }; /** 지어낸 회사 이름 */ name?: string; /** 직업 아이디(occupation.ts, 2026-12-09) */ occ?: string }

/** 인생 안의 창업 줄기: 가게 엔진이 굴린 결과를 자영업 구간으로 쓴다 */
export interface ShopRecord { age: number; name: string; path: Path; years: number; closed: boolean; ending: string; aftermath: string | null; netWorth: number; startupCost: number; /** 회사로 큰 가게: 법인으로 바꾼 나이(희귀 성장 줄기, 게임 가정) */ grownAt?: number }

export interface Life {
  seed: number;
  region: string; // 시·군·구 (예: 경기 화성시)
  sido: string;
  sex: Sex;
  quintile: number; // 가정 형편 1~5
  deathAge: number;
  cause: string;
  /** 죽는 해 마지막 장면 두 줄: 전조, 마지막(lib/life/cause.ts. 사망 나이와 별도 난수 줄기) */
  deathLines: [string, string];
  rows: YearRow[];
  /** 결혼·이혼·출산 기록(통계 시험용) */
  marriages: { age: number; remarriage: boolean; spouseName: string; spouseAge: number }[];
  divorces: { age: number; years: number }[];
  /** diedAt: 아이가 나보다 먼저 떠났을 때 그 아이 나이(생명표, 가족 깊이 L) */
  births: { motherAge: number; order: number; age: number; name: string; sex: Sex; diedAt?: number }[];
  /** 손주(가족 깊이 L): 내가 살아 있을 때 태어난 아이마다의 첫 손주. bornAt은 내 나이 */
  grands?: { name: string; parent: string; bornAt: number }[];
  job: Job | null;
  shops: ShopRecord[];
  finalState: States;
  /** 집안 설정(허구). 형제 순서만 출생 순위 통계를 따른다 */
  family: Family;
  /** 이동 기록(상경·이사·귀향·귀촌). 기본 선택이면 빈 배열. region·sido는 태어난 곳 그대로다 */
  moves: { age: number; from: string; to: string }[];
  /** 죽을 때 사는 곳(이동이 없으면 태어난 곳과 같다) */
  finalRegion: string;
  /** 최종 학력(대학에 가지 않았으면 null) */
  edu: Edu | null;
  /** 이름 있는 조연: 처음·마지막으로 나온 나이(나온 사람만) */
  cast: { role: CastRole; name: string; first: number; last: number }[];
  /** 들인 반려동물 종류(들인 적이 있을 때만. 삶이 남긴 방 그림용, 2026-11-17 E) */
  pet?: string;
  /** 커스텀 모드로 정한 값(커스텀 판만). 기록에 "커스텀" 표시, 훈장 없음 */
  custom?: Custom;
  /** 희귀 성장 줄기: 가게가 법인 회사가 된 경우만(게임 가정값 P.shopGrowChance, D등급) */
  grown?: { name: string; openAge: number; corpAge: number };
}

// ───────── 데이터 표 (모듈 로드 때 한 번) ─────────
const REGION_BIRTHS = dist("region.births.sigungu");
const REGION_POP = dist("region.pop.sigungu");
const TFR_REGION = new Map(dist("region.tfr.sigungu").map((d) => [d.label, d.value]));
const SEX_RATIO = new Map(dist("region.sex_ratio.sido").map((d) => [d.label, d.value]));
const LE_SIDO: Record<Sex, Map<string, number>> = {
  male: new Map(dist("region.life_expectancy.male.sido").map((d) => [d.label, d.value])),
  female: new Map(dist("region.life_expectancy.female.sido").map((d) => [d.label, d.value])),
};
const INCOME_SIDO = new Map(dist("region.household_income.sido").map((d) => [d.label, d.value]));
const INCOME_NAT = num("region.household_income.national");
const APT_SIDO = new Map(dist("region.apt_price.sido").map((d) => [d.label, d.value]));
/** 시도별 아파트 전세가율(%) — 전세 보증금 = 집값 × 전세가율 */
const JEONSE_SIDO = new Map(dist("money.jeonse_ratio.sido").map((d) => [d.label, d.value]));
const TENURE_2019 = new Map(dist("money.tenure.detail_2019").map((d) => [d.label, d.value]));
export type HomePick = "buy" | "jeonse" | "rent";
/** 살 수 있는 값이 평균 아파트 값에 못 미치면 같은 지역 연립·다세대, 오피스텔 값에 맞춰 유형을 붙인다(6차 C5). 값 비율은 money.house_type.price_ratio(연립다세대, 오피스텔) */
function homeTypeOf(price: number, fullPrice: number): string {
  if (price >= fullPrice * 0.98) return "아파트";
  const row = share("money.house_type.price_ratio", "연립다세대"), off = share("money.house_type.price_ratio", "오피스텔");
  return price >= fullPrice * (row + off) / 2 ? "연립·다세대" : "오피스텔의 작은 집";
}
/** 집 갈림길(2026-11-04): 매매 · 전세 · 월세. 기본은 매매라 자동 인생은 예전과 같다 */
function homeEvent(age: number, price: number, deposit: number, inJeonse: boolean, def = 0, where = "", hh = 0, cash = 0, buy?: { price: number; type: string; sido: string }): LifeEvent {
  // 추천(2026-11-17 5차 3번): 집값이 가구 연소득의 몇 배인지로 말한다. 기준 6배와 10배는 게임 가정(D), 계산은 모은 돈을 뺀 값
  const ratio = hh > 0 ? Math.max(0, price - cash) / hh : 0;
  const rec = hh <= 0 ? "" : ratio <= 6 ? " 지금 소득이면 무리 없는 편입니다." : ratio <= 10 ? " 대출 부담이 큰 편입니다." : " 소득에 비해 집값이 많이 높습니다. 전세나 월세로 시작하는 편이 낫습니다.";
  return {
    id: "home", major: true, p: 0, when: () => true, def,
    title: "살 집을 정할 때입니다",
    body: `${age}세, ${where ? where + "에서 " : ""}마음에 드는 집이 나왔습니다. 평균 아파트는 ${formatMan(price)}${buy && buy.price < price * 0.98 ? `, 지금 형편(모은 돈과 대출 한도)으로 살 수 있는 집은 ${buy.sido} ${buy.type} 약 ${formatMan(buy.price)}` : ""}입니다.${rec}`,
    options: [
      { label: "집을 산다", line: "집을 사기로 했습니다.", tone: "plain", fx: {}, desc: `집값이 오르면 내 몫입니다. 대출 이자와 목돈이 듭니다.` },
      { label: inJeonse ? "지금 전세에 계속 산다" : "전세로 들어간다", line: inJeonse ? "지금 전셋집에 계속 살기로 했습니다." : "전세로 들어가기로 했습니다.", tone: "plain", fx: {}, desc: `보증금 ${formatMan(deposit)} 안팎이 묶입니다. 월세는 나가지 않습니다.` },
      { label: inJeonse ? "보증금을 빼서 월세로 옮긴다" : "월세로 계속 산다", line: inJeonse ? "전세 보증금을 돌려받고 월세로 옮겼습니다." : "월세로 계속 살기로 했습니다.", tone: "plain", fx: {}, desc: "목돈은 묶이지 않지만 매달 월세가 나가 모이는 돈이 적습니다." },
    ],
    note: () => ({ text: `가구의 ${TENURE_2019.get("전세")}%가 전세, ${Math.round(((TENURE_2019.get("보증금 있는 월세") ?? 0) + (TENURE_2019.get("보증금 없는 월세") ?? 0)) * 10) / 10}%가 월세에 삽니다(2019년)`, id: "money.tenure.detail_2019" }),
  };
}

const causeDist = (sex: Sex, age: number) => dist(causeDistId(sex, age));
/** 그 사인 분포에서 오래 앓는 사인이 차지하는 몫(0~1) */
const chronicOf = (cd: { label: string; value: number }[]) => cd.reduce((s, d) => s + (CHRONIC_CAUSES.has(d.label) ? d.value : 0), 0) / cd.reduce((s, d) => s + d.value, 0);

// 진단을 1~2년 앞당겨 굴릴 때의 보정(2026-12-11 사인 대조). 앞당겨 정한 죽음은 그 사이에 다른 이유로 죽을 몫이 빠지지 않아
// 암, 치매 같은 병이 부풀려졌다(남자 암 사망이 통계보다 약 4%p 높았다). 생명표만 따라가는 인구에서 k년 뒤까지 살아 있을 몫(alive)과
// 올해 아직 진단받지 않고 살아 있을 몫(free)을 미리 계산해 그 비를 곱한다. 죽는 나이와 사인의 몫이 둘 다 통계와 같아진다
const DX_PREP: Record<Sex, { alive: number[]; free: number[] }> = (() => {
  const build = (sex: Sex) => {
    const q = (a: number) => (a >= P.maxAge ? 1 : QX[sex][Math.min(a, 100)]);
    const alive = [1];
    for (let a = 0; a < P.maxAge; a++) alive.push(alive[a] * (1 - q(a)));
    const chronicDeaths = (a: number) => { const x = Math.min(a, P.maxAge); return alive[x] * q(x) * chronicOf(causeDist(sex, x)); };
    const free = [1];
    for (let a = 0; a < P.maxAge; a++) {
      const out = a < P.dxMinAge ? alive[a] * q(a) : alive[a] * q(a) * (1 - chronicOf(causeDist(sex, a))) + (chronicDeaths(a + 1) + chronicDeaths(a + 2)) / 2;
      free.push(free[a] - out);
    }
    return { alive, free };
  };
  return { male: build("male"), female: build("female") };
})();

const MARRY_AGE: Record<Sex, { lo: number; hi: number; w: number }[]> = {
  male: dist("family.first_marriage_age.husband.dist").map((d) => ({ ...rangeOf(d.label), w: d.value })),
  female: dist("family.first_marriage_age.wife.dist").map((d) => ({ ...rangeOf(d.label), w: d.value })),
};
function rangeOf(label: string) {
  const [lo, hi] = parseBand(label);
  return { lo: Math.max(lo, 18), hi: hi >= 200 ? lo + 8 : hi };
}

/** 여성이 그 나이까지 첫 혼인을 했을 확률(평생 혼인 비율 × 혼인 나이 분포 누적) — 출산 확률을 "혼인 중인 여성" 기준으로 바꾸는 데 쓴다 */
const WIFE_MARRIED = (age: number) => {
  const tot = MARRY_AGE.female.reduce((s, r) => s + r.w, 0);
  let c = 0;
  for (const r of MARRY_AGE.female) c += (r.w / tot) * Math.min(1, Math.max(0, (age - r.lo + 1) / (r.hi - r.lo + 1)));
  return P.everMarry * c;
};
const BIRTH_BAND = bandTable("birth.mother_age.dist");
const MEDIAN_WAGE = bandTable("work.wage.median.by_age");
const AVG_WAGE = bandTable("work.wage.avg.by_age");
// 월급 모델의 기준 곡선(2026-11-13): 5인 이상 사업체 월임금총액(평균, 나이별). 구간 가운데 나이 사이를 이어 나이별 값을 만든다
const WAGE_FORMAL = smoothTable("work.wage.formal.by_age", 15);
const BIG_ENTRY = num("work.wage.entry.bigco"); // 300인 이상 대졸 초임(만원/년)
// 공공기관 신입 초임(C). 고졸과 전문대는 25~29세 학력별 임금 비율(A)로 줄인다(2026-11-15 C)
const PUBLIC_ENTRY = num("work.wage.entry.public");
// 25~29세 학력별 월임금총액(data/edu.json edu.wage.total.by_degree.25_29, A: 고졸 3,084 / 전문대졸 3,251 / 대졸 이상 3,678천 원)
const eduEntryScale = (e: Edu | null): number => (e === null ? 3084 : e.tier === 4 ? 3251 : 3678) / 3678;
const CPI_LATEST = dist("money.inflation.annual").at(-1)!.value; // 최근 소비자물가 상승률(%, 2025년 2.1, A)
const MIN_WAGE_MONTHLY = (num("events.wage.minimum_2027") * 209) / 10000; // 최저임금 월 환산(만원): 2027년 적용 시간당 10,700원 x 월 209시간 = 약 223.6만 원(계산식, 6차 C1)
// 직급은 일한 햇수로 정한다(공식 통계 없음, D 등급 게임 가정)
/** 결혼 뒤 첫 아이까지 기다리는 햇수: 1년 20%, 2년 35%, 3년 25%, 4년 이상 20%(추정, D) */
const drawWait = (u: number) => (u < 0.2 ? 1 : u < 0.55 ? 2 : u < 0.8 ? 3 : 4);
/** 받침 여부(조사 고르기). 을/를, 이/가를 이름 글자에 맞춘다(2026-11-19 10차) */
const eulreul = (w: string) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 !== 0 ? "을" : "를"; };
const iga = (w: string) => (eulreul(w) === "을" ? "이" : "가");
const JOB_LOSS = ["{회사}에서 구조조정 이야기가 나오더니 이름이 명단에 올랐습니다. 짐을 싸는 데는 오래 걸리지 않았습니다.", "{회사가} 일감이 줄어 사람을 줄이기로 했고, 권고사직 면담을 받았습니다. 구직급여 신청서를 챙겨 나왔습니다.", "{회사}에서 자리가 없어졌다는 말을 들었습니다. 서운함보다 막막함이 먼저 왔습니다."];
/** 쉬는 해로 들어가는 줄(2026-12-13). 쉬었음 통계(경제활동인구조사 비경제활동 사유)에 맞춘 게임 가정 */
const REST_IN = ["다니던 일터를 접고 한동안 쉬기로 했습니다. 어디로 가야 할지 정하지 못한 채 아침 알람만 껐습니다.", "퇴근길에 문득 더는 못 하겠다는 생각이 들어 사표를 냈습니다. 당분간은 아무 일도 하지 않기로 했습니다.", "몸도 마음도 바닥이라 일을 쉬기로 했습니다. 통장을 한 번 보고 덮었습니다."];
const HOME_WED = ["결혼하고 나니 출퇴근과 살림을 함께 하기가 버거워 일을 접기로 했습니다.", "신혼집으로 옮기면서 직장이 너무 멀어졌습니다. 일을 그만두고 집에 있기로 했습니다.", "양가 어른들 말씀도 있고 해서 일은 여기까지 하기로 했습니다."];
const HOME_IN = ["휴직이 끝나도 일터로 돌아가지 않기로 했습니다. 당분간은 집에서 아이를 돌봅니다.", "아이를 맡길 곳이 마땅치 않았고 맡기고 싶은 마음도 없어 일을 그만뒀습니다. 집이 일터가 됐습니다.", "퇴사 서류를 내고 나니 하루가 아이 시간표대로 흘러갑니다."];

const REHIRE_LINES: Record<"back" | "new" | "temp", string[]> = {
  back: ["{회사}에서 다시 일하자고 연락이 왔습니다. 한 직급 내려 돌아갔습니다.", "{회사}의 예전 상사가 사람을 찾는다며 전화를 걸어 왔습니다. 조건을 낮추고 복귀했습니다.", "{회사}로 복귀했습니다. 낯익은 얼굴도 있고, 낯선 얼굴도 있었습니다."],
  new: ["{회사}에서 새 일을 시작했습니다. 경력은 인정받았지만 직급은 아래에서 시작합니다.", "몇 달의 구직 끝에 {회사}에 자리를 얻었습니다.", "{회사}에 출근하기 시작했습니다. 새 사무실의 동선부터 익혔습니다."],
  temp: ["{회사}에서 계약직으로 일을 다시 시작했습니다.", "정규직 자리를 찾지 못해 {회사}에서 임시로 일하기로 했습니다.", "{회사}에서 기간을 정해 일을 시작했습니다. 다음 자리를 계속 알아볼 생각입니다."],
};
// ── 돈 현실성(2026-11-16 15차, intent/fourth-play-28.md 단계 A) ──
// 정년과 계약직 재취업: 법정 정년(60세, C). 60세 넘어 다시 일하면 월급은 정년 전의 (60세 이상 / 55~59세 월임금총액) 배(A)이고 더 오르지 않는다
const TEINEN_AGE = num("work.retire.legal_age");
const OLD_WAGE = share("work.wage.total.55_59_60plus", "60세 이상") / share("work.wage.total.55_59_60plus", "55~59세");
// 국민연금 노령연금: 65세부터(B). 일한 햇수(직장, 가게)를 가입 기간으로 보고 10~19년, 20년 이상 월평균(C)을 준다. 10년 미만은 없다
const PENSION_AGE = num("life.pension.start_age");
const pensionOf = (years: number): number => (years >= 20 ? share("life.pension.by_years", "가입 20년 이상") : years >= 10 ? share("life.pension.by_years", "가입 10~19년") : 0) / 10000;
// 학생 수입: 대학생은 해마다 재학 중 일 경험 비율(A)로 아르바이트(최저임금 x 월 가정 시간 D), 대학원생은 연구생활장려금 최소 보장액(B)
const STUDENT_WORK = num("edu.student.work_experience") / 100;
/** 주택가격 1억원당 월 지급액(만원): 나이 사이는 가까운 쪽 아래 구간 값(HF 원표, A) */
const HOUSING_PENSION_TABLE = dist("money.housing_pension.per_100m").map((d) => [Number(d.label), d.value] as const);
const HOUSING_PENSION = (age: number) => (HOUSING_PENSION_TABLE.filter(([a]) => a <= age).pop() ?? HOUSING_PENSION_TABLE[0])[1];
const OLD_WORK_YEAR = num("work.senior_job.monthly") * 12; // 노인 일자리 공익활동 월 활동비(C등급)
/** 폐업 결말 이름 → 폐업 이유 문장(2026-11-17 6차). 건강만이라고 단정하지 않는다(근거 칸이 "건강악화 등 개인적인 사정") */
function closeReason(ending: string): string {
  if (ending === "건강 때문에 멈춘 가게") return "건강이 나빠지고 집안 사정이 겹쳐 더 이어 가기 어려웠습니다";
  if (ending.includes("빚이 남은") || ending === "3년 고비에 꺾인 가게") return "장사가 잘 안 되어 빚이 남은 채 접게 됐습니다";
  if (ending === "첫해를 못 넘긴 가게") return "첫해를 넘기지 못할 만큼 장사가 잘 안 됐습니다";
  return "장사를 이어 가기 어려워 정리했습니다";
}
const MOVE_COST = 300; // 이사비와 중개 비용(만원, 게임 가정 D)
const ALBA_YEAR = (num("events.wage.minimum") * num("edu.student.parttime_hours") * 12) / 10000;
const STIPEND: Record<1 | 2, number> = { 1: share("edu.grad.stipend_min", "석사") * 12, 2: share("edu.grad.stipend_min", "박사") * 12 };
// 박사 학위를 받을 무렵 재직 중이거나 취업이 확정된 비율(A). 나머지는 한 해 일자리를 찾는다
const PHD_READY = (share("edu.phd.status", "재직중") + share("edu.phd.status", "취업확정")) / 100;
const RANK_AT = [4, 8, 13, 17];
const nextRankYears = (y: number) => RANK_AT.find((t) => t > y) ?? y;
const rankOf = (years: number) => (years >= 17 ? "부장" : years >= 13 ? "차장" : years >= 8 ? "과장" : years >= 4 ? "대리" : "사원");
const UNEMPLOY = bandTable("work.unemployment.by_age");
const OWN = smoothTable("money.homeownership.by_age", 18);
const PARENTAL_MOTHER = dist("family.parental_leave.rate.by_parent").find((d) => d.label === "어머니")!.value / 100;
const PARENTAL_FATHER = dist("family.parental_leave.rate.by_parent").find((d) => d.label === "아버지")!.value / 100;

const INDUSTRY = dist("work.first_job.industry.dist");
/** 계열과 학위가 높을수록 그 계열 산업으로 가는 쪽으로 기운다(7차 5, 12번). 계열별 산업 연결과 배수는 게임 가정 D등급이며 대학을 안 간 사람은 영향이 없다 */
const MAJOR_IND: Record<string, string[]> = {
  인문: ["교육", "공공", "전문"], 사회: ["금융", "공공", "전문"], 공학: ["제조", "정보통신", "건설"], 자연: ["전문", "제조", "교육"],
  의약: ["보건"], 예체능: ["예술"], 교육: ["교육"],
};
function majorIndustryMult(e: Edu | null, industry: string): number {
  if (!e || !e.major) return 1;
  const hit = (MAJOR_IND[e.major] ?? []).some((k) => industry.includes(k));
  if (!hit) return 1;
  return (e.major === "의약" ? 10 : 1.5) * (1 + e.degree); // 10배와 아래 5인 미만 0.3배는 통계 아닌 게임 가정(D 등급) // 의약은 거의 그 길로 간다(9차 N3: 의약 박사가 동네 피아노 학원에 가던 것)
}
const SIZE = dist("work.firm_size.workers.dist");
// 일터 규모별 임금 배수(2026-11-11): 25~29세 규모별 월임금 ÷ 규모 비중대로 섞은 평균. 평균으로 나눠 사람들을 규모 비중대로 섞으면 평균 배수가 1이라 기존 소득 수준(중위 임금표)은 그대로고, 규모에 따른 차이만 얹힌다.
// 표는 신규 입사자 초임이 아니라 25~29세 근로자 전체의 값이다(data note 참고)
const SIZE_WAGE = new Map(dist("work.wage.by_size.25_29").map((d) => [d.label, d.value]));
// 평균은 5인 이상 칸만으로 낸다: 월급 기준 곡선(work.wage.formal.by_age)이 5인 이상 사업체의 평균이라 5인 이상 평균 배수가 1이고, 5인 미만은 그보다 낮다
const SIZE_5UP = SIZE.filter((d) => d.label !== "5인 미만");
const SIZE_WAGE_MEAN = SIZE_5UP.reduce((s, d) => s + d.value * (SIZE_WAGE.get(d.label) ?? 0), 0) / SIZE_5UP.reduce((s, d) => s + d.value, 0);
const sizeWageMult = (size: string) => (SIZE_WAGE.get(size) ?? SIZE_WAGE_MEAN) / SIZE_WAGE_MEAN;
const TEMP = new Map(dist("work.temp_share.by_size").map((d) => [d.label, d.value]));
// 스스로 옮기기(2026-12-09, intent/job-diversity.md): 연령대 이직률(A) x 규모 비율(대기업 ÷ 중소기업, A) x 보정(D). 공공은 더 낮춘다(D)
const MOVE_AGE = dist("work.job_move.rate.by_age");
const MOVE_SIZE = new Map(dist("work.job_move.rate.by_size").map((d) => [d.label, d.value]));
const moveChance = (a: number, j: Job): number => {
  const lab = a < 30 ? "15-29세" : a < 40 ? "30-39세" : a < 50 ? "40-49세" : a < 60 ? "50-59세" : "60세 이상";
  const r = MOVE_AGE.find((d) => d.label === lab)!.value / 100;
  const sz = j.size === "300인 이상" ? MOVE_SIZE.get("대기업")! / MOVE_SIZE.get("중소기업")! : 1;
  return r * sz * P.jobMoveScale * (groupOf(j.industry) === "public" ? P.jobMovePublic : 1);
};
const occPayOf = (j: Job | null): number => { const d = occOf(j?.occ); return d && j ? occPay(d, groupOf(j.industry)) : 1; };
const WAIT = dist("work.first_job.wait.dist").map((d) => {
  const m: Record<string, [number, number]> = { "3개월 미만": [0, 3], "3~6개월 미만": [3, 6], "6개월~1년 미만": [6, 12], "1~2년 미만": [12, 24], "2~3년 미만": [24, 36], "3년 이상": [36, 60] };
  return { range: m[d.label], w: d.value };
});
// 완전 은퇴 나이(D 등급 게임 조정값). 공식 "가장 오래 한 일자리를 그만둔 나이"는 50대가 가장 많은데, 그 뒤에도 다른 일을 잇는 사람이 많아 그대로 쓰면 은퇴가 너무 이르다
const RETIRE = dist("work.retire_age.game.dist")
  .map((d) => ({ raw: parseBand(d.label), w: d.value }))
  .map((d) => ({ lo: d.raw[0], hi: Math.min(d.raw[1], d.raw[0] + 9), w: d.w }));

// ───────── 도우미 ─────────
const pickRange = (rng: Rng, rs: { lo: number; hi: number; w: number }[]) => {
  const r = rng.pickWeighted(rs, rs.map((x) => x.w));
  return rng.int(r.lo, r.hi);
};
const sidoOf = (region: string) => region.split(" ")[0];

export interface BirthOptions {
  /** births: 지금 태어나는 아기(기본) / pop: 지금 사는 사람 */
  basis?: "births" | "pop";
  /** true면 중대 결정에서 멈추고 선택을 기다린다(게임 화면용). false면 기본 선택으로 끝까지 굴린다 */
  interactive?: boolean;
  /** 올해의 초점을 돌려주는 함수(게임 화면용). 상태 막대에만 영향을 준다 */
  focus?: () => Focus | undefined;
  /** 왼쪽 돈 칸 "굴리는 법 바꾸기" 버튼에서 고른 MIXES 번호를 돌려주는 함수(게임 화면용). 엔진이 해마다 한 번 묻고, 고른 값은 그해 수익 계산부터 쓴다 */
  investPick?: () => number | undefined;
  /** 커스텀 모드(2026-11-17 F): 이름, 성별, 시군구, 형편을 출생 때 덮어쓴다. 난수는 평소처럼 굴린 뒤 값만 바꿔서 나머지 줄기는 그대로다 */
  custom?: Custom;
}

/** 해마다 오는 한 걸음. 결정이면 화면이 고른 값(true/false)을 next(값)으로 돌려준다 */
export type DecisionId = "college" | "child";
export type Step =
  | { kind: "year"; row: YearRow; life: { region: string; sex: Sex; /** 지금까지 나온 아는 사람의 이름(성 뺀 이름만, 화면이 굵게 칠한다) */ names: string[] } }
  | { kind: "decision"; id: DecisionId; age: number; default: boolean }
  | { kind: "event"; age: number; event: LifeEvent; ctx: Ctx; /** 이 결정 앞에 먼저 보일 그해 이야기 줄(대화형일 때만, 아직 안 보인 것만). 화면이 먼저 흘린 뒤 창을 띄운다 */ lead?: StoryLine[] }
  | { kind: "notice"; age: number; job: Job; income: number }
  /** 방금 고른 선택의 결과(2026-11-05 사용자: 결과를 본 다음에 다음 선택을 하고 싶다) */
  | { kind: "result"; age: number; line: StoryLine };

/** 화면이 돌려주는 값: 결정은 true/false, 사건은 선택 번호. 이름 입력칸이 있는 카드(반려동물)는 {i, name} */
/** 연애 카드(2026-11-17 C)가 맡게 된 예전 만남 선택(소개팅, 고백, 두 번째 만남, 결혼 이야기). 내용은 남겨 두고 일생에서는 묻지 않는다 */
const LOVE_OLD = new Set(["fmc_blind_date", "y_c_confess", "fmc_second_date", "fmc_prop"]);
const LIFE_CHOICES = CHOICES.filter((c) => !LOVE_OLD.has(c.id));

export type Answer = boolean | number | { i: number; name?: string } | undefined;

/** 씨앗값 → 어디서 누구로 태어나는지(룰렛이 보여 줄 값). simulateLife 안의 첫 난수와 같다 */
export function peekBirth(seed: number, basis: "births" | "pop" = "births", custom?: Custom) {
  return drawBirth(createRng(seed).fork("birth"), basis, custom);
}

/** 이 씨앗값 인생의 집안 설정(형제 순서·부모 일·동생·조부모). 출생 신고서와 장면이 엔진과 같은 값을 보게 하는 유일한 원천 */
export function peekFamily(seed: number, basis: "births" | "pop" = "births", custom?: Custom): Family {
  const b = peekBirth(seed, basis, custom);
  const rs = createRng(seed).fork("story"); // lifeRun 안에서 이 줄기의 첫 사용이 drawFamily다
  return noPosthumousSibling(drawFamily(rs, areaOf(b.region), b.quintile, [share("birth.order.dist", "첫째"), share("birth.order.dist", "둘째"), share("birth.order.dist", "셋째") + share("birth.order.dist", "넷째 이상")], seed, b.sex, custom?.name), seed, b.sex, custom?.name);
}

/** 부모가 돌아가신 뒤에는 동생이 태어나지 않는다(2026-11-18 7차 4번). 난수는 쓰지 않고 이미 뽑은 동생 출생 나이만 지운다 */
function noPosthumousSibling(f: Family, seed: number, sex: Sex, name?: string): Family {
  if (f.youngerAt === null) return f;
  const fo = familyOf(seed, sex, f, name);
  const ps = parentsOf(seed, sex, fo.motherAge, fo.fatherAge, name);
  return ps.some((p) => p.ageAtBirth + f.youngerAt! >= p.deathAge) ? { ...f, youngerAt: null } : f;
}

export function drawBirth(rng: Rng, basis: "births" | "pop" = "births", custom?: Custom) {
  const src = basis === "births" ? REGION_BIRTHS : REGION_POP;
  const drawn = rng.pickWeighted(src, src.map((d) => d.value)).label;
  const ratio = SEX_RATIO.get(sidoOf(drawn))!;
  const drawnSex: Sex = rng.chance(ratio / (100 + ratio)) ? "male" : "female";
  const drawnQ = rng.int(1, 5);
  // 커스텀 값은 같은 수만큼 난수를 쓴 뒤 덮어쓴다(이 줄기의 뒤 굴림이 평소 판과 같다)
  const region = custom?.region ?? drawn;
  const sex: Sex = custom?.sex ?? drawnSex;
  const quintile = custom?.quintile ?? drawnQ;
  return { region, sido: sidoOf(region), sex, quintile };
}

/** 기본 선택으로 끝까지 굴린 인생 */
const STARTUP_TRIGGER: ((ind: string) => string)[] = [
  (i) => `${i} 일을 하며 "나도 내 이름으로 장사를 해 보고 싶다"는 생각이 자꾸 들었습니다.`,
  () => "오래 알던 사람이 같이 해 보자고 먼저 말을 꺼냈습니다.",
  () => "월급만으로는 앞이 그려지지 않는다는 생각이 몇 해째 이어졌습니다.",
  (i) => `${i} 쪽에서 아는 얼굴들이 하나둘 자기 가게를 차리는 걸 보며 마음이 흔들렸습니다.`,
  () => "예전부터 접어 둔 꿈이 있었는데, 어느 날 문득 지금이 아니면 안 되겠다 싶었습니다.",
];
const MET_FIRST = ["직장 동료로 만나 가까워졌습니다.", "친구의 소개로 만나 몇 해를 이어 왔습니다.", "학창 시절부터 알던 사이였습니다.", "동네 모임에서 자주 마주치다 가까워졌습니다.", "소개팅에서 만나 천천히 마음을 열었습니다.", "가족의 소개로 만났고, 만날수록 편안했습니다."];
const MET_AGAIN = ["서로의 지난 시간을 알아주는 사이였습니다.", "지인의 소개로 만나 조심스럽게 시작했습니다.", "오래 알던 사이가 인연이 되었습니다."];

export function simulateLife(seed: number, opts: BirthOptions = {}): Life {
  const run = lifeRun(seed, { ...opts, interactive: false });
  for (;;) {
    const r = run.next(undefined);
    if (r.done) return r.value;
  }
}

/** 한 해씩 굴리는 인생. 끝나면 Life를 돌려준다. interactive면 결정에서 멈춘다. */
export function* lifeRun(seed: number, opts: BirthOptions = {}): Generator<Step, Life, Answer> {
  const interactive = opts.interactive ?? false;
  /** 아이 결정 카드(0 갖는다, 1 조금 더 기다린다, 2 난임 상담, 3 당분간 생각하지 않는다). 자동으로 굴리면 0 */
  function* askChild(age: number): Generator<Step, number, Answer> {
    if (!interactive || lastAsk === age) return 0; // 올해 이미 다른 카드를 물었으면 기본(갖는다)으로 둔다
    const v = yield { kind: "event", age, event: childEvent(age, children), ctx: { age, sex, status: "job", marital, children, owner, sido } };
    return typeof v === "number" && v >= 0 && v <= 3 ? v : 0;
  }
  /** 결혼 카드(0 결혼한다, 1 미루고 함께 산다, 2 조금 더 연애한다, 3 헤어진다). 자동으로 굴리면 0 */
  function* askMarry(age: number): Generator<Step, number, Answer> {
    if (!interactive || lastAsk === age) return 0; // 올해 이미 다른 카드를 물었으면 카드 없이 결혼한다(한 해에 결정 창은 하나)
    const partner = loverP ? `${loverP.name.slice(1)}(${age + loverP.gap}세, ${loverP.job})` : "사귀는 사람";
    const yrs = ss.mem.has("dating") ? age - ss.mem.get("dating")! : 0;
    const v = yield { kind: "event", age, event: marryEvent(age, partner, yrs, formatMan(Math.max(0, Math.round(bank))), marryLeft), ctx: { age, sex, status: "job", marital, children, owner, sido } };
    const i = typeof v === "number" ? v : typeof v === "object" && v ? v.i : 0;
    if (marryLeft > 0) return i >= 0 && i <= 3 ? i : 0;
    return i === 1 ? 3 : 0; // 더 미룰 수 없으면 카드는 [결혼한다, 헤어진다] 둘뿐이다
  }
  /** 집 갈림길. 전세를 고르면 보증금을 묶고, 매매·월세로 바꾸면 보증금을 돌려받아 전세 대출부터 갚는다 */
  // keep: 결혼 1~3년 차 "살까 말까" 카드처럼 통계상 살 마음이 없던 해면 기본은 지금 사는 대로(자동 판과 같게)
  function* askHome(age: number, price: number, keep = false, hh = 0, buy?: { price: number; type: string; sido: string }): Generator<Step, HomePick, Answer> {
    const def = keep ? (jeonse > 0 ? 1 : 2) : 0;
    if (!interactive) return (["buy", "jeonse", "rent"] as const)[def];
    const deposit = Math.round(price * (JEONSE_SIDO.get(sido) ?? JEONSE_SIDO.get("전국")!) / 100);
    const ev = homeEvent(age, price, deposit, jeonse > 0, def, birthRegion, hh, Math.max(0, bank), buy);
    const v = yield { kind: "event", age, event: ev, ctx: { age, sex, status: "job", marital, children, owner, sido } };
    const i = typeof v === "number" ? v : typeof v === "object" && v ? v.i : def;
    const pick: HomePick = i === 1 ? "jeonse" : i === 2 ? "rent" : "buy";
    if (jeonse > 0 && pick !== "jeonse") {
      const back = jeonse - loan;
      bank += back;
      extra.push({ text: `전세 보증금 ${formatMan(jeonse)}을 돌려받아 전세 대출을 갚았습니다.`, tone: "plain", id: "jeonse_out", cash: back });
      jeonse = 0; loan = 0; loanAnnual = 0;
    } else if (jeonse === 0 && pick === "jeonse") {
      const own = Math.min(Math.max(bank, 0), deposit);
      bank -= own;
      jeonse = deposit;
      const jl = deposit - own;
      loan += jl; // 창업 대출이 있어도 지워지지 않게 더한다
      loanAnnual += Math.round(jl * P.loanAnnualShare);
      extra.push({ text: `전세 보증금 ${formatMan(deposit)}을 냈습니다. 모은 돈 ${formatMan(own)}${jl > 0 ? `, 전세 대출 ${formatMan(jl)}` : ""}. 이제 월세가 나가지 않습니다.`, tone: "plain", id: "jeonse_in", cash: -own });
    }
    return pick;
  }
  const root = createRng(seed);
  const rb = root.fork("birth");
  const rd = root.fork("death");
  const rm = root.fork("marriage");
  const rw = root.fork("work");
  const rsal = root.fork("salary");
  const rj = root.fork("job");
  const rv = root.fork("event");
  const rh = root.fork("house");
  const rk = root.fork("shock"); // 큰 충격·행운 전용 줄기
  const rc = root.fork("chance"); // 게임 속 확률 전용 줄기(직접 고른 선택에서만 쓴다)
  const rs = root.fork("story"); // 이야기 줄 전용 줄기: 통계를 맞춘 줄기에 영향을 주지 않는다

  const custom = opts.custom;
  const birth = drawBirth(rb, opts.basis, custom);
  const fullName = custom?.name ?? randomName(seed, birth.sex);
  const { sex, quintile } = birth;
  const birthRegion = birth.region;
  // 사는 곳: 이동 결정에서 기본이 아닌 선택을 해야만 바뀐다(아래 값들도 그때 함께 바뀐다)
  const region = birth.region;
  const sido = birth.sido;
  const tfr = TFR_REGION.get(region)!;
  const mortMult = Math.exp(P.mortalityPerYearLE * (LE[sex] - LE_SIDO[sex].get(sido)!));
  const wageRegion = Math.sqrt(INCOME_SIDO.get(sido)! / INCOME_NAT);
  const aptAdj = 1;
  const area = areaOf(region);
  const moves: Life["moves"] = [];
  const family = noPosthumousSibling(drawFamily(rs, area, quintile, [share("birth.order.dist", "첫째"), share("birth.order.dist", "둘째"), share("birth.order.dist", "셋째") + share("birth.order.dist", "넷째 이상")], seed, sex, custom?.name), seed, sex, custom?.name);
  // 부모님이 떠나는 해(내 나이). 가족 칸(facts.parentsOf)과 같은 값이라 이야기와 칸이 어긋나지 않는다. [어머니, 아버지]
  const fo = familyOf(seed, sex, family, custom?.name);
  const pars = parentsOf(seed, sex, fo.motherAge, fo.fatherAge, custom?.name);
  const parLeave = pars.map((p) => p.deathAge - p.ageAtBirth);
  const era = eraPlan(root.fork("era"));
  const childName = fullName.slice(1);
  // 커스텀 이름 판: 첫 중대 결정 풀은 씨앗값 이름과 그 이름으로 뽑은 형제 이름으로 고른다(이름 없이 링크로 열어도 같은 인생)
  const earlyKey = custom?.name ? (() => { const pf = peekFamily(seed, opts.basis, { ...custom, name: undefined }); return `${randomName(seed, sex).slice(1)}|${pf.elderName}|${pf.youngerName}`; })() : undefined;
  const kin = [family.elderName, family.youngerName, ...fo.older.map((s) => s.name), ...pars.map((p) => p.name.slice(1))].filter((x) => !!x);
  const cast = drawCast(root.fork("cast"), childName, kin); // 조연 이름 전용 줄기: 다른 줄기를 건드리지 않는다
  // 만난 사람 명부(2026-11-17 C): 한 판 안에서 다른 사람에게 같은 이름(성 뺀 이름)이 붙지 않게 쓴 이름을 모은다
  const used = new Set<string>([childName, ...kin, cast.친구, cast.동기, cast.선배.replace(/ 선배$/, ""), cast.전우]);
  const met = new Map<CastRole, [number, number]>();
  let rosterBoss = ""; // 조연 명부에는 이야기에서 처음 이름이 나온 상사를 올린다(일터를 옮겨도 {상사}는 새 상사로 바뀌므로)
  const meet = (tpl: string, a: number) => { for (const r of castIn(tpl)) { if (r === "상사" && !met.has(r)) rosterBoss = cast.상사; const m = met.get(r); met.set(r, m ? [m[0], a] : [a, a]); } };
  const ss = newStoryState();
  let lastShockAge = -9; // 충격 사건은 두 해 연달아 나오지 않는다(2026-11-19 10차 6순위)
  const shockSeen = new Set<string>(); // 충격 사건 문장은 한 인생에서 한 번만(2026-11-19 10차)
  let prevStatus: Status | null = null;
  let milSaved = 0; // 군 복무 중 봉급에서 모은 돈(만 원)
  let statusSince = 0;
  let bridgeAt = -1; // 은퇴 뒤 일자리를 시작한 나이. 기간이 정해진 계약이라 해고, 구조조정 줄은 띄우지 않는다(공공과 같은 pub 처리)

  // 평생 한 번 정하는 것
  const zPerson = P.classZWeight * QUINTILE_Z[quintile - 1] + Math.sqrt(1 - P.classZWeight ** 2) * rb.normal(0, 1);
  // 값은 안 쓰지만 rh 난수를 한 번 소비하므로 지우면 모든 판의 지문이 바뀐다
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const zAsset = P.assetRho * zPerson + Math.sqrt(1 - P.assetRho ** 2) * rh.normal(0, 1);
  const willMarry = rm.chance(P.everMarry);
  let marryAge = willMarry ? pickRange(rm, MARRY_AGE[sex]) : Infinity;
  let college = rw.chance(P.collegeRate);
  const serve = sex === "male" && rw.chance(P.serveRate);
  const wait = rw.pickWeighted(WAIT, WAIT.map((x) => x.w)).range;
  let waitLeft = Math.round(rw.int(wait[0], wait[1]) / 12);
  let retireAge = pickRange(rw, RETIRE);
  // 수능, 대학, 대학원(별도 난수 줄기 edu: 다른 줄기를 건드리지 않는다). 모두 미리 뽑아 두어 선택 순서가 바뀌어도 같은 값이다
  const re = root.fork("edu");
  const csatNoise = re.normal(0, 1);
  const uMajor = re.next();
  const uMaster = re.next();
  const uPhd = re.next();
  let sat = false;
  let band: Tier = 2;
  let csatAsk: { pc: number; pct: number; band: Tier } | null = null; // 18세에 고른 수능 선택
  let eduNow: Edu | null = null;
  let eduStage = 0;
  let stageEndAsked = false;

  // 해마다 바뀌는 것
  let marital: Marital = "single";
  let spouseAge = 0;
  let spouseName = "";
  let marryLeft = 2; // 결혼 카드에서 더 미룰 수 있는 횟수
  let marryShift = 0; // 전역, 졸업, 첫 취업 같은 큰일과 겹쳐 결혼을 한 해씩 민 횟수(최대 2, 2026-12-17 규칙 가)
  let marryGap = 0; // 앞선 결정과 간격이 모자라 결혼을 민 횟수(최대 1)
  const told = new Set<string>(); // 결혼 전 연애 줄(진지한 이야기, 가족 인사)을 이미 보여 준 사람. 결혼을 밀어도 같은 줄이 두 번 나오지 않게
  let birthDefer = false; // 큰일과 겹쳐 미룬 출산: 다음 해에 바로 이어진다
  // 연애 카드와 만난 사람(2026-11-17 C). 사람마다 이름, 나와의 나이 차, 직업, 성격을 처음 만날 때 한 번 정해 그 판 내내 그대로 쓴다
  const oppo: Sex = sex === "male" ? "female" : "male";
  let pn = 0;
  const newPerson = (age: number, re = false): Person => {
    const r = root.fork("person" + pn++); // 사람마다 따로 된 줄기: 다른 굴림을 건드리지 않는다
    const g = (re ? P.remarryGap : P.spouseAgeGap) + r.normal(0, re ? P.spouseAgeSd + 1 : P.spouseAgeSd); // 배우자 나이 차 분포 그대로
    const gap = Math.round(sex === "male" ? -g : g); // 성인 조건(상대가 19세 이상)은 쓰는 때의 나이로 맞춘다(2026-11-17 5차: 0살에 정한 간격이 평생 19살 차이가 되던 문제)
    return { name: uniqueName(Math.floor(r.next() * 2_000_000_000) + 1, oppo, used), gap, job: LOVE_JOBS[r.int(0, LOVE_JOBS.length - 1)], trait: LOVE_TRAITS[r.int(0, LOVE_TRAITS.length - 1)], rel: "연인", since: age };
  };
  /** 상대가 쓰이는 때의 나이로 간격을 맞춘다: 상대는 19세 이상, lim 안(소개는 ±5, 재혼은 ±8) */
  const fitGap = (p: Person, at: number, lim = Infinity) => { p.gap = Math.max(19 - at, Math.min(lim, Math.max(-lim, p.gap))); return p; };
  const people: Person[] = []; // 사귄 사람과 배우자(헤어지거나 떠나도 남는다)
  let loverP: Person | null = null; // 지금 사귀는 사람
  let prospect: Person | null = null; // 다음에 만날 사람(이야기 줄의 {연인}, 다음 연애 카드의 상대)
  let chosen = false; // 카드에서 직접 고른 만남(결혼할 운명과 달리 결혼 전에 끝날 수 있다)
  let loveRest = -1; // 헤어진 해(그해에는 새 연애 카드가 오지 않는다)
  let loveLast = -9; // 마지막 연애 카드를 받은 나이(밀린 카드가 다음 카드와 붙지 않게 두 해는 띄운다)
  const endLover = (age: number, why: string) => { if (loverP) { loverP.end = age; loverP.why = why; } loverP = null; chosen = false; loveRest = age; delete cast.연인; };
  const rl = root.fork("love"); // 연애 카드 전용 줄기
  const loveAt: number[] = [];
  for (let a = 20 + rl.int(0, 2); a <= 40; a += rl.int(3, 5)) loveAt.push(a); // 20~40세 약 4년에 한 번
  loveAt.push(43 + rl.int(0, 4), 51 + rl.int(0, 6)); // 41~60세 늦은 인연, 재혼 카드
  const fateAt = willMarry && marryAge - 2 >= 20 && marryAge - 2 <= 60 ? marryAge - 2 : -1; // 결혼할 운명인 사람은 이 해의 카드가 그 만남이다
  if (fateAt > 0) {
    if (fateAt > 40) { const late = loveAt.filter((a) => a > 40); loveAt.splice(loveAt.indexOf(late.reduce((b, a) => (Math.abs(a - fateAt) < Math.abs(b - fateAt) ? a : b))), 1); } // 늦은 결혼은 늦은 인연 카드 한 장을 대신한다
    for (let i = loveAt.length - 1; i >= 0; i--) if (Math.abs(loveAt[i] - fateAt) <= 2) loveAt.splice(i, 1);
    loveAt.push(fateAt); loveAt.sort((a, b) => a - b);
  }
  let loveI = 0;
  let loveMiss = 0; // 이어지지 않은 만남 횟수(9차 N2: 한 인생에 두 번까지)
  const endSpouse = (age: number, why: string) => { const sp = people.find((x) => x.rel === "배우자" && x.end === undefined); if (sp) { sp.end = age; sp.why = why; } };
  const fateMarry = marryAge;
  let petKind: (typeof PET_KINDS)[number] | null = null; // 들인 반려동물 종류(카드로 고른다)
  let petLeaveAt = -1; // 떠나는 나이
  let petMidAt = -1; // 함께 사는 중간 줄이 나오는 나이(11차 N3)
  let petGoneKind: (typeof PET_KINDS)[number] | null = null; // 떠난 뒤 첫째·둘째 해 줄에 쓸 종류
  let petAsks = 0;
  let petNextAge = 0;
  const surname = fullName.slice(0, 1); // 아이는 아버지 성을 따른다
  let marriedAt = 0;
  let lastBirthAge = 0;
  let children = 0;
  let studyLeft = 0;
  let milLeft = serve ? 2 : 0;
  // 입대 나이(2026-11-05 사용자 결정): 대학생은 1~2학년을 마치고 21~22세, 바로 일하는 사람은 21~22세. 별도 난수 줄기라 다른 굴림에 영향 없음(D)
  const milAge = 21 + root.fork("mil").int(0, 1);
  /** 입대 전에 고른 진로 준비는 전역한 해에 시작한다 */
  let pendingTrack = -1;
  let leave = 0;
  /** 일을 쉬는 해(2026-12-13): 전업(home, 가사와 육아)이나 쉬는 중(rest). 남은 햇수가 0이 되면 일자리를 새로 구한다 */
  let breakLeft = 0;
  let breakKind: "home" | "rest" = "home";
  let owner = false;
  let bank = 0;
  // 첫 월급 카드에서 고른 돈 굴리는 법(2026-11-15 B2). 비어 있으면 예금만(자동 인생과 같다)
  let investMix: Partial<Record<Asset, number>> = {};
  let investWay = INVEST_WAYS[0].label; // 지금 굴리는 법 이름
  let investIdx = 0; // 지금 굴리는 법의 MIXES 번호(줄인 경우에도 원래 번호)
  // 투자 바꾸기 카드(2026-11-17 16차, D5): 굴린 몫이 ±20% 넘게 움직인 해의 다음 해에 묻는다(한 판에 3번까지, 5년 간격). 은퇴 무렵 줄이기 카드는 한 번
  let swing: { at: number; pct: number } | null = null;
  let swingAsks = 0;
  let swingLast = -99;
  let fallRun = 0, fallTold = 0, riseTold = 0; // 굴린 자산이 해마다 연달아 내린 햇수와 그 줄을 쓴 횟수(2026-11-19 8차 N9: 오르는 해만 쓰이던 것)
  let retireInvestAsked = false;
  let lastRelief = -99;
  let loan = 0;
  let loanAnnual = 0;
  let houseValue = 0;
  /** 전세 보증금(만원). 전세 대출은 loan에 함께 잡는다 */
  let jeonse = 0;
  let zNow = zPerson;
  let firstWorkAge = -1;
  // 월급 상태: 한 번 오른 월급은 떨어지지 않고 해마다 이어진다(삭감과 이직은 사건에서만). wage = 규모, 지역, 학력을 곱하기 전의 기준 월급(만원)
  let wage = 0;
  let wageAge = 0; // wage를 마지막으로 정한 나이
  let floorLift = 1; // (일부러 승진만 쌓인다: 삭감이나 동결로 바닥이 내려가지는 않는다) 최저임금 바닥에 묶인 사람도 승진은 보이게: 승진 인상을 바닥 위에 곱한다(6차 C3)
  let wage0 = 0; // 첫 월급(30년차가 신입보다 낮아지지 않게 하는 바닥)
  let prevJobIncome = 0; // 지난해 월급(최저임금에 묶여 그대로인지 보려고)
  const recalls: { at: number; label: string; bank: number }[] = []; // 큰 선택을 한 나이와 그때 통장(일곱 해 뒤 회상 줄, 2026-11-15 D)
  let minLineAt = -9; // 최저임금 줄을 마지막으로 쓴 나이(해마다 반복하지 않게 세 해에 한 번)
  let isExec = false; // 임원이 되었는가(22년차 이후 직급 표시)
  let execTried = false; // 임원 심사를 이미 보았는가
  let careerYears = 0; // 직장인으로 일한 햇수(직급 기준)
  let paidYears = 0; // 일한 햇수(직장, 가게). 국민연금 가입 기간으로 본다
  let contract = false; // 60세 넘어 계약직으로 일하는 중(월급 고정, 직급 "계약직")
  let priceIdx = 1; // 집값 수준(20세 = 오늘 시세 1). 해마다 시도별 실질 집값 변화로 움직인다
  let lastJob: Job | null = null; // 가게를 열며 그만둔 직장(끝난 인생의 직장 기록용)
  let noticed = false; // 첫 일자리 통지서를 띄웠는지
  let rehire = false; // 가게를 접고 다시 취업하는 중(월급을 경력 단절 감액에서 시작)
  let lossRehire = false; // 일자리를 잃고 다시 취업하는 중(복귀 줄과 연봉 숫자를 남긴다, 2026-11-13)
  let tenure = 0; // 지금 회사에서 일한 햇수(회사가 바뀌면 0)
  let firstJobName: string | undefined; // 첫 직장 이름(입사 동기 소식용)
  let childWait = 2; // 결혼한 해부터 첫 아이를 갖기까지 최소 햇수(D, 결혼한 해에 바로 출산하지 않게)
  let houseCards = 0; // 집 갈림길 카드를 본 횟수(평생 3번까지)
  let childHold = 0; // 이 나이가 지나야 아이 결정이 다시 나온다("조금 더 기다린다", "당분간 생각하지 않는다")
  let retryBirth = false; // 유산 뒤 다음 해에 다시 임신이 이어진다(출산 횟수는 그대로 두고 시기만 한 해 늦춘다)
  let lossN = 0; // 일자리를 잃은 횟수(카드 문장 변주용)
  let lossBack: number | null = null; // 실직 카드가 정한, 다니던 회사로 돌아갈 확률(없으면 P.rehireBackShare)
  const rt = root.fork("startstat"); // 시작 능력치 전용 줄기: 다른 줄기를 건드리지 않는다
  let st: States = { health: 50 + rt.int(-15, 15), mind: 50 + rt.int(-15, 15), skill: 50 + rt.int(-15, 15), bond: 50 + rt.int(-15, 15) };
  let job: Job | null = null;
  const wantWork = root.fork("want").chance(num("work.senior.want_work") / 100); // 나이 들어서도 일하고 싶은 사람(A, 사람마다 한 번)
  let movedFrom: Job | null = null; // 올해 스스로 그만둔 직장(새 일터 줄을 쓰려고)
  let movedYears = 0;
  let bridge: { main: Job | null; left: number } | null = null; // 은퇴 뒤 일자리(2026-12-09). main은 주된 일자리 기록
  let bridgeIncome = 0;
  const momentSeen = new Set<string>(); // 직업 장면 줄은 직업마다 한 번
  let wageSize = 1; // 첫 일자리 규모의 임금 배수. 이직해도 그대로 둔다: 이직 제안의 "월급 약 5% 높게"가 소득과 어긋나지 않게(규모 차이는 협상된 월급에 이미 들어 있다고 본다)
  // 기본이 아닌 선택이 남기는 결과(기본 선택은 아무것도 남기지 않아 통계 그대로다)
  const mods: { kind: "income" | "mort"; mult: number; until: number }[] = [];
  const arcs: { due: number; id: string }[] = [];
  let dz: Dz | null = null; // 건강검진 이상 소견의 숨은 병(health.ts)
  // 줄기는 한 판에 한 번씩만(부모 돌봄 줄기는 부모마다 다시 올 수 있다)
  const arcSeen = new Set<string>();
  const evN = new Map<string, number>(); // 사건이 이 인생에 몇 번째로 나왔는지(문장 변주용)
  // 2026-11-06 사용자 플레이: 선택 카드가 3해 연속 나오고 같은 선택(술자리)이 자꾸 반복됐다. 선택 카드 사이는 3해 이상 띄우고, 같은 카드는 한 인생에 2번까지만 낸다(정해진 나이의 갈림길과 이어지는 이야기는 예외)
  // 2026-11-10 개편: 모든 질문(진로 갈림길, 졸업, 대기업 불합격 뒤, 은퇴, 창업, 해마다 오는 사건, 이어지는 이야기, 정해진 나이의 선택, 작은 선택)이 askAllowed와 markAsk를 거친다.
  // 한 해에 선택은 한 장, 선택 다음 한 해는 쉬고(큰 갈림길은 두 해), 밀린 선택(이어지는 이야기, 정해진 나이의 선택)은 버리지 않고 다음 해로 미룬다.
  // 진로, 졸업, 은퇴, 창업, 불합격 뒤 선택은 반드시 나와야 하는 구조 선택이라 간격에 막히지 않고, 물은 해를 기록해 뒤따르는 선택을 막는다.
  let lastAsk = -99;
  let askGap = 2;
  const askN = new Map<string, number>();
  const ASK_MAX = 2;
  const askMax = (id: string) => LIFE_MAX[id] ?? ASK_MAX;
  const topicAsk = new Map<number, { n: number; last: number }>();
  const topicOk = (id: string, age: number) => { const i = TOPICS.findIndex((t) => t.ids.includes(id)); const t = topicAsk.get(i); return i < 0 || !t || (t.n < TOPICS[i].max && age - t.last >= TOPICS[i].gap); };
  const topicMark = (id: string, age: number) => { const i = TOPICS.findIndex((t) => t.ids.includes(id)); if (i >= 0) topicAsk.set(i, { n: (topicAsk.get(i)?.n ?? 0) + 1, last: age }); };
  // 진단이 먼저 오는 죽음(2026-11-14, intent/death-foreshadow.md): 진단받은 해(dxAt)부터 죽는 해(dieAt)까지는 새 갈림길 카드를 묻지 않는다
  let dieAt = -1;
  let dxAt = -1;
  let dxCause = "";
  const askAllowed = (age: number) => dieAt < 0 && age - lastAsk >= askGap;
  const markAsk = (age: number, major?: boolean) => { lastAsk = age; askGap = major ? P.majorGap : 2; };
  const pushArc = (due: number, id: string) => { if (!id.startsWith("care_") && arcSeen.has(id)) return; arcSeen.add(id); arcs.push({ due, id }); };
  const modMult = (kind: "income" | "mort", age: number) => mods.filter((m) => m.kind === kind && m.until > age).reduce((p, m) => p * m.mult, 1);
  let trackAsked = false;
  let startupAsked = false;
  let noStartup = false;
  let seekLeft = 0;
  let forceShop = false;
  let familyShop = false; // 부모 가게를 이어받는다: 동네 가게를 작게 연다
  let shopLeft = 0;
  let shop: ShopRecord | null = null;
  const shops: ShopRecord[] = [];
  // 희귀 성장 줄기(2026-11-12, D등급 가정): 문 닫지 않고 오래 갈 가게만 아주 드물게 회사로 큰다. 따로 떼어 낸 난수 줄기라 다른 인생은 그대로다
  let grow: { start: number; name: string; openAge: number } | null = null;
  let grown: Life["grown"];
  const extra: StoryLine[] = [];
  /** 효과를 적용하고 화면에 보일 칩(실제로 바뀐 값)을 돌려준다. 막대는 이 칩만큼만 바뀐다 */
  const sr = (fx: Partial<States> | undefined, mult = 1): Partial<States> | undefined => { const r = applyShown(st, fx, mult); st = r.st; return r.shown; };
  let retireAsks = 0;
  let quitForGood = false; // 스스로 일찍 은퇴하면 은퇴 뒤 일자리를 다시 잡지 않는다
  // 문(gate)이 있는 카드: 이 인생에 오는지와 언제부터 묻는지를 카드마다 따로 한 번 정한다
  const gated = LIFE_CHOICES.flatMap((d) => {
    if (d.gate === undefined) return [];
    const g = root.fork("gate" + d.id);
    const due = g.int(d.ages[0], Math.max(d.ages[0], d.ages[1] - 8));
    return g.chance(d.gate) ? [{ d, due: d.when?.mem ? d.ages[0] : due }] : [];
  });
  let bias: { size?: string; industry?: string } = {};
  // ── 게임 속 확률(chance.ts) ──
  const laters: ({ due: number; id: string; tags: string[]; from: string } & NonNullable<ChoiceOption["later"]>)[] = []; // 선택이 남긴 나중 일
  let fails = 0; // 연속 실패 수. 2번이면 다음 확률에 오기 +15%p(보이게)
  let prepAt = -99; // "이직 준비" 태도를 마지막으로 고른 나이. 올해·지난해면 옮기는 선택에 +10%p(보이게)
  let prepOn = false;
  const pctOf = (spec: ChanceSpec) => chancePct(spec, st, quintile, fails >= 2, prepOn);
  /** 정해 둔 확률로 굴린다(보인 값 = 굴린 값) */
  const roll = (pct: number) => { const ok = rc.next() * 100 < pct; fails = ok ? 0 : fails + 1; return { pct, ok }; };
  /** 물을 때 선택지에 지금 확률을 채운다 */
  const withPct = (e: LifeEvent): LifeEvent => ({ ...e, options: e.options.map((o) => (o.chance ? { ...o, pct: pctOf(o.chance), grit: fails >= 2, prep: prepOn && !!o.chance.move } : o)) });
  let bigTries = 0; // 대기업 준비: 1 첫 도전 대기, 2 마지막 도전 대기
  let bigPct = 0; // 고를 때 보인 확률(그대로 굴린다)
  let bigPass = false;
  let lowerHire = false; // "눈높이를 낮춰 지원"을 고르면 첫 일자리 통지서에서 300인 이상 대기업이 빠진다
  let lastStartup = -99; // 가게를 연 해(창업 뒤 몇 해는 채무 조정이 나오지 않는다)
  let wedHomeAsked = false; // 이번 결혼에서 "살까 말까" 카드를 이미 봤는지(결혼할 때마다 새로)
  let homeWait = false; // 집 갈림길이 이혼, 사별, 창업, 다른 선택과 겹쳐 다음 해로 밀린 상태
  /** 진로 준비 줄기가 켜졌다(대기업, 공공, 자격증, 하고 싶은 일): 준비 기간 이야기가 나오고, 쉬며 일해 보는 선택은 나오지 않는다 */
  const startPrep = (age: number) => { ss.mem.set("prep_on", age); };
  const applyOut = (outs: Out[] | undefined, age: number) => {
    for (const o of outs ?? []) {
      if (o.kind === "wait") { if (!job) waitLeft += o.years; }
      else if (o.kind === "seek") seekLeft += o.years;
      else if (o.kind === "shop" || o.kind === "family") { familyShop = o.kind === "family"; forceShop = true; retireAge = Math.max(retireAge, age + 1 + P.shopMinRows); } // 은퇴 직전에 연 가게도 문을 연다(가게는 다음 해에 열고 최소 두 해로 그리므로 은퇴를 그만큼 미룬다)
      else if (o.kind === "retire") { retireAge = age + 1; retireAsks = 2; quitForGood = true; }
      else mods.push({ kind: o.kind, mult: o.mult ?? 1, until: age + o.years });
    }
  };
  /** 올해 열 가게를 미리 굴린다(창업 카드에 필요한 돈을 보이려고). scale이 1보다 작으면 규모를 줄인 가게(비용과 매출이 같은 비율로 준다, 통계 없음 D) */
  const planShop = (age: number, scale = 1, pick?: Path) => {
    const rs = root.fork("shop" + age);
    const shopSeed = Math.floor(rs.next() * 2_000_000_000) + 1;
    const path = pick ?? rs.pickWeighted(PATHS, PATHS.map(() => 1));
    // 가게마다 운이 갈린다(2026-11-02 사용자 결정: 창업이 늘 힘들면 안 된다). 대박 20%·안정 30%·나머지는 통계 그대로. 통계에서 벗어난 가정이다.
    const luck = rs.next();
    const base = pathParams(path);
    const lucky = luck < 0.2 ? { rev0: base.rev0 * 2, margin: base.margin + 0.06, drag: base.drag * 0.5 } : luck < 0.5 ? { rev0: base.rev0 * 1.4, margin: base.margin + 0.03 } : undefined;
    const params = scale === 1 ? lucky : { ...lucky, rev0: (lucky?.rev0 ?? base.rev0) * scale, startupCost: base.startupCost * scale };
    return { shopSeed, path, res: simulateShop(shopSeed, path, { params }) };
  };
  /** 가게 비용 중 통장으로 낼 몫과 대출로 잡을 몫(만원) */
  const costSplit = (res: { startupCost: number }) => {
    const cost = Math.round(res.startupCost / 10000);
    const own = Math.min(Math.max(Math.round(bank), 0), cost);
    return { cost, own, borrow: cost - own };
  };
  const openShop = (age: number, plan: ReturnType<typeof planShop>) => {
    const { shopSeed, path, res } = plan;
    // 연 해에 바로 폐업하지 않는다(2026-11-13 사용자 플레이): 첫해를 못 넘긴 가게도 연 해와 그다음 해, 두 해로 그린다. 20년을 넘긴 가게는 은퇴 때까지 이어진다
    const lim = Math.max(1, retireAge - age);
    const years = Math.max(Math.min(P.shopMinRows, lim), Math.min(res.closedYear ?? lim, lim));
    const name = shopName(shopSeed, path);
    shop = { age, name, path, years, closed: res.closedYear !== null && (res.closedYear >= P.shopMinRows ? years === res.closedYear : years >= P.shopMinRows), ending: res.ending, aftermath: res.aftermath, netWorth: res.netWorthAtEnd, startupCost: res.startupCost };
    shopLeft = years;
    grow = !shop.closed && years >= P.shopGrowMinYears && root.fork("grow" + age).chance(P.shopGrowChance) ? { start: age + P.shopGrowAfter, name, openAge: age } : null;
    // 통장으로 못 내는 몫은 대출로 잡는다(2026-11-10): 통장이 곧바로 빚 한도를 넘어 채무 조정으로 이어지던 모순을 없앤다
    const { own, borrow } = costSplit(res);
    bank -= own;
    if (borrow > 0) { loan += borrow; loanAnnual += Math.round(borrow * P.loanAnnualShare); }
    familyShop = false;
    lastStartup = age;
    extra.push({ text: `${familyShop ? "물려받은 가게를 손봐 " : ""}${PATH_NAME[path]} ${name}${eulreul(name)} 열었습니다. ${familyShop ? "손보는 데 든 돈" : "창업 비용"} ${formatWon(res.startupCost)}${borrow > 0 ? `, 모은 돈 ${formatMan(own)}과 대출 ${formatMan(borrow)}으로 마련했습니다` : ""}.`, tone: "plain", id: "shop_open", cash: -own, note: { text: `새로 연 사업체의 5년 생존율은 ${num("survival.firm.5y")}%입니다`, id: "survival.firm.5y" } });
  };
  const endShop = (atAge: number) => {
    if (!shop) return;
    const settleMan = Math.round(shop.netWorth / 10000);
    bank += settleMan;
    if (shop.grownAt !== undefined) {
      bank += P.shopGrowSaleMan;
      extra.push({ cash: settleMan + P.shopGrowSaleMan, id: "shop_grow_end", text: growHandover(formatMan(P.shopGrowSaleMan)), tone: "good" });
    } else extra.push({ cash: settleMan, id: "shop_close", text: shop.closed ? `가게가 문을 닫았습니다. 폐업 이유: ${closeReason(shop.ending)}.` : `${PATH_NAME[shop.path]} ${shop.name}에서 보낸 ${shop.years}년이 끝났습니다 — ${shop.ending}.`, tone: shop.closed ? "bad" : "good" });
    // 폐업한 사람 가운데 취업·취업 준비로 이어지는 비율만 구직 중으로 보고, 나머지는 바로 다른 일을 하거나 쉰다
    if (shop.closed && rw.chance(share("survival.closure.aftermath", "취업·취업 준비") / 100)) seekLeft = 1;
    // 폐업 뒤의 마음·재기 이야기가 나오도록 기억을 남긴다(이야기 줄기에만 쓰이고 통계 줄기에는 영향이 없다)
    if (shop.closed) ss.mem.set("shop_closed", atAge);
    shops.push(shop);
    shop = null;
  };

  const rows: YearRow[] = [];
  const usedNotes = new Set<string>(); // 이정표 근거 줄은 한 인생에서 같은 줄을 한 번만 붙인다(이미 나온 줄도 센다)
  const jong = (w: string) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 !== 0; };
  /** 새 일터의 상사 한 줄(2026-11-15 D): "팀장은 김성민입니다. 회의는 짧게…" 이름과 버릇은 지어낸다 */
  // 만난 상사는 명부에 남긴다(2026-11-17 C): 이름은 판 안에서 겹치지 않고, 나이는 처음 만날 때 한 번 정한다(연출, 난수 없음). 이야기 줄의 {상사}는 가장 최근에 만난 상사다
  const bosses: { name: string; title: string; job: Job; at: number; age0: number }[] = [];
  const bossLine = (j: Job, atAge: number): string => {
    const b = bossOf(seed, `${j.name}${atAge}`, j.size, j.industry, used);
    cast.상사 = `${b.name.slice(0, 1)} ${b.title}`; // 일터를 옮기면 이야기 줄의 {상사}도 새 상사로 바뀐다(2026-11-19 10차 4순위)
    bosses.push({ name: b.name, title: b.title, job: j, at: atAge, age0: atAge + 9 + ((seed + atAge) % 10) });
    return `${b.title}${jong(b.title) ? "은" : "는"} ${b.name}입니다. ${b.quirk}`;
  };
  const seniorAge = 3 + (seed % 5); // 일터 선배는 나보다 이만큼 위(연출)
  /** 오른쪽 칸 「함께한 사람」(2026-11-17 C): 연인, 배우자, 친구, 상사, 선배. 떠난 사람은 gone에 까닭 */
  const peopleRows = (age: number, working: boolean): PersonRow[] => {
    const out: PersonRow[] = people.map((x) => ({ name: x.name, rel: x.rel, age: age + x.gap, job: x.job, ...(x.end !== undefined ? { gone: x.why ?? "헤어짐" } : {}) }));
    if (met.has("친구")) out.push({ name: cast.친구, rel: "친구", age });
    const cur = bosses.length > 0 && working && job === bosses[bosses.length - 1].job ? bosses.length - 1 : -1;
    bosses.forEach((b, i) => out.push({ name: b.name, rel: "상사", age: b.age0 + age - b.at, job: b.title, ...(i !== cur ? { gone: "일터가 바뀜" } : {}) }));
    if (met.has("선배")) out.push({ name: cast.선배.replace(/ 선배$/, ""), rel: "선배", age: age + seniorAge });
    // 이야기에 이름이 굵게 나오는 사람은 오른쪽 칸에도 있어야 한다(2026-11-17 5차). 동기와 전우는 나이가 비슷하다(연출)
    if (met.has("동기")) out.push({ name: cast.동기, rel: "동기", age: age + (seed % 3) - 1 });
    if (met.has("전우")) out.push({ name: cast.전우, rel: "전우", age: age + (seed % 2) });
    return out;
  };
  /** 상용 직장을 떠날 때 퇴직금(2026-11-15 B4): 근속 1년마다 30일분 평균임금(법정 최소, C). 게임은 지난해 세전 월급 x 근속 햇수로 셈한다 */
  let lastSeverance = 0; // 방금 받은 퇴직금(실직 카드에 금액을 보이려고)
  const severancePay = (atAge: number, out: StoryLine[]) => {
    lastSeverance = 0;
    const last = rows[rows.length - 1];
    // 정년 뒤 계약직은 정년 때 퇴직금을 이미 받았다. 계약 첫 두 해 안에 끝나면 따로 셈하지 않는다(D: 퇴직금 줄이 두 해 잇달아 나오지 않게)
    if (!job || job.type !== "상용" || tenure < (contract ? 2 : 1) || !last || last.status !== "job" || last.income <= 0) return;
    const amt = Math.round(last.income * tenure * (num("work.severance.days") / 30));
    bank += amt;
    lastSeverance = amt;
    out.push({ text: `${SEVERANCE_HEAD[(seed + atAge) % SEVERANCE_HEAD.length]} ${tenure}년 일한 퇴직금 ${formatMan(amt)}이 통장에 들어왔습니다.`, tone: "plain", id: "severance", tags: ["돈"], cash: amt });
  };
  let housingPension = 0; // 주택연금 연 수령액(만원). 가입하면 죽을 때까지
  let oldWorkUntil = -1; // 연금 카드에서 작은 일을 고르면 이 나이까지 월 활동비를 번다
  let refusedCutAt = -9; // 감봉을 거절한 나이(다음 해 정리 대상이 될 가능성이 커진다, D)
  /** 그 나이에 일자리를 잃는가. 해마다 따로 갈라낸 줄기라 한 해 앞서 미리 알 수 있다(전조 카드용, 2026-11-17 5차) */
  const layoffAt = (a: number) => root.fork("lay" + a).chance(Math.min(1, (UNEMPLOY(a) * P.unemployScale * (a === refusedCutAt + 1 ? 1.5 : 1)) / 100));
  const marriages: Life["marriages"] = [];
  const divorces: Life["divorces"] = [];
  const births: Life["births"] = [];
  const kidLives: KidLife[] = []; // 아이마다 태어날 때 한 번 정하는 평생 이정표(가족 깊이 M1)
  const kidEnd: Rng[] = []; // 아이마다 생명표를 굴리는 따로 줄기(가족 깊이 L): 다른 굴림을 건드리지 않는다
  const myAthlete = dreamOf(childName) === "운동선수" && root.fork("pathlete").chance(ATHLETE); // 내 운동부 길(가족 깊이 L): 아이와 같은 비율, 따로 줄기
  let tieMap: Record<string, number> = {}; // 사람마다 사이(가족 깊이 M4)
  let tieSpouse = "";
  const kmUsed = new Map<string, number>(); // 이정표 문장 차례(이정표마다)
  const kmStart = root.fork("kmstart").int(0, 5);
  let deathAge: number = P.maxAge;
  let cause = "";

  for (let age = 0; age <= P.maxAge; age++) {
    if (dieAt === age) {
      deathAge = age;
      cause = dxCause;
      break;
    }
    // 오래 앓는 사인은 "미리 굴려 보기": 올해 주사위에 k년 뒤(1~2년)의 오래 앓는 사인 몫을 미리 얹어, 맞으면 올해 진단받고 k년 뒤에 죽는다.
    // 올해 몫에서는 그만큼을 뺀다. 죽는 나이의 분포는 생명표 그대로이고 기록에 진단과 치료의 해가 앞에 생긴다. 진단 뒤에는 주사위를 굴리지 않는다
    if (dieAt < 0) {
      const dzEx = excessHazard(dz, age); // 미룬 정밀검사의 숨은 병이 얹는 사망 확률(health.ts). 제때 받았거나 병이 없으면 0이라 통계 그대로
      const qb = (x: number) => QX[sex][Math.min(x, 100)] * mortMult * modMult("mort", x) * mortMultOf(st.health); // 체력 효과(D4): 중심 체력에서 평균 1배
      const k = age >= P.dxMinAge && age < P.maxAge ? Math.min(1 + Math.floor(root.fork(`dxlead${age}`).next() * 2), P.maxAge - age) : 0;
      const cdNow = causeDist(sex, age);
      const cdLater = k > 0 ? causeDist(sex, age + k) : cdNow;
      const { alive, free } = DX_PREP[sex];
      const qs = age >= P.maxAge ? 1 : Math.min(1, qb(age) * (k > 0 ? 1 - chronicOf(cdNow) : 1) * (alive[age] / free[age]) + dzEx);
      const qc = k > 0 ? Math.min(1, qb(age + k)) * chronicOf(cdLater) * (alive[age + k] / free[age]) : 0;
      const q = Math.min(1, qs + qc);
      if (rd.chance(q)) {
        if (k > 0 && root.fork(`dxkind${age}`).chance(qc / (qs + qc))) {
          const ch = cdLater.filter((d) => CHRONIC_CAUSES.has(d.label));
          dxCause = rd.pickWeighted(ch, ch.map((d) => d.value)).label;
          dxAt = age;
          dieAt = age + k;
        } else {
          deathAge = age;
          const cd = age >= P.dxMinAge ? cdNow.filter((d) => !CHRONIC_CAUSES.has(d.label)) : cdNow;
          cause = rd.pickWeighted(cd, cd.map((d) => d.value)).label;
          const dzCause = causeOf(dz);
          if (dzCause && dzEx > 0 && root.fork(`hcause${age}`).chance(dzEx / q)) cause = dzCause; // 얹힌 위험 몫만큼은 그 병이 죽음의 원인이다
          // 갑작스럽지 않은 병의 죽음에는 앞선 1~2해에 증상과 병원 줄을 붙인다(11차 N4). 이미 지나간 줄의 이야기에 더하므로 난수 줄기와 상태는 건드리지 않는다
          if (age >= 30) symptomLines(cause, age, root.fork("symptom")).forEach((text, i) => { const prev = rows[rows.length - 1 - i]; if (prev && prev.age >= age - 2 && !prev.story.some((x) => /큰 문제는 없|별일 없|이상 없|건강해 보/.test(x.text))) prev.story.push({ text, tone: "bad", id: "pre_symptom", tags: ["건강"] }); });
          break;
        }
      }
    }
    const events: string[] = [];
    let kid: YearRow["kid"];
    const bank0 = bank; // 올해 통장 결산(통장 칸 펼치기)용


    // ── 수능: 선택은 18세에 묻고(2026-11-11: 다음 해 진로 갈림길과 연달아 나오지 않게 한 해 쉰다), 결과는 19세에 낸다. 보지 않으면 대학 문이 좁아진다. 기본 선택은 진학률로 굴린 값을 따른다 ──
    if (age === 18) {
      markAsk(age, true);
      if (interactive) {
        const bandAsk = bandOf(csatZ(st.skill, quintile, csatNoise));
        const ask = withPct(csatEvent(bandAsk, college ? 1 : 2));
        const v = yield { kind: "event", age, event: ask, ctx: { age, sex, status: "school", marital, children, owner, sido } };
        csatAsk = { pc: typeof v === "number" && ask.options[v] ? v : college ? 1 : 2, pct: ask.options[0].pct!, band: bandAsk };
      }
    }
    if (age === 18 && (csatAsk ? csatAsk.pc : college ? 1 : 2) === 2) ss.mem.set("csat_skip", age); // 수능을 안 보는 판은 수능 장면이 나오지 않게 한다(2026-11-19 10차)
    if (age === 19) {
      band = csatAsk ? csatAsk.band : bandOf(csatZ(st.skill, quintile, csatNoise));
      const pc = csatAsk ? csatAsk.pc : college ? 1 : 2;
      let shift = 0;
      let roll1: { pct: number; ok: boolean } | undefined;
      if (csatAsk && pc === 0) { roll1 = roll(csatAsk.pct); shift = roll1.ok ? -1 : 1; }
      sat = pc !== 2;
      const final = Math.max(0, Math.min(4, band + shift)) as Tier;
      if (pc === 0 && roll1) {
        extra.push({ text: roll1.ok ? "소신 지원이 통했습니다. 한 단계 위 학교의 합격 문자를 받았습니다." : CSAT_CHANCE.fail.line, tone: roll1.ok ? "good" : "bad", id: "csat_pick", tags: ["학교"], fx: roll1.ok ? undefined : sr(CSAT_CHANCE.fail.fx), roll: roll1 });
        if (interactive) yield { kind: "result", age, line: extra[extra.length - 1] };
      }
      band = final;
      extra.push({ text: csatLine(band, sat ? "sat" : "none", seed + age), tone: "plain", id: "csat", tags: ["학교"], fx: sr(shapeFx(csatEvent(band, pc).options[pc].fx)) });
    }

    // ── 일을 찾을 때의 갈림길과 은퇴 연장(기본 선택이면 아무 일도 없다) ──
    if (!trackAsked && age >= 20 && age < retireAge) {
      trackAsked = true;
      markAsk(age, true);
      // 답이 없으면(자동·비대화형) 진학률로 굴린 값이 기본 선택이다. 직접 고르면 그 선택을 따른다.
      const dflt = college ? 1 : TRACK_EVENT.def;
      let t = dflt;
      if (interactive) {
        const v = yield { kind: "event", age, event: withPct(TRACK_EVENT), ctx: { age, sex, status: "prep", marital, children, owner, sido } };
        if (typeof v === "number" && TRACK_EVENT.options[v]) t = v;
      }
      college = t === 1;
      if (t === 1) {
        const tier: Tier = sat ? band : 4; // 수능을 안 봤다면 전문대, 학점은행 같은 길
        const offered = offeredMajors(tier);
        const w = majorWeights(offered);
        let acc = 0;
        let mi = offered.length - 1;
        for (let i = 0; i < w.length; i++) { acc += w[i]; if (uMajor * w.reduce((a, b) => a + b, 0) < acc) { mi = i; break; } }
        if (interactive) {
          const v = yield { kind: "event", age, event: majorEvent(tier, offered, mi), ctx: { age, sex, status: "prep", marital, children, owner, sido } };
          if (typeof v === "number" && offered[v]) mi = v;
        }
        const major: Major = offered[mi];
        eduNow = { tier, major, degree: 0 };
        studyLeft = studyYears(tier, major);
        extra.push({ text: enterLine(tier, seed + age), tone: "plain", id: "edu_in", tags: ["학교"], fx: t !== dflt ? sr(shapeFx(TRACK_EVENT.options[1].fx)) : undefined });
        extra.push({ text: majorLine(major, seed + age), tone: "plain", id: "edu_major", tags: ["학교"] });
      }
      if (t !== dflt && t !== 1) {
        const later = serve && milLeft > 0 && t !== 1;
        extra.push({ text: later ? TRACK_LATER[t] ?? TRACK_EVENT.options[t].line : TRACK_EVENT.options[t].line, tone: "plain", id: "track", tags: ["일"], fx: sr(shapeFx(TRACK_EVENT.options[t].fx)) });
        if (later) pendingTrack = t; else { applyOut(TRACK_EVENT.options[t].out, age); if (t >= 2) startPrep(age); }
        if (interactive) yield { kind: "result", age, line: extra[extra.length - 1] };
        if (t === 2) { bigTries = 1; bigPct = pctOf(BIGCO_CHANCE); ss.mem.set("prep_big", age); } // 숨은 3배 가중치 대신 보이는 확률(P6)
        if (t === 3) bias = { industry: "공공 행정 국방 및 사회보장 행정" };
        if (t === 4) bias = { industry: "전문 과학 및 기술 서비스업" };
        if (t === 5) bias = { industry: "예술 스포츠 및 여가관련 서비스업" };
      }
    }
    // 2년제 남학생이 졸업 해에 입대하는 경우: 입대로 휴학한 셈 치고 전역한 해에 복학해 마지막 한 해를 다닌다. 졸업 결정은 그다음 해(군 복무, 졸업, 진로가 한 해에 몰리지 않게, 2026-12-17)
    if (eduNow && !stageEndAsked && studyLeft === 0 && prevStatus === "college" && milLeft > 0 && age < retireAge) studyLeft = 1;
    // ── 졸업: 취업, 대학원, 대기업 준비 ──
    if (eduNow && !stageEndAsked && studyLeft === 0 && prevStatus === "college" && age < retireAge) {
      const junior = eduNow.tier === 4; // 전문대: 대학원 없이 취업과 공채 준비만 고른다
      const plan = junior || eduStage === 2 ? false : eduStage === 0 ? uMaster < masterChance(eduNow.tier, eduNow.major) : uPhd < PHD_CHANCE;
      let g = plan ? 1 : 0;
      markAsk(age, true);
      if (interactive) {
        const v = yield { kind: "event", age, event: { ...gradEvent(eduStage as 0 | 1 | 2, eduNow.major, eduStage !== 1, junior), def: g }, ctx: { age, sex, status: "prep", marital, children, owner, sido } };
        if (typeof v === "number" && v >= 0 && v <= (junior ? 1 : eduStage === 0 ? 2 : 1)) g = (junior || eduStage === 2) && v === 1 ? 2 : v;
      }
      if (g === 1) {
        eduStage++;
        studyLeft = eduStage === 1 ? 2 : 4;
        eduNow = { ...eduNow, degree: eduStage as Degree };
        // 박사 뒤 구직(2026-11-16 15차): 학위를 받을 무렵 재직 중이거나 취업이 확정된 비율(edu.phd.status, A)만큼 곧바로 일하고, 나머지는 한 해 찾는다
        if (eduStage === 2) waitLeft = root.fork("phdwait").chance(PHD_READY) ? 0 : 1;
        stageEndAsked = false;
        extra.push({ text: gradLine(eduStage === 1 ? "master" : "phd", seed + age), tone: "plain", id: "edu_grad", tags: ["학교"] });
      } else {
        stageEndAsked = true;
        extra.push({ text: gradLine(g === 2 ? "bigco" : "work", seed + age), tone: "plain", id: "edu_grad", tags: ["학교"] });
        if (g === 2) { bigTries = 1; bigPct = pctOf(BIGCO_CHANCE); waitLeft += 1; startPrep(age); ss.mem.set("prep_big", age); }
      }
    }
    // ── 정년(2026-11-16 15차): 직장인은 60세에 정년. 계약직으로 더 일하거나 은퇴한다. 가게 주인은 정년이 없다 ──
    const lastRow = rows[rows.length - 1] as YearRow | undefined;
    if (age === TEINEN_AGE && lastRow?.status !== "selfemp" && shopLeft === 0) {
      if (job && retireAge >= age && (lastRow?.status === "job" || lastRow?.status === "leave")) {
        let tp = retireAge > age ? 0 : 1; // 기본: 통계로 뽑은 은퇴 나이가 60세보다 늦으면 계약직으로 더 일한다
        markAsk(age, true);
        if (interactive) {
          const li = lastRow?.income ?? 0;
          const v = yield { kind: "event", age, event: teinenEvent(netMonthly(li), netMonthly(Math.round(li * OLD_WAGE)), pensionOf(paidYears), paidYears, tp), ctx: { age, sex, status: "job", marital, children, owner, sido } };
          if (v === 0 || v === 1) tp = v;
        }
        const o = TEINEN_EVENT.options[tp];
        retireAsks = 2; // 정년 카드를 본 해에는 은퇴 카드가 따로 나오지 않는다
        if (tp === 0) {
          // 정년퇴직하고 같은 회사에 계약직으로 다시 고용된다(퇴직금은 정년 때 받는다)
          severancePay(age, extra);
          extra.push({ text: `${o.line} ${job.name}에서 정년퇴직하고 같은 회사에 계약직으로 다시 고용됐습니다. 월급은 정년 전의 ${Math.round(OLD_WAGE * 10)}할쯤입니다.`, tone: o.tone, id: "teinen_rehire", tags: ["일"], fx: sr(shapeFx(o.fx)), note: { text: `60세 이상 월임금총액은 55~59세의 약 ${Math.round(OLD_WAGE * 100) / 100}배입니다(2025)`, id: "work.wage.total.55_59_60plus" } });
          tenure = 0;
          contract = true;
          wage *= OLD_WAGE;
          retireAge = retireAge > age ? Math.max(age + 2, Math.min(retireAge, P.rehireMaxAge)) : PENSION_AGE; // 계약은 적어도 두 해(D)
          retireAsks = 1; // 계약이 끝나는 해에 은퇴 카드를 한 번 묻는다
        } else {
          retireAge = age;
          extra.push({ text: o.line, tone: o.tone, id: "teinen_retire", tags: ["일"], fx: sr(shapeFx(o.fx)) });
        }
        if (interactive) yield { kind: "result", age, line: extra[extra.length - 1] };
      } else retireAge = Math.min(retireAge, P.rehireMaxAge); // 일하지 않던 사람도 늦어도 이 나이에 일을 찾는 것을 그만둔다
    }
    // 은퇴 카드는 지난해 실제로 일하던 사람에게만(구직 중, 은퇴한 사람에게는 묻지 않는다). "3년 더"를 고르면 그 뒤 한 번만 더 묻는다
    const workingNow = lastRow?.status === "job" || lastRow?.status === "selfemp";
    if (age === retireAge && retireAsks < 2 && workingNow && seekLeft === 0 && !forceShop && studyLeft === 0 && milLeft === 0 && waitLeft === 0) {
      retireAsks++;
      markAsk(age, true);
      const v = interactive ? yield { kind: "event", age, event: retireEvent(netMonthly(lastRow?.income ?? 0), pensionOf(paidYears), paidYears), ctx: { age, sex, status: "job", marital, children, owner, sido } } : undefined;
      // 은퇴를 고르면(자동 인생의 기본도 은퇴) 카드에 보인 효과도 적용한다(전에는 빠져 있었다)
      if (v !== 1) { retireAsks = 2; extra.push({ text: RETIRE_EVENT.options[0].line, tone: "plain", id: "retire", tags: ["일"], fx: sr(shapeFx(RETIRE_EVENT.options[0].fx)) }); }
      if (v === 1) { retireAge += 3; extra.push({ text: RETIRE_EVENT.options[1].line, tone: "plain", id: "retire", tags: ["일"], fx: sr(shapeFx(RETIRE_EVENT.options[1].fx)) }); }
    }

    // ── 대기업 공채 결과(P6): 준비가 끝나 일자리를 구할 해에 굴린다 ──
    if (bigTries > 0 && !job && age >= 20 && age < retireAge && milLeft === 0 && studyLeft === 0 && waitLeft === 0) {
      const r = roll(bigPct);
      if (r.ok) { bigPass = true; bigTries = 0; ss.mem.delete("prep_big"); extra.push({ text: "대기업 공채에 합격했습니다.", tone: "good", id: "bigco_pass", tags: ["일"], roll: r }); }
      else {
        extra.push({ text: BIGCO_CHANCE.fail.line, tone: "bad", id: "bigco_fail", tags: ["일"], fx: sr(BIGCO_CHANCE.fail.fx), roll: r });
        // 불합격 뒤 입사는 선택의 결과로만 일어난다(2026-11-10). 해마다 한 번 묻고, 한 해 더를 고르면 재도전마다 합격 확률이 오른다(보정은 가정값 D)
        markAsk(age, true);
        const ask = withPct(BIGCO_RETRY);
        ask.options[0].pct = Math.min(90, ask.options[0].pct! + P.bigRetryBoost * Math.min(bigTries, P.bigRetryBoostMax));
        let pick = BIGCO_RETRY.def;
        if (interactive) {
          const v = yield { kind: "event", age, event: ask, ctx: { age, sex, status: "prep", marital, children, owner, sido } };
          if (typeof v === "number" && BIGCO_RETRY.options[v]) pick = v;
        }
        const o = BIGCO_RETRY.options[pick];
        extra.push({ text: o.line, tone: o.tone, id: BIGCO_RETRY.id, tags: ["일"], fx: sr(shapeFx(o.fx)) });
        if (pick === 0) { bigTries++; bigPct = ask.options[0].pct!; waitLeft = 1; }
        else { bigTries = 0; ss.mem.delete("prep_big"); lowerHire = pick === 1; }
      }
    }

    // ── 쉬는 해(2026-12-13): 직장인이 한동안 일을 놓는다(쉬었음). 다니던 해에 일이 없는 해로 넘어간다 ──
    if (breakLeft === 0 && !arcs.some((x) => x.id === "first_pay") && leave === 0 && job && rows[rows.length - 1]?.status === "job" && tenure >= 1 && age >= 25 && age < P.restMaxAge && age < retireAge && !contract && !bridge && milLeft === 0 && studyLeft === 0 && waitLeft === 0 && seekLeft === 0 && shopLeft === 0) {
      const rb = root.fork("rest" + age);
      if (rb.chance(sex === "female" ? P.restHazardF : P.restHazardM)) { breakKind = "rest"; breakLeft = rb.int(P.restYears[0], P.restYears[1]); extra.push({ text: REST_IN[(seed + age) % REST_IN.length], tone: "plain", id: "rest_in", tags: ["일"] }); }
    }
    // ── 일·학업 ──
    let status: Status;
    if (age < 7) status = "baby";
    else if (age < 20) status = "school";
    else if (milLeft > 0 && age >= milAge) { status = "military"; milLeft--; }
    else if (milLeft > 0 && studyLeft === 0) status = "prep"; // 입대를 기다리는 해
    else if (studyLeft > 0) { status = "college"; studyLeft--; }
    else if (age >= retireAge) {
      status = "retired";
      // 은퇴 뒤 일자리를 스스로 그만둔 이듬해는 구직이다. 그 뒤 해는 아래 은퇴 뒤 구직 확률을 따른다
      if (bridge && seekLeft > 0 && age < P.rehireMaxAge) { status = "seeking"; seekLeft = 0; job = bridge.main; bridge = null; tenure = 0; }
      else if (bridge && bridge.left > 0) { status = "job"; bridge.left--; }
      else if (bridge) {
        // 은퇴 뒤 일자리가 끝나는 해: 그 직업의 떠나는 날 한 줄. 결과 화면의 직장 기록은 주된 일자리로 되돌린다
        const ol = OCC_LINES[job?.occ ?? ""];
        if (ol) extra.push({ text: ol.leave, tone: "plain", id: "bridge_end", tags: ["일"] });
        job = bridge.main; bridge = null; tenure = 0;
      } else {
        const ol = rows[rows.length - 1]?.status === "job" ? OCC_LINES[job?.occ ?? ""] : undefined;
        severancePay(age, extra);
        if (ol) extra.push({ text: ol.leave, tone: "plain", id: "occ_leave", tags: ["일"] });
        // 은퇴 뒤 일자리(고령층 부가조사, A): 일하고 싶은 사람만, 70세 전까지. 주된 일과 관련 있는 일(71.1%)이면 같은 직업, 아니면 65~79세 취업자 직업 분포에서 고른다
        if (wantWork && !quitForGood && age >= 55 && age < P.rehireMaxAge && root.fork("bridge" + age).chance(P.bridgeStart)) {
          const rb = root.fork("bridgejob" + age);
          const main = (job ?? lastJob) as Job | null;
          const mo = occOf(main?.occ);
          const related = !!mo && !mo.noBridge && !rb.chance(num("work.senior.job_unrelated") / 100);
          const oc = related ? mo! : pickSeniorOcc(rb, sido, sex, mo?.id);
          const ind: (typeof INDUSTRY)[number] = (related && main && INDUSTRY.find((d) => d.label === main.industry)) || INDUSTRY.find((d) => groupOf(d.label) === oc.g[0])!;
          const size = rb.pickWeighted(SIZE, SIZE.map((d) => d.value));
          let name = companyName(seed + 53 * age, ind.label, size.label);
          for (let k = 1; name === main?.name && k < 12; k++) name = companyName(seed + 53 * age + 977 * k, ind.label, size.label);
          job = { name, industry: ind.label, size: size.label, type: "임시·일용", occ: oc.id, pct: { industry: ind.value, size: size.value, type: TEMP.get(size.label) ?? 14.6 } };
          // 월급: 관련 있는 일은 지난 월급 x 60세 이상 임금 비율(A), 새 일은 그 직업 대분류 월임금총액(A) x 임시·일용 배수(D). 최저임금 밑으로는 내려가지 않는다
          bridgeIncome = Math.max(Math.ceil(MIN_WAGE_MONTHLY), Math.round(related && prevJobIncome > 0 ? prevJobIncome * OLD_WAGE : majorWageMan(oc) * P.tempWageMult));
          bridge = { main, left: Math.min(rb.int(P.bridgeYears[0], P.bridgeYears[1]), P.rehireMaxAge - age) - 1 };
          contract = true; tenure = 0; status = "job"; bridgeAt = age;
          seekLeft = 0; // 은퇴 전에 남은 구직 햇수가 새 일자리를 바로 끝내지 않게
          const L = BRIDGE_LINES[related ? "related" : "new"];
          extra.push({ text: L[(seed + age) % L.length].replace("{회사}", name).replace("{직업}", oc.name), tone: "plain", id: "bridge_start", tags: ["일"] });
          if (interactive) yield { kind: "notice", age, job, income: bridgeIncome };
        }
        // 이미 은퇴했고 일하고 싶은데 올해 일을 못 얻은 사람 일부는 일자리를 찾는 해로 센다(60세 이상 실업률 2.8%, A에 맞춘 D 확률)
        else if (wantWork && !quitForGood && age >= 55 && age < P.rehireMaxAge && (rows[rows.length - 1]?.status === "retired" || rows[rows.length - 1]?.status === "seeking") && root.fork("bseek" + age).chance(P.bridgeSeek)) { status = "seeking"; extra.push({ text: BRIDGE_LINES.seek[(seed + age) % BRIDGE_LINES.seek.length], tone: "plain", id: "bridge_seek", tags: ["일"] }); }
      }
    }
    else if (waitLeft > 0) { status = rw.chance(P.waitSeekingShare) ? "seeking" : "prep"; waitLeft--; }
    else if (leave > 0 && shopLeft === 0) { status = "leave"; leave--; }
    else if (breakLeft > 0 && shopLeft === 0) {
      status = breakKind; breakLeft--;
      if (job) {
        severancePay(age, extra);
        lastJob = job; job = null; tenure = 0; // 월급과 직급은 쉬기 전 그대로 이어진다(경력 단절 감액 통계가 없어 깎지 않는다, D)
      }
    }
    else if (seekLeft > 0) { status = "seeking"; seekLeft--; shopLeft = 0; shop = null; grow = null; }
    else if (shopLeft > 0) { status = "selfemp"; shopLeft--; if (shopLeft === 0) endShop(age); }
    else if (age >= 30 && !(job && groupOf(job.industry) === "public") && layoffAt(age) && !(contract && age === TEINEN_AGE)) { // 공기업과 공공기관은 구조조정이 없다. 나가는 건 정년이나 본인 선택(2026-11-19 사용자 결정)
      // 정년에 계약직으로 다시 고용된 해에는 일자리를 잃지 않는다
      status = "seeking";
      // 일자리를 잃은 것으로 본다: 다니던 회사 기록은 남기고 다음 해에 복귀 줄과 함께 돌아온다
      if (job) {
        lastJob = job;
        const k = (seed + age) % JOB_LOSS.length;
        extra.push({ text: JOB_LOSS[k]!.replace("{회사가}", `${job.name ?? "회사"}${iga(job.name ?? "회사")}`).replace("{회사}", job.name ?? "회사"), tone: "bad", id: "job_loss", tags: ["일"], fx: sr({ mind: -4 }, 1) });
        severancePay(age, extra);
        job = null; lossRehire = true; rehire = true; tenure = 0;
        careerYears = Math.max(0, careerYears - 4);
        // 실직 카드 J3~J6: 나이와 씨앗값으로 한 장을 골라 묻는다. 0번(기본)은 예전 인생과 같다
        const lc0 = lossCardFor(age, seed, lastJob.name ?? "회사");
        const lc = lastSeverance > 0 ? { ...lc0, event: { ...lc0.event, body: `${lc0.event.body} 퇴직금 ${formatMan(lastSeverance)}은 이미 통장에 들어왔습니다.` } } : lc0;
        markAsk(age, true);
        let lp = 0;
        if (interactive) {
          const v = yield { kind: "event", age, event: lc.event, ctx: { age, sex, status: "seeking", marital, children, owner, sido } };
          if (typeof v === "number" && lc.event.options[v]) lp = v;
        }
        const lo = lc.event.options[lp];
        const pk = lc.picks[lp] ?? {};
        if (lp !== lc.event.def) applyOut(lo.out, age);
        if (pk.back !== undefined) lossBack = pk.back;
        const prevMonthly = rows.length > 0 ? rows[rows.length - 1].income : 0;
        const lossCash = pk.months ? Math.round(prevMonthly * pk.months) : undefined;
        if (lossCash) bank += lossCash;
        extra.push({ text: optLine(lo, lossN), tone: lo.tone, id: lc.event.id, tags: ["일"], fx: sr(shapeFx(lo.fx)), cash: lossCash });
        lossN++;
      }
    }
    else {
      let enter = forceShop || rw.chance(P.shopEntry);
      if (enter && noStartup && !forceShop) enter = false;
      if (enter && !forceShop && (prevStatus === "military" || prevStatus === "college" || lastAsk === age)) enter = false; // 전역, 졸업한 해와 다른 결정 창이 있는 해에는 가게를 열지 않는다(한 해에 큰일, 결정 창은 하나, 2026-12-17)
      if (enter && contract && !forceShop) enter = false; // 정년 뒤 계약직은 계약 기간을 채운다(퇴직금이 두 해 잇달아 나오는 모순도 막는다)
      if (enter && retireAge - age < P.shopMinRows) enter = false; // 은퇴 한 해 전에는 가게를 열지 않는다(열자마자 닫는 모순)
      let plan = !enter ? null : familyShop ? planShop(age, P.startupSmallScale, (["chicken", "cafe", "bunsik"] as const)[seed % 3]) : planShop(age);
      if (enter && !startupAsked && !forceShop) {
        startupAsked = true;
        markAsk(age, true);
        if (interactive) {
          // 필요한 돈, 통장, 모자란 돈을 카드에 보인다(2026-11-10). 모자란 돈은 대출로 잡는다
          const small = planShop(age, P.startupSmallScale);
          const big = costSplit(plan!.res);
          const sm = costSplit(small.res);
          const have = Math.max(Math.round(bank), 0);
          const trig = STARTUP_TRIGGER[(seed + age) % STARTUP_TRIGGER.length](job?.industry ?? "일터");
          const body = `${trig} ${STARTUP_EVENT.body} 창업에 필요한 돈은 ${formatMan(big.cost)}, 지금 통장에는 ${formatMan(have)}이 있어 ${big.borrow > 0 ? `${formatMan(big.borrow)}이 모자랍니다. 모자란 돈은 대출로 채웁니다.` : "모자라지 않습니다."} 규모를 줄이면 ${formatMan(sm.cost)}이 듭니다${sm.borrow > 0 ? `(대출 ${formatMan(sm.borrow)})` : ""}.`;
          const opts = STARTUP_EVENT.options.map((o, i) => (i === 0 ? { ...o, label: big.borrow > 0 ? "대출로 연다" : "내 돈으로 연다", cash: -big.own } : i === 1 ? { ...o, cash: -sm.own } : o));
          const v = yield { kind: "event", age, event: { ...STARTUP_EVENT, body, options: opts }, ctx: { age, sex, status: "job", marital, children, owner, sido } };
          if (v === 2) { enter = false; noStartup = true; }
          else {
            if (v === 1) plan = small;
            // 업종은 세 곳 가운데 고른다(2026-11-23 12차 D1). 자동 시뮬레이션은 이 카드를 건너뛰어 인생이 그대로다
            // 분식집과 학원도 통계를 갖춘 정식 업종이다(2026-11-24 13차). 처음 뽑힌 업종을 앞에 두고 나머지 다섯에서 둘을 돌려 고른다
            const pool: Path[] = [...PATHS, "bunsik", "academy"];
            const rest = pool.filter((k) => k !== plan!.path);
            const kinds = [plan!.path, rest[(seed + age) % rest.length], rest[(seed + age + 2) % rest.length]];
            const kv = yield { kind: "event", age, event: { ...SHOP_KIND_EVENT, options: SHOP_KIND_EVENT.options.map((o, i) => { const nm = PATH_NAME[kinds[i]]; return { ...o, label: nm, line: `${nm}으로 정했습니다.` }; }) }, ctx: { age, sex, status: "job", marital, children, owner, sido } };
            const ki = typeof kv === "number" ? kv : 0;
            const pk = kinds[ki];
            if (pk !== plan!.path) plan = planShop(age, v === 1 ? P.startupSmallScale : 1, pk);
          }
        }
      }
      forceShop = false;
      if (enter) {
        // 가게를 열면 다니던 직장은 그만둔다(2026-11-13 사용자 플레이: 가게를 하는데 회사 N년차로 보이던 모순). 접고 다시 취업하면 새 회사, 근속 0에서 시작한다
        if (job) {
          lastJob = job;
          extra.push({ text: `${job.name}${eulreul(job.name ?? "")} 그만두고 가게를 열기로 했습니다.`, tone: "plain", id: "quit_for_shop", tags: ["일"] });
          severancePay(age, extra);
          job = null;
          careerYears = Math.max(0, careerYears - 4); // 직급은 총 경력으로 매긴다(2026-11-16 15차). 가게를 접고 돌아오면 일자리를 잃었을 때처럼 한 단계쯤 아래에서 시작한다
          tenure = 0;
          rehire = true;
        }
        openShop(age, plan!);
        status = "selfemp";
        shopLeft--;
        if (shopLeft === 0) endShop(age);
      } else {
        status = "job";
        // 스스로 일터를 옮긴다(2026-12-09): 일한 지 한 해가 넘은 직장인, 60세 전, 계약직 아님. 새 일터는 아래 첫 일자리 자리에서 뽑는다
        if (job && !contract && age < TEINEN_AGE && tenure >= 1 && root.fork("move" + age).chance(moveChance(age, job))) {
          severancePay(age, extra);
          lastJob = job; movedFrom = job; movedYears = tenure; job = null;
        }
      }
    }

    if (prevStatus === "military" && status !== "military") markAsk(age, false); // 전역한 해에는 전역 이야기만 둔다(결정 창 없음)
    if (pendingTrack >= 0 && milLeft === 0 && status !== "military" && prevStatus === "military") {
      applyOut(TRACK_EVENT.options[pendingTrack].out, age);
      startPrep(age);
      extra.push({ text: `전역하고 ${TRACK_EVENT.options[pendingTrack].line}`, tone: "plain", id: "track_start", tags: ["일"] });
      pendingTrack = -1;
    }
    if (prevStatus === "military" && status !== "military" && milSaved > 0) {
      // 전역하는 날 장병내일준비적금 만기: 복무 중 모은 돈(월 납입 한도까지)에 정부가 같은 금액을 더하고 이자가 붙는다
      const principal = Math.min(milSaved, num("military.savings.monthly_cap") * MIL_MONTHS);
      const ex = dist("military.savings.example_total");
      const interest = Math.round(principal * (ex.find((d) => d.label === "이자")!.value / ex.find((d) => d.label === "원금")!.value));
      const total = Math.round(principal) + interest;
      bank += total;
      extra.push({ text: `전역하는 날 장병내일준비적금이 만기가 되어, 정부 지원금까지 합친 ${formatMan(total)}이 통장에 들어왔습니다.`, tone: "good", id: "mil_savings", tags: ["돈"], cash: total, note: { text: `정부는 낸 돈만큼 같은 금액을 더해 줍니다(월 ${num("military.tomorrow_support.monthly")}만 원까지)`, id: "military.tomorrow_support.monthly" } });
      milSaved = 0;
    }
    if (status === "prep" && milLeft > 0) extra.push({ text: PRE_MIL[(seed + age) % PRE_MIL.length], tone: "plain", id: "pre_mil", tags: ["일"] });

    // ── 첫 일자리(소득이 규모를 쓰므로 소득보다 먼저 정한다) ──
    let newJob = false;
    if (status === "job" && !job) {
      newJob = true;
      const ind0 = rj.pickWeighted(INDUSTRY, INDUSTRY.map((d) => d.value * majorIndustryMult(eduNow, d.label)));
      const mf = movedFrom as Job | null;
      const keep = !!mf && root.fork("keep" + age).chance(P.jobMoveKeep); // 옮겨도 같은 업종, 같은 직업에 남는다(D)
      const ind = (keep && INDUSTRY.find((d) => d.label === mf!.industry)) || (bias.industry && INDUSTRY.find((d) => d.label === bias.industry)) || ind0;
      const size0 = rj.pickWeighted(SIZE, SIZE.map((d) => d.value * (bias.size === d.label ? 3 : 1) * (d.label === "5인 미만" && eduNow && eduNow.degree >= 1 ? 0.3 : 1) * (d.label === "300인 이상" ? eduBig(eduNow) * (lowerHire ? 0 : 1) : 1)));
      const size = bigPass ? SIZE.find((d) => d.label === "300인 이상") ?? size0 : size0; // 대기업 합격이면 300인 이상(난수 소비는 그대로)
      const temp = rj.chance((TEMP.get(size.label) ?? 14.6) / 100) && !bigPass; // 대기업 공채 합격은 정규직(난수 소비는 그대로)
      const tp = mf ? mf.type === "임시·일용" : temp; // 스스로 옮길 때는 고용 형태를 그대로 둔다
      const occ = keep && mf!.occ ? mf!.occ : pickOcc(root.fork("occ" + age), groupOf(ind.label), eduNow, sido, sex).id;
      job = { name: companyName(seed, ind.label, size.label), industry: ind.label, size: size.label, type: tp ? "임시·일용" : "상용", occ, pct: { industry: ind.value, size: size.value, type: tp ? TEMP.get(size.label) ?? 14.6 : 100 - (TEMP.get(size.label) ?? 14.6) } };
      // 스스로 옮기며 월급이 크게 깎이는 직업으로는 잘 가지 않는다: 새 직업 월급 배수가 옛 직업의 jobMoveMinPay배 밑이면 옛 업종, 옛 직업 그대로 일터만 옮긴다(D)
      if (mf && !keep && occPayOf(job) < P.jobMoveMinPay * occPayOf(mf)) { const ki = INDUSTRY.find((d) => d.label === mf.industry); if (ki) job = { ...job, name: companyName(seed, ki.label, size.label), industry: ki.label, occ: mf.occ, pct: { ...job.pct, industry: ki.value } }; }
      lowerHire = false;
      // 이름이 seed, 업종, 규모로만 정해져 같은 업종에서 새로 구하면 직전 회사와 똑같은 이름이 나왔다. 직전 회사와 겹치면 이름만 다시 짓는다
      const prevName = (lastJob as Job | null)?.name;
      for (let k = 1; prevName && job.name === prevName && k < 12; k++) job = { ...job, name: companyName(seed + 977 * k, job.industry, size.label) };
      if (lossRehire && lastJob && root.fork("back" + age).chance(lossBack ?? P.rehireBackShare)) job = lastJob;
      if (lossRehire) lossBack = null;
      tenure = 0;
      if (!rehire && !mf) wageSize = sizeWageMult(job.size); // 가게를 접고 다시 취업한 경우에는 첫 직장 규모 배수를 그대로 둔다(이직 규모 배수 = 첫 직장 배수 유지 결정)
      // 가게를 접고 다시 취업한 경우: 근속은 0에서, 월급은 직전 직장의 일부에서 다시 시작한다(경력 단절 감액, D)
      if (rehire) {
        rehire = false;
        if (wage > 0 && age < TEINEN_AGE) { wage = Math.max(wage0, wage * (lossRehire ? P.lossRehireWageMult : P.rehireWageMult)); wageAge = age - 1; }
      }
      // 60세 넘어 새로 얻은 일자리는 계약직: 월급은 이전 월급의 OLD_WAGE배이고 더 오르지 않으며, 직급은 "계약직"이다(2026-11-16 15차)
      if (age >= TEINEN_AGE) {
        if (!contract && wage > 0) { wage *= OLD_WAGE; wageAge = age - 1; }
        contract = true;
        retireAge = Math.min(retireAge, Math.max(age + 1, P.rehireMaxAge));
      }
    }
    // ── 회사로 크는 가게: 첫 직원 → 책상이 모자람(2년 뒤) → 법인 전환(4년 뒤). 단계마다 사장 소득이 오른다(P.shopGrowIncome, 게임 가정) ──
    let growMult = 1;
    const g = grow as { start: number; name: string; openAge: number } | null; // 클로저(openShop)가 바꾸는 값이라 좁히기를 푼다
    if (status === "selfemp" && g && age >= g.start) {
      const k = age - g.start;
      const stage = k >= 4 ? 2 : k >= 2 ? 1 : 0;
      growMult = P.shopGrowIncome[stage];
      // 육아휴직 같은 해에 걸려 단계를 건너뛰지 않게, 가게로 돌아온 첫해에 그 단계 기억을 남긴다
      if (!ss.mem.has("grow_hire")) ss.mem.set("grow_hire", age);
      if (stage >= 1 && !ss.mem.has("grow_desk")) ss.mem.set("grow_desk", age);
      if (stage >= 2 && !grown) {
        ss.mem.set("grow_corp", age);
        grown = { name: g.name, openAge: g.openAge, corpAge: age };
        if (shop) (shop as ShopRecord).grownAt = age;
        else { const last = shops[shops.length - 1]; if (last && last.name === g.name) last.grownAt = age; }
      }
    }
    // ── 소득 ──
    const epsW = rw.normal(0, 1);
    zNow = P.incomeRho * zNow + Math.sqrt(1 - P.incomeRho ** 2) * epsW + (1 - P.incomeRho) * zPerson;
    let income = 0;
    let raiseRate: number | null = null; // 올해 평범한 정기 인상률(연봉 통지서 줄용)
    if (status === "job" || status === "selfemp") {
      if (firstWorkAge < 0) { firstWorkAge = age; if (status === "job") pushArc(age + 1, "first_pay"); } // 첫 월급 선택은 첫 직장 다음 해에 한 번
      const med = MEDIAN_WAGE(Math.min(age, P.entryWageAge + 2 * (age - firstWorkAge))); // 신입은 늦게 들어가도 신입 월급에서 시작한다
      // 20~24세처럼 평균이 중위값보다 낮은 구간은 퍼짐을 최소값(평균/중위 1.05)으로 둔다 — 안 그러면 제곱근이 NaN이 된다
      const sigma = Math.sqrt(2 * Math.log(Math.max(1.05, AVG_WAGE(age) / med)));
      // 2026-11-05 사용자 플레이: 첫 일자리부터 사람 간 차이를 다 주면 신입 월 300만 원 이상이 32%(통계 8.9%, start.youth.first_job_wage_dist).
      // 처음엔 차이를 좁게 두고 일한 햇수만큼 벌어지게 한다(보정값, D)
      const spread = Math.min(1, P.wageSpreadStart + P.wageSpreadPerYear * (age - firstWorkAge));
      if (status === "job") {
        // 월급 = 5인 이상 월임금총액 곡선(나이별) x 사람마다 정해진 위치(exp(0.25 z)) → 해마다 곡선 기울기나 정기 인상(최소 1.5%) 중 큰 쪽으로 오른다
        careerYears++;
        tenure++;
        const eaAt = (a: number) => Math.min(a, P.entryWageAge + 2 * (a - firstWorkAge)); // 신입은 늦게 들어가도 신입 월급에서 시작해 해마다 두 살씩 따라잡는다
        if (wage === 0) {
          floorLift = 1;
          wage0 = WAGE_FORMAL(eaAt(age)) * Math.exp(P.wageSigma * zPerson - 0.5 * P.wageSigma ** 2);
          // 대기업 공채 합격자의 첫 월급은 경총 300인 이상 대졸 초임(연 5,001만 원, C)에 맞춘다(2026-11-15 사용자: 대기업 초봉이 153만 원일 리 없다). 사람마다 차이는 좁게(P.bigEntrySigma, D)
          // 첫 월급 바닥(2026-11-15 C): 대기업 공채 합격은 경총 300인 이상 대졸 초임(C), 공공 업종 정규직은 공공기관 신입 초임(C) x 학력 비율.
          // 나머지 규모는 바닥을 두지 않는다: 경총 규모별 초임은 신입을 공채로 뽑는 회사 기준이라, 모두에게 깔면 30~34세 월급이 통계보다 15% 높아졌다(규모별 25~29세 임금 통계에 이미 맞춰 둠)
          const entry = !job || job.type !== "상용" ? 0 : bigPass && job.size === "300인 이상" ? BIG_ENTRY : job.industry.includes("공공") && job.size !== "5인 미만" ? PUBLIC_ENTRY * eduEntryScale(eduNow) : 0;
          if (entry > 0) wage0 = Math.max(wage0, (entry / 12) * Math.exp(P.bigEntrySigma * zPerson) / (wageRegion * wageSize * modMult("income", age) * eduIncome(eduNow) * P.wageCalib));
          if (job?.size === "5인 미만") wage0 = Math.min(wage0, WAGE_FORMAL(eaAt(age)) * 1.3); // 5인 미만 일터는 학력 프리미엄이 있어도 첫 월급이 평균의 1.3배를 넘지 않는다(9차 N3: 동네 학원 첫 월급 962만 원, 상한은 D 가정)
          wage = wage0;
        } else if (contract) {
          // 계약직(60세 이후): 정한 월급 그대로, 정기 인상과 연봉 사건이 없다
        } else {
          const wPrev = wage;
          const uSal = rsal.next(); // 연봉 사건용 난수(다른 난수와 섞이지 않는 따로 갈라낸 줄기)
          for (let a = wageAge + 1; a <= age; a++) {
            const noise = a === age ? Math.exp(P.wageRaiseNoise * epsW) : 1;
            const rr = a < P.wageFlatAge ? Math.max(1, Math.max(WAGE_FORMAL(eaAt(a)) / WAGE_FORMAL(eaAt(a - 1)), 1 + P.wageRaiseMin) * noise) : a < P.wageLateAge ? 1 : P.wageLateCut;
            wage = Math.max(wage0, wage * rr);
          }
          // 연봉 사건: 직급이 바뀌는 해엔 승진(추가 인상), 그 밖엔 동결이나 삭감이 가끔 있다. 임시·일용직과 임금 정체 나이 이후는 제외
          if (job?.type !== "임시·일용" && age === wageAge + 1 && age < P.wageFlatAge) {
            const promoYear = rankOf(careerYears) !== rankOf(careerYears - 1);
            // 임원(상무 이상): 22년차에 대기업 재직자 가운데 아주 일부(게임 가정, D). 월급이 크게 오른다(임원 평균 보수는 직원의 약 4배, work.exec.pay)
            if (careerYears >= 22 && !execTried && job?.size === "300인 이상") {
              execTried = true; // 임원 심사는 한 판에 한 번만 본다
              if (root.fork("exec" + age).chance(P.execChance)) {
                isExec = true; wage *= P.execRaise;
                extra.push({ text: "임원 인사 명단에 이름이 올랐습니다. 사원증 색이 바뀌고, 월급과 함께 책임도 한 단계 달라졌습니다.", tone: "good", id: "sal_exec", tags: ["돈", "일"] });
              }
            }
            let kind: SalaryKind = "raise";
            if (promoYear && uSal < P.promoChance) { kind = "promo"; wage *= 1 + P.promoRaise; floorLift *= 1 + P.promoRaise; }
            else if (!promoYear && uSal > 1 - P.wageCutP) { kind = "cut"; wage = Math.max(wage0, wPrev * (1 - P.wageCutRate)); }
            else if (!promoYear && uSal < P.wageFreezeP) { kind = "freeze"; wage = Math.max(wage0, wPrev); }
            if (kind !== "raise") {
              const list = SALARY_LINES[kind];
              extra.push({ text: list[(seed + age) % list.length].replace("{직급}", rankOf(careerYears)), tone: kind === "promo" ? "good" : kind === "cut" ? "bad" : "plain", id: "sal_" + kind, tags: ["돈"] });
            } else raiseRate = wage / wPrev - 1; // 평범한 인상은 월급을 정한 뒤 연봉 통지서 한 줄로 남긴다(아래)
          }
        }
        wageAge = age;
        const tempJob = job?.type === "임시·일용";
        income = Math.round(wage * wageRegion * wageSize * modMult("income", age) * eduIncome(eduNow) * (tempJob ? P.tempWageMult : 1) * occPayOf(job) * P.wageCalib);
        income = Math.max(income, Math.ceil(MIN_WAGE_MONTHLY * floorLift)); // 누구도 최저임금 환산 월급 밑으로 내려가지 않는다. 임시·일용 0.7배 바닥은 없앴다(6차 C2), 승진하면 바닥 위로 오른다(C3)
        // 해마다 연봉 통지서(2026-11-15 사용자 결정, 추천대로). 최저임금에 묶여 월급이 그대로인 해는 인상률 대신 그 사실을 말한다
        if (raiseRate !== null) {
          if (income <= Math.ceil(MIN_WAGE_MONTHLY * floorLift) && prevJobIncome === income) { if (age - minLineAt >= 3) { minLineAt = age; extra.push({ text: `${MIN_WAGE_LINES[(seed + age) % MIN_WAGE_LINES.length]} 월급은 최저임금(월 약 ${formatMan(income)})에 맞춰져 있습니다.`, tone: "plain", id: "sal_minwage", tags: ["돈"], note: { text: `최저임금 시급 ${num("events.wage.minimum").toLocaleString()}원, 월 209시간 기준`, id: "events.wage.minimum" } }); } }
          else {
            const pct = Math.round(raiseRate * 1000) / 10;
            const low = pct < CPI_LATEST;
            if (pct <= 0) extra.push({ text: SALARY_LINES.freeze[(seed + age) % SALARY_LINES.freeze.length], tone: "plain", id: "sal_freeze", tags: ["돈"] }); // 인상률 0%는 동결로 말한다
            else extra.push({ text: `${RAISE_HEAD[(seed + age) % RAISE_HEAD.length]} 올해 인상률은 ${pct}%입니다.${low ? ` 최근 물가 오름세(연 ${CPI_LATEST}%)보다 낮습니다.` : ""}`, tone: "plain", id: "sal_raise", tags: ["돈"], ...(low ? { note: { text: `소비자물가 상승률 ${CPI_LATEST}%(2025년)`, id: "money.inflation.annual" } } : {}) });
          }
        }
        if (bridge) income = bridgeIncome; // 은퇴 뒤 일자리는 정한 월급 그대로
        prevJobIncome = income;
      } else {
        income = Math.round(med * wageRegion * Math.exp(sigma * zNow * spread) * modMult("income", age) * eduIncome(eduNow) * growMult);
      }
    }

    // 올해의 다른 큰일(전역, 졸업, 첫 취업, 창업, 은퇴). 결혼과 출산은 이 해를 비켜 간다(한 해에 큰일은 하나, 2026-12-17)
    const bigNow = (prevStatus === "military" && status !== "military") || (prevStatus === "college" && status !== "college") || ((status === "job" || status === "selfemp") && firstWorkAge === age) || (status === "selfemp" && prevStatus !== "selfemp") || (status === "retired" && prevStatus !== "retired");
    // ── 결혼·이혼·사별·재혼 ──
    if (marital === "married") {
      spouseAge++;
      const spouseSex: Sex = sex === "male" ? "female" : "male";
      if (rm.chance(Math.min(1, QX[spouseSex][Math.min(spouseAge, 100)]))) {
        marital = "widowed";
        endSpouse(age, "사별");
        ss.mem.set("w_loss", age);
        events.push("사별");
      } else {
        const yrs = age - marriedAt;
        if (rm.chance(P.divorceHaz[Math.min(4, Math.floor(yrs / 5))] * sepMultOf(st.bond, st.mind)) && lastStartup !== age) { // 관계와 행복 효과(D4): 중심값에서 평균 1배 // 가게를 연 해에는 이혼이 겹치지 않는다(다음 해 위험으로 넘어간다)
          marital = "divorced";
          divorces.push({ age, years: yrs });
          endSpouse(age, "이혼");
          delete cast.배우자;
          events.push("이혼");
        }
      }
    } else {
      if (loverP && chosen && age >= loverP.since + 2 && age < marryAge && root.fork("lovebreak" + age).chance(P.loveBreakup * Math.max(0.4, 1.6 - 0.3 * (age - loverP.since)) * sepMultOf(st.bond, st.mind))) {
        // 직접 고른 만남이 결혼 전에 끝난다(D 등급 가정). 존중하는 말투로 담담히
        extra.push({ text: `${loverP.name.slice(1)}${jong(loverP.name) ? "과" : "와"} 오래 이야기한 끝에 서로의 길을 응원하며 헤어졌습니다.`, tone: "plain", id: "love_end", tags: ["사람", "연애"], fx: sr({ mind: -2 }) });
        endLover(age, "헤어짐");
        for (const m of ["steady", "dating", "fm_met"]) ss.mem.delete(m);
        marryAge = fateMarry > age + 1 && marital === "single" ? fateMarry : Infinity; marryShift = 0; marryGap = 0;
      }
      if (marital === "single" && !loverP && (age === marryAge - 1 || (age === marryAge - 2 && fateAt < 0))) {
        // 카드 없이 사귀기 시작하는 해(결혼할 운명의 카드가 다른 카드에 밀렸거나 스무 살 전): 다음에 만날 사람과 사귄다
        const who = fitGap(prospect ?? newPerson(age), age, 5);
        prospect = null;
        who.since = age; people.push(who); loverP = who; cast.연인 = who.name.slice(1);
        extra.push({ text: `상대는 ${who.name.slice(1)}, ${nativeAge(age + who.gap)} ${who.job}입니다. ` + DATE_START[(seed + age) % DATE_START.length], tone: "good", id: "date_start", tags: ["사람"], fx: sr({ mind: 2, bond: 2 }, 1) });
        ss.mem.set("dating", age); ss.mem.set("steady", age);
      } else if (loverP && age === marryAge - 2 && loverP.since < age && !told.has(loverP.name + "2")) {
        told.add(loverP.name + "2");
        extra.push({ text: "사귀던 사람과 함께하는 미래를 진지하게 이야기하기 시작했습니다. 주말마다 같이 살 동네를 걸어 보았습니다.", tone: "good", id: "date_start", tags: ["사람"], fx: sr({ mind: 2, bond: 2 }, 1) });
      } else if (loverP && age === marryAge - 1 && loverP.since < age && !told.has(loverP.name + "1")) {
        told.add(loverP.name + "1");
        extra.push({ text: "사귄 지 일 년이 넘어 서로의 가족에게 처음 인사를 갔습니다. 돌아오는 길에 결혼 이야기가 나왔습니다.", tone: "good", id: "date_family", tags: ["가족"], fx: sr({ bond: 2 }, 1) });
      }
      if (loverP && age === marryAge && bigNow && marryShift < 2) { marryAge++; marryShift++; }
      else if (loverP && age === marryAge && lastAsk === age && marryGap < 1) { marryAge++; marryGap++; } // 전역, 졸업, 첫 취업과 겹치거나 앞서 결정 창이 있었으면 한 해 미룬다
      if (loverP && age === marryAge) {
        const mp = yield* askMarry(age);
        if (mp !== 0) {
          // 결혼 카드(2026-11-14): 미루고 함께 살면 두 해 뒤, 더 연애하면 한 해 뒤에 다시 묻는다(최대 두 번). 헤어지면 사귀던 사람의 기억을 지운다
          const co = marryEvent(age, "", 0, "", 2).options[mp];
          extra.push({ text: co.line, tone: co.tone, id: "marry_plan", tags: ["가족", "결혼"], fx: sr(shapeFx(co.fx)) });
          if (mp === 3) { marryAge = Infinity; for (const m of ["steady", "dating", "fm_met"]) ss.mem.delete(m); endLover(age, "헤어짐"); }
          else { marryAge = age + (mp === 1 ? 2 : 1); marryLeft--; }
          if (lastAsk !== age) markAsk(age, false);
        }
      }
      if (loverP && age === marryAge) {
        const re = marital !== "single";
        marital = "married";
        marriedAt = age;
        wedHomeAsked = false;
        void (re ? rm.normal(0, P.spouseAgeSd + 1) : rm.normal(0, P.spouseAgeSd)); // 예전처럼 결혼 줄기에서 나이 차 하나를 소비한다(다른 굴림이 그대로 이어지게). 나이 차는 사람에 이미 정해져 있다
        spouseAge = age + loverP.gap;
        spouseName = loverP.name;
        loverP.rel = "배우자"; loverP.since = age;
        loverP = null; chosen = false; delete cast.연인;
        marriages.push({ age, remarriage: re, spouseName, spouseAge });
        cast.배우자 = spouseName.slice(1); // 이야기 줄의 {배우자} 슬롯(이름만, 성 빼고)
        events.push(re ? "재혼" : "결혼");
        if (re) childWait = 1;
        else childWait = drawWait(root.fork("cw" + age).next());
        if (lastAsk !== age) markAsk(age, !re); // 결혼한 해에는 다른 선택이 겹치지 않는다
      }
      if (marital !== "single" && marital !== "married" && !loverP) {
        // 이혼·사별 뒤 재혼
        const h = P.remarryBase * Math.exp(-P.remarryDecay * (age - 35)) * (sex === "male" ? P.remarryMaleBoost : 1);
        if (age >= 25 && rm.chance(Math.min(0.5, h)) && !bigNow) {
          marital = "married";
          marriedAt = age;
          wedHomeAsked = false;
          void rm.normal(0, P.spouseAgeSd + 1); // 예전처럼 나이 차 하나를 소비한다. 나이 차는 사람에 정해 둔다
          const sp = newPerson(age, true);
          sp.gap = Math.max(25 - age, sp.gap);
          sp.rel = "배우자";
          people.push(sp);
          spouseAge = age + sp.gap;
          spouseName = sp.name;
          marriages.push({ age, remarriage: true, spouseName, spouseAge });
          cast.배우자 = spouseName.slice(1);
          events.push("재혼");
          childWait = 1;
        }
      }
    }

    // 결혼하며 일을 놓는 직장인 아내(D 가정): 이듬해부터 집에서 지낸다
    if (sex === "female" && events.includes("결혼") && status === "job" && job && breakLeft === 0 && !arcs.some((x) => x.id === "first_pay")) {
      const wb = root.fork("wed" + age);
      if (wb.chance(P.homeAtMarriage)) {
        breakKind = "home";
        breakLeft = wb.chance(P.homeForever) ? 99 : wb.int(P.homeYears[0], P.homeYears[1]);
        extra.push({ text: HOME_WED[(seed + age) % HOME_WED.length], tone: "plain", id: "home_in", tags: ["가족"] });
      }
    }
    // ── 출산: 부부 중 아내 나이로 ──
    if (marital === "married") {
      const wifeAge = sex === "female" ? age : spouseAge;
      if (wifeAge >= 15 && wifeAge <= 49) {
        const f = (tfr * BIRTH_BAND(wifeAge)) / 100 / 5;
        const h = (P.birthK * (1 + P.birthLateBoost * Math.max(0, wifeAge - 32)) * f * P.parityMult[Math.min(children, P.parityMult.length - 1)] * (children === 0 ? P.firstBirthBoost[wifeAge < 30 ? 0 : wifeAge < 35 ? 1 : 2]! : 1)) / Math.max(0.25, WIFE_MARRIED(wifeAge));
        const waitOk = children === 0 ? age - marriedAt >= childWait : age > lastBirthAge;
        // 아이 결정 카드(2026-11-13): 갖는다 / 조금 더 기다린다 / 난임 상담 / 당분간 생각하지 않는다. 자동으로 굴리면 항상 "갖는다"라 통계는 그대로다
        const clashNow = bigNow || events.includes("결혼") || events.includes("재혼"); // 출산은 결혼한 해와 다른 큰일이 있는 해를 비켜 간다
        const retry = retryBirth && !clashNow; // 지난해 유산이 있었으면 올해 다시 임신이 이어진다(출산 횟수는 그대로, 시기만 한 해 늦춘다)
        retryBirth = retryBirth && clashNow;
        const rolled = retry ? false : rm.chance(Math.min(0.9, h)); // 지난해 유산 뒤 재시도에는 굴리지 않는다(예전과 같은 난수 소비)
        const want: boolean = !retry && (rolled || birthDefer) && waitOk && age >= childHold;
        const clash: boolean = want && clashNow;
        birthDefer = clash;
        const hit = retry || (want && !clash);
        let cp = 0;
        if (hit && !retry) cp = yield* askChild(age);
        if (hit && (cp === 1 || cp === 3)) {
          childHold = age + (cp === 1 ? 2 : 4);
          const co = childEvent(age, children).options[cp];
          extra.push({ text: co.line, tone: co.tone, id: "child_plan", tags: ["가족"], fx: sr(shapeFx(co.fx)) });
          if (lastAsk !== age) markAsk(age, false);
        } else if (hit && !retry && cp === 0 && children === 0 && !(!retry && root.fork("mis" + age).chance(P.miscarriage))) {
          const co = childEvent(age, children).options[0];
          extra.push({ text: co.line, tone: co.tone, id: "child_plan", tags: ["가족"], fx: sr(shapeFx(co.fx)) });
        }
        // 유산: 갖기로 한 해에 일정 확률로 아이를 잃고, 다음 해에 다시 임신이 이어진다(D 등급 가정, 존중하는 말투, 색 없음)
        const miscarried = hit && !retry && (cp === 0 || cp === 2) && root.fork("mis" + age).chance(P.miscarriage);
        if (hit && !retry && cp === 2) {
          const co = childEvent(age, children).options[2];
          bank += co.cash ?? 0;
          extra.push({ text: co.line, tone: co.tone, id: "child_plan", tags: ["가족"], fx: sr(shapeFx(co.fx)), cash: co.cash });
        }
        if (miscarried) {
          extra.push({ text: MISCARRIAGE_LINES[(seed + age) % MISCARRIAGE_LINES.length], tone: "plain", id: "miscarriage", tags: ["가족"], fx: sr({ mind: -3, bond: 1 }) });
          retryBirth = true;
          if (lastAsk !== age) markAsk(age, false);
        } else if (hit && cp !== 1 && cp !== 3) {
          children++;
          const rkid = root.fork("kid" + age); // 아이 이름 전용 줄기: 다른 줄기를 건드리지 않는다
          const kidSex: Sex = rkid.chance(0.512) ? "male" : "female"; // 출생 성비 약 105(게임 연출)
          kid = { name: (sex === "male" ? surname : spouseName.slice(0, 1)) + uniqueName(Math.floor(rkid.next() * 2_000_000_000) + 1, kidSex, used).slice(1), sex: kidSex, order: children };
          births.push({ motherAge: wifeAge, order: children, age, name: kid.name, sex: kidSex });
          kidLives.push(drawKidLife(root.fork("kidlife" + children), kidSex, kid.name.slice(1), [childName, spouseName.slice(1), ...births.map((b) => b.name.slice(1))]));
          kidEnd.push(root.fork("kidend" + children));
          if (!births.some((b) => b !== births[births.length - 1] && b.diedAt === undefined)) cast.첫째 = kid.name.slice(1); // 먼저 떠난 아이만 있었으면 이 아이가 첫째로 불린다
          cast.막내 = kid.name.slice(1);
          lastBirthAge = age;
          events.push(`${children}째 출생`);
          if (lastAsk !== age) markAsk(age, false); // 출산을 정한 해에는 다른 선택이 겹치지 않는다
          if (status === "job" || status === "selfemp") {
            if (rw.chance(sex === "female" ? PARENTAL_MOTHER : PARENTAL_FATHER)) leave = 1;
          }
          // 아이를 낳고 일을 그만둔 어머니(경력단절여성 통계 기준 D 가정): 휴직이 끝난 해부터 집에서 아이를 돌본다
          if (sex === "female" && status === "job" && job && breakLeft === 0 && !arcs.some((x) => x.id === "first_pay")) {
            const hb = root.fork("home" + age);
            if (hb.chance(P.homeAfterBirth[Math.min(children - 1, P.homeAfterBirth.length - 1)]!)) {
              breakKind = "home";
              breakLeft = hb.chance(P.homeForever) ? 99 : hb.int(P.homeYears[0], P.homeYears[1]);
              extra.push({ text: HOME_IN[(seed + age) % HOME_IN.length], tone: "plain", id: "home_in", tags: ["가족"] });
            }
          }
        }
      }
    }

    // ── 오늘 돈 가치(2026-11-16 15차 D1): 해마다 지난 실제 연도 하나를 뽑아 그해 물가, 집값 변동, 투자 수익률을 짝지어 쓴다(투자와 같은 줄기라 같은 해다) ──
    const mk = age >= 20 ? yearReturns(root.fork("mkt" + age)) : null;
    const cpi = mk ? cpiOf(mk.year) : 0;
    // ── 집 ──
    if (age >= 20) {
      // 집값은 사는 시도의 그해 변동률에서 물가를 뺀 만큼 움직인다(광주, 전남처럼 값이 없는 시도는 전국)
      const hc = houseRealChange(sido, mk!.year);
      priceIdx *= 1 + hc;
      if (owner) houseValue = Math.round(houseValue * (1 + hc));
      const tPrev = OWN(age - 1) / 100;
      const tCur = OWN(age) / 100;
      const out = Math.max(P.ownSellBase, tCur < tPrev ? 1 - tCur / tPrev : 0);
      if (owner) {
        if (rh.chance(out)) {
          owner = false;
          const back = Math.round(houseValue - loan);
          bank += back;
          extra.push({ text: `살던 집을 팔았습니다. 대출을 갚고 ${formatMan(Math.max(0, back))}이 통장에 들어왔습니다.`, tone: "plain", id: "house_sell", cash: back });
          houseValue = 0; loan = 0; loanAnnual = 0;
        }
      } else {
        const need = Math.max(0, tCur - tPrev * (1 - out)) / Math.max(0.05, 1 - tPrev);
        const m = Math.exp(P.ownIncomeW * zNow + (marital === "married" ? P.ownMarriedW : 0)) * aptAdj;
        // 집 갈림길은 이혼, 사별, 창업과 같은 해에 나오지 않고 다른 선택과 한 해에 겹치지 않는다(2026-11-13: 이혼과 집 구매가 한 해에). 막히면 다음 해로 미룬다
        // 집 사는 때(2026-11-14 사용자): 미혼은 30세 전에 사지 않고, 결혼한 사람은 결혼 이듬해부터. 그 전에 생긴 마음은 미뤄 둔다(소유율 보정 유지).
        // 결혼 1~3년 사이에 "살까 말까" 카드를 한 번 띄운다. 통계상 살 마음이 없던 해면 기본 선택은 지금 사는 대로라 자동 판은 집이 그대로다
        const wedYrs = marital === "married" ? age - marriedAt : -1;
        const homeTooEarly = marital === "married" ? wedYrs < 1 : age < P.singleHomeMinAge;
        const wedDue = age < 55 && houseCards < 3 && marital === "married" && !wedHomeAsked && wedYrs >= 1 + Math.floor(root.fork("wedhome" + marriedAt).next() * 3) && wedYrs <= 4;
        const wantRaw = rh.chance(Math.min(0.9, (need * m) / P.ownMeanM)) || homeWait;
        if (wantRaw && homeTooEarly) homeWait = true;
        const wantHome = (wantRaw && !homeTooEarly) || wedDue;
        // 결혼 1~4년 차의 집 카드는 결혼 뒤 큰 결정 간격(4년)을 기다리지 않고, 같은 해에 다른 카드가 없으면 뜬다
        const homeBlocked = events.includes("이혼") || events.includes("사별") || lastStartup === age || (marital === "married" && wedYrs >= 1 && wedYrs <= 4 ? lastAsk === age : !askAllowed(age));
        if (wantHome && homeBlocked) homeWait = true;
        const homeAsk = wantHome && !homeBlocked;
        if (homeAsk) { homeWait = false; markAsk(age, true); if (marital === "married" && wedYrs >= 1 && wedYrs <= 4) wedHomeAsked = true; }
        // 55세 이후이거나 이미 세 번 카드를 봤으면 카드 없이 조용히 처리한다(사기 카드 방지, 소유율은 그대로)
        const quietHome = wantHome && !homeBlocked && (age >= 55 || houseCards >= 3);
        if (homeAsk && !quietHome) houseCards++;
        const fullPrice = Math.round((APT_SIDO.get(sido) ?? 643) * P.homeArea * priceIdx);
        const hh = income * 12 + (marital === "married" ? Math.round(MEDIAN_WAGE(age) * wageRegion * 12 * P.spouseIncomeShare) : 0);
        const help = Math.round(fullPrice * P.helpByQuintile[quintile - 1]);
        // 카드에 보이는 값은 지금 형편으로 실제 살 수 있는 값(6차 C5). 살 때도 같은 계산을 쓴다
        const preview = homeAsk ? buyHome(bank, fullPrice, hh, help) : null;
        if (homeAsk && (quietHome ? "buy" : yield* askHome(age, fullPrice, wedDue && !wantRaw, hh, preview ? { price: preview.price, type: homeTypeOf(preview.price, fullPrice), sido } : undefined)) === "buy") {
          owner = true;
          events.push("집 장만");
          const h = buyHome(bank, fullPrice, hh, help);
          bank -= h.down;
          houseValue = h.price;
          loan += h.loan; // 창업 대출이 있어도 지워지지 않게 더한다
          loanAnnual += Math.round(h.loan * P.loanAnnualShare);
          extra.push({ text: `${sido} ${homeTypeOf(h.price, fullPrice)} ${formatMan(h.price)}짜리${homeTypeOf(h.price, fullPrice).endsWith("작은 집") ? "를" : " 집을"} 샀습니다. 모은 돈 ${formatMan(h.down)}${help > 0 ? `, 가족이 보탠 ${formatMan(help)}` : ""}, 대출 ${formatMan(h.loan)}으로 마련했습니다.`, tone: "plain", id: "house_buy", cash: -h.down });
        }
      }
    }

    // ── 통장: 번 돈·쓴 돈이 쌓인다(ledger.ts). 결혼·이혼 같은 일회성 돈은 줄로 따로 보인다 ──
    if (events.includes("결혼") || events.includes("재혼")) {
      const w = events.includes("재혼") ? Math.round(P.weddingCost / 2) : P.weddingCost;
      bank -= w;
      const re = events.includes("재혼");
      const pName = spouseName;
      const met = re ? MET_AGAIN : MET_FIRST;
      extra.push({ text: `${pName}(${spouseAge}살)${re ? "과 다시 가정을 꾸렸습니다. " : "과 부부가 되었습니다. "}${!re && ss.mem.has("steady") ? `사귄 지 ${Math.max(1, age - ss.mem.get("steady")!)}년 만이었습니다.` : met[(seed + age) % met.length]}`, tone: "good", id: "partner", tags: ["사람"], fx: sr({ bond: 4, mind: 2 }, 1) });
      extra.push({ text: `결혼식과 살림 마련에 ${formatMan(w)}이 들었습니다.`, tone: "plain", id: "wedding_cost", cash: -w });
    }
    if (events.includes("이혼") && bank > 0) {
      const split = Math.round(bank * 0.4);
      bank -= split;
      extra.push({ text: `재산을 나누며 통장에서 ${formatMan(split)}이 나갔습니다.`, tone: "bad", id: "divorce_split", cash: -split });
    }
    const kidsUnder = children > 0 ? (age - lastBirthAge < 19 ? children : Math.max(0, children - 1)) : 0;
    if (status === "job" || status === "selfemp") paidYears++;
    // 학생 수입: 대학원생은 연구생활장려금, 대학생은 해마다 재학 중 일 경험 비율로 아르바이트(전용 줄기)
    const side = housingPension + (age <= oldWorkUntil && status !== "military" && !bridge ? OLD_WORK_YEAR : 0) + (status !== "college" || !eduNow ? 0 : eduNow.degree > 0 ? STIPEND[eduNow.degree as 1 | 2] : root.fork("alba" + age).chance(STUDENT_WORK) ? ALBA_YEAR : 0);
    const led = settleYear({ age, status, marital, income, spouseMonthly: MEDIAN_WAGE(age) * wageRegion, owner, jeonse: jeonse > 0, kids: kidsUnder, region: Math.sqrt(wageRegion), bank, loan, loanAnnual, milPay: status === "military" ? milPayOf(2 - milLeft) : 0, pension: pensionOf(paidYears), side, cpi, wealth: bank + (owner ? houseValue : 0) + jeonse - loan });
    if (status === "military") milSaved += Math.round(milPayOf(2 - milLeft) * num("military.savings.game_rate") / 100);
    bank = led.bank;
    loan = led.loan;
    const ledSaved = led.saved;
    const ownPension = age >= 65 ? Math.round(pensionOf(paidYears) * 12) : 0; // 가계부가 earn에 더한 내 몫(평생 가계부 나누기용)
    const ownSide = Math.round(side + (status === "military" ? milPayOf(2 - milLeft) : 0));
    // 굴린 몫: 지난 실제 연도 하나의 수익률로 예금보다 더 벌거나 잃은 돈(invest.ts, 전용 줄기라 다른 난수에 영향이 없다)
    let investG = 0;
    // 굴리는 법 바꾸기 버튼(직접 고른 판에서만): 지난해 화면에서 고른 값을 올해 수익 계산부터 쓴다
    const btn = interactive && age >= 20 ? opts.investPick?.() : undefined;
    if (btn !== undefined && MIXES[btn] && btn !== investIdx) {
      investMix = MIXES[btn]; investIdx = btn; investWay = INVEST_WAYS[btn].label;
      for (let i = arcs.length - 1; i >= 0; i--) if (arcs[i].id === "first_pay") arcs.splice(i, 1); // 버튼으로 이미 골랐으면 첫 월급 카드는 묻지 않는다
      arcSeen.add("first_pay");
      extra.push({ text: `올해부터 남는 돈을 ${investTo(investWay)} 굴립니다.`, tone: "plain", id: "invest_switch", tags: ["돈"] });
    }
    if (Object.keys(investMix).length > 0 && mk) {
      investG = investGain(bank, investMix, mk.ret, P.depositRate);
      bank += investG;
      const w = Object.values(investMix).reduce((a, x) => a + x, 0);
      const moved = (Object.entries(investMix) as [Exclude<Asset, "deposit">, number][]).reduce((a, [k, x]) => a + x * mk.ret[k], 0) / w; // 굴린 몫의 그해 수익률
      if (bank > 0 && Math.abs(moved) >= 0.2) swing = { at: age, pct: Math.round(moved * 100) };
      const main = (Object.entries(investMix) as [Asset, number][]).sort((a, b) => b[1] - a[1])[0][0];
      const r0 = mk.ret[main as Exclude<Asset, "deposit">];
      const big = investG > 0 && investG >= 300 && r0 >= 0.25 && riseTold < 5; // 오름도 내림처럼 한 인생에 5번까지(8차 N9)
      // 내림은 -10%부터 쓰고, 연달아 내리면 몇 년째인지 묶어서 말한다. 한 인생에 5번까지, 같은 줄이 되풀이되지 않게 3년째까지만
      fallRun = investG < 0 && r0 <= -0.1 ? fallRun + 1 : 0;
      const fell = fallRun > 0 && investG <= -100 && fallRun <= 3 && fallTold < 5;
      if (big) riseTold++;
      if (big) extra.push({ text: `올해 ${ASSET_NAME[main]} 값이 크게 올라, 굴린 돈이 예금보다 ${formatMan(investG)} 더 불었습니다.`, tone: "good", id: "invest_year", tags: ["돈"], cash: investG });
      else if (fell) {
        fallTold++;
        const pct = Math.round(-r0 * 100);
        extra.push({ text: fallRun === 1 ? `올해 ${ASSET_NAME[main]} 값이 ${pct}% 떨어져, 굴린 돈이 예금보다 ${formatMan(-investG)} 줄었습니다.` : `굴린 돈이 줄어든 ${fallRun}년째입니다. 올해도 ${ASSET_NAME[main]} 값이 ${pct}% 내려 굴린 돈이 예금보다 ${formatMan(-investG)} 줄었습니다.`, tone: "bad", id: "invest_year", tags: ["돈"], cash: investG });
      }
    }
    // 창업한 해부터 3년은 채무 조정이 나오지 않는다(2026-11-10): 막 낸 창업 대출이 바로 지워지는 모순을 막는다
    if (bank < -P.debtLimit && age - lastStartup >= P.debtGraceAfterStartup) {
      const relief = -P.debtKeep - bank;
      bank = -P.debtKeep;
      // 소득 없는 은퇴 구간에서 해마다 같은 줄이 반복되던 것(3000판 중 801명, 1758번): 줄은 5년에 한 번만 보이고 사이에는 조용히 정리한다
      // 무슨 빚인지 한 구절 덧붙인다: 가게를 연 지 10년 안이면 가게 빚, 집 대출이 있으면 집 빚, 아니면 생활비를 메운 빚
      const debtKind = lastStartup >= 0 && age - lastStartup <= 10 ? "가게를 열며 진 빚과 운영비가" : owner && loan > 0 ? "집 대출 이자와 생활비가" : "생활비를 메우려 진 빚이";
      if (age - lastRelief >= 5) { lastRelief = age; extra.push({ text: `${debtKind} 감당할 수 없이 불어나 채무 조정을 받았습니다. 빚 ${formatMan(relief)}이 정리됐습니다.`, tone: "bad", id: "debt_relief", cash: relief, fx: sr({ mind: -5 }, 1), help: HELP.debt }); }
    }
    // ── 첫 일자리 통지서(월급 계산은 소득 부분에서 일터 규모를 쓰므로 일자리는 앞에서 정하고, 통지서는 여기서 띄운다) ──
    if (newJob && job) {
      // 통지서는 첫 일자리만. 가게를 접고 다시 취업한 회사는 줄로만 알린다
      if (!noticed) {
        noticed = true;
        firstJobName = job.name;
        if (interactive) yield { kind: "notice", age, job, income };
        // 첫 출근 장면(업종별)과 상사(2026-11-15 D)
        extra.push({ text: `${OCC_LINES[job.occ ?? ""]?.first ?? firstDayLine(job.industry, seed + age)} ${bossLine(job, age)}`, tone: "plain", id: "first_day", tags: ["일"] });
      }
      else if (lossRehire) {
        const back = job === lastJob;
        const kind = back ? "back" : job.type === "임시·일용" ? "temp" : "new";
        const k = (seed + age) % 3;
        const pay = income > 0 ? ` 연봉은 ${formatMan(income * 12)}으로, 이전보다 낮아졌습니다.` : "";
        extra.push({ text: REHIRE_LINES[kind][k]!.replace("{회사}", job.name ?? "회사") + pay, tone: "plain", id: "rehire_" + kind, tags: ["일"] });
        lossRehire = false;
        if (interactive) yield { kind: "notice", age, job, income }; // 새 일터 정보 팝업(2026-11-17 5차)
      } else if (movedFrom) {
        // 스스로 옮긴 해: 어디서 몇 년 일하고 어디로 갔는지, 하는 일이 바뀌었으면 그것도
        const mf = movedFrom as Job;
        movedFrom = null;
        const L = JOB_MOVE_LINES;
        const nd = occOf(job.occ);
        const what = nd && mf.occ !== job.occ ? ` 하는 일은 이제 ${nd.name}입니다.` : "";
        extra.push({ text: L[(seed + age) % L.length].replace("{옛}", mf.name ?? "회사").replace("{새}", job.name ?? "회사").replace("{n}", String(movedYears)) + what, tone: "plain", id: "job_move", tags: ["일"] });
        if (interactive) yield { kind: "notice", age, job, income };
      } else { if (interactive) yield { kind: "notice", age, job, income }; extra.push({ text: `${job.name}에 새로 출근했습니다. ${job.industry}, ${job.size} 규모의 일터입니다. ${bossLine(job, age)}`, tone: "plain", id: "rehire", tags: ["일"] }); }
    }
    // 입사 동기 소식(첫 직장에서 5, 12, 20년째) 과 은퇴 준비(55세, 일하는 중)(2026-11-15 D)
    // 직업 장면(2026-12-09): 그 일을 한 지 세 해째에 한 번
    if (status === "job" && job?.occ && !bridge && tenure === 3 && !momentSeen.has(job.occ) && OCC_LINES[job.occ]) { momentSeen.add(job.occ); extra.push({ text: OCC_LINES[job.occ].moment, tone: "plain", id: "occ_moment", tags: ["일"] }); }
    if (status === "job" && job && firstJobName === job.name && (tenure === 5 || tenure === 12 || tenure === 20)) {
      const k = seed + age;
      const a = DONGI_NAMES[k % DONGI_NAMES.length], b = DONGI_NAMES[(k + 5) % DONGI_NAMES.length];
      const nw = (n: string, i: number) => DONGI_NEWS[i % DONGI_NEWS.length].replace("{n}{은}", n + (jong(n) ? "은" : "는"));
      extra.push({ text: `${DONGI_HEAD[k % DONGI_HEAD.length]} ${nw(a, k)} ${nw(b, k + 3)}`, tone: "plain", id: "dongi", tags: ["일", "사람"] });
    }
    // 회상: 큰 선택 일곱 해 뒤에 그때와 지금의 통장을 견준다(한 인생에 두 번까지)
    const rc = recalls.find((x) => x.at + 7 === age);
    if (rc && recalls.indexOf(rc) < 2) {
      const d = Math.round(bank - rc.bank);
      extra.push({ text: `${rc.at}세에는 '${rc.label}'${jong(rc.label) ? "을" : "를"} 골랐습니다. 그때보다 통장은 ${formatMan(Math.abs(d))} ${d >= 0 ? "늘었" : "줄었"}습니다.`, tone: "plain", id: "recall_money", tags: ["돈"], back: `${rc.at}세 · 지난 일` });
    }
    if (age === 55 && status === "job") {
      const need = dist("life.retire.need_monthly");
      extra.push({ text: `${RETIRE_PREP[(seed + age) % RETIRE_PREP.length]} 50세 이상이 꼽은 적정 노후 생활비는 혼자 월 ${need[0].value}만 원, 부부 월 ${need[1].value}만 원입니다. 국민연금은 65세부터 나옵니다.`, tone: "plain", id: "retire_prep", tags: ["돈"] });
    }

    // ── 상태 4개와 해마다 오는 사건 ──
    // 가게를 접은 해(소득은 가게 소득이지만 가게는 이미 없다)에는 가게 사건과 선택이 나오지 않게 구직 중으로 본다(2026-11-13: 폐업 뒤 "메뉴와 시간을 바꿔 본다")
    const shopGone = status === "selfemp" && (shop as ShopRecord | null) === null;
    const stEff: Status = shopGone ? "seeking" : status;
    // 아이 기록으로 본 올해 가족 사정(가족 깊이 M): 손주가 있는지, 아이 결혼이나 입대가 올해나 지난해였는지. 이 조건이 맞지 않는 글은 걸러진다
    // 아이가 나보다 먼저 떠나는 일(가족 깊이 L): 아이마다 따로 줄기로 생명표(QX)를 한 해 한 번 굴린다. 첫돌 전은 굴리지 않는다. 효과는 없고 공유 카드에는 싣지 않는다
    births.forEach((b, i) => {
      const a = age - b.age;
      const nm = b.name.slice(1);
      if (b.diedAt !== undefined) {
        if (a === b.diedAt + 1) extra.push({ text: fill(KID_GONE_AFTER[(seed + i) % KID_GONE_AFTER.length]!, { focus: { name: nm, dream: "" } } as SCtx), tone: "plain", id: "kid_gone_after", tags: ["가족"] });
        return;
      }
      if (a < 1 || !kidEnd[i]!.chance(QX[b.sex][Math.min(a, 100)])) return;
      b.diedAt = a;
      extra.push({ text: fill(KID_GONE_LINES[(seed + i) % KID_GONE_LINES.length]!, { focus: { name: nm, dream: "" } } as SCtx), tone: "bad", id: "kid_gone", tags: ["가족"], help: HELP.mind });
      const alive = births.filter((x) => x.diedAt === undefined);
      if (alive.length > 0) { cast.첫째 = alive[0]!.name.slice(1); cast.막내 = alive[alive.length - 1]!.name.slice(1); }
    });
    const kidsAlive = births.filter((b) => b.diedAt === undefined);
    const nAlive = kidsAlive.length;
    const youngAlive = kidsAlive[nAlive - 1]?.age ?? lastBirthAge;
    const live = (i: number) => births[i]!.diedAt === undefined;
    const kin = kidLives.length ? {
      grand: kidLives.some((k, i) => live(i) && k.grandAge !== null && age - births[i]!.age >= k.grandAge),
      wed: kidLives.some((k, i) => live(i) && k.marryAge !== null && (age - births[i]!.age === k.marryAge || age - births[i]!.age === k.marryAge + 1)),
      wedSoon: kidLives.length > 0 && live(kidLives.length - 1) && kidLives[kidLives.length - 1].marryAge !== null && kidLives[kidLives.length - 1].marryAge! - (age - births[kidLives.length - 1]!.age) >= 1 && kidLives[kidLives.length - 1].marryAge! - (age - births[kidLives.length - 1]!.age) <= 2, // 막내가 한두 해 뒤 결혼(날짜를 잡는 카드)
      enlist: kidLives.some((k, i) => live(i) && k.army !== null && (age - births[i]!.age === k.army || age - births[i]!.age === k.army + 1)),
    } : undefined;
    const ctx: Ctx = { age, sex, status: stEff, marital, children: nAlive, owner, sido, parents: parLeave.filter((d) => age < d).length, kidAge: nAlive > 0 ? age - youngAlive : undefined, pub: !!job && (groupOf(job.industry) === "public" || !!bridge), ...(kin ? { grand: kin.grand } : {}) };
    // 0세 첫 소개: 출생 신고서와 같은 값(facts.familyOf)으로 한 번만
    const story: StoryLine[] = [...(age === 0 ? [{ text: introText({ month: fo.month, region: birthRegion, quintile, sex, older: fo.older, name: childName, parents: parLeave.every((d) => d > 0) ? { motherAge: fo.motherAge, fatherAge: fo.fatherAge, work: family.parent } : undefined }), tone: "plain" as const, id: "intro", tags: [] }] : []), ...extra];
    const ledSet = new Set<StoryLine>();
    const leadOf = (): StoryLine[] | undefined => { if (!interactive) return undefined; const l = story.filter((x) => !ledSet.has(x)); l.forEach((x) => ledSet.add(x)); return l.length ? l : undefined; };
    let decAt = story.length; // 방금 한 선택의 결과 줄은 이 자리부터 넣는다(고른 직후 결과가 먼저 보이도록)
    extra.length = 0;
    // 숨은 변화는 없다(2026-11-02 D1): 막대는 줄에 보이는 칩만큼만 바뀐다. 나이만 먹었다고 오르내리는 몫은 없다(2026-11-05 사용자)
    // 예외 하나(2026-11-17 D4 사용자): 행복은 해마다 50 쪽으로 조금씩 돌아온다(0에 붙지 않게). 상태 칸 설명에 적어 둔다
    st = { ...st, mind: st.mind + mindPull(st.mind) };
    // 쉬는 해와 아이(D4): 은퇴한 첫해와 아이가 태어난 해는 행복이 오른다. 칩은 그 이정표 줄(narrate)에 붙는다
    const mileFx: YearRow["mileFx"] = {};
    if (status === "retired" && prevStatus !== "retired") mileFx.retire = sr({ mind: P.restMind });
    if (kid) mileFx.kid = sr(P.birthFx);
    const focus = interactive ? opts.focus?.() : undefined;
    if (focus === "prep") prepAt = age;
    prepOn = age - prepAt <= 1;
    if (focus) story.push({ text: FOCUS[focus].line ?? `올해는 ${FOCUS[focus].label}에 마음을 썼습니다.`, tone: "plain", id: "focus", tags: [], fx: sr(FOCUS[focus].fx, 1) });
    if (dz) {
      // 숨은 병이 자라거나 몸이 먼저 신호를 보낸다(진단), 만성질환은 약값이 나간다. 난수는 health+나이 줄기만 쓴다
      const hs = yearStep(dz, age, income, root.fork(`health${age}y`));
      dz = hs.dz;
      if (hs.cash) bank += hs.cash;
      for (const l of hs.lines) story.push({ text: l.text, tone: l.tone, id: "health_dx", tags: ["건강", "검진"], cash: l.cash, fx: sr({ health: -4, mind: -3 }) });
    }
    if (dxAt === age) story.push({ text: dxLine(dxCause, age, root.fork("dxline")), tone: "bad", id: "terminal_dx", tags: ["건강"], fx: sr({ health: -6, mind: -4 }) });
    else if (dieAt > age) story.push({ text: careLine(root.fork(`care${age}`)), tone: "plain", id: "terminal_care", tags: ["건강", "가족"], fx: sr({ health: -3, bond: 2 }) });
    if (age >= 7 && rk.chance(P.shockPerYear) && age - lastShockAge > 1) {
      const sc = { age, status, marital, children, dating: ss.mem.has("dating") && !ss.mem.has("steady"), pub: !!job && (groupOf(job.industry) === "public" || !!bridge), ...(kin ? { grand: kin.grand } : {}) };
      const pool = SHOCKS.filter((x) => !x.when || x.when(sc));
      const sh = pool.length > 0 ? rk.pickWeighted(pool, pool.map((x) => x.w * (x.tone === "bad" ? P.shockBadW : 1))) : undefined;
      if (sh) {
        const st = shockText(sh, sc, shockSeen);
        if (st) { shockSeen.add(st); lastShockAge = age; story.push({ text: st, tone: sh.tone, id: `shock_${sh.id}`, tags: ["마음"], fx: sr(sh.fx, 1) }); }
      }
    }

    // ── L1 일상 줄: 별도 난수 줄기. 선택 없이 해마다 자동으로 흐른다 ──
    if (status !== prevStatus || bridgeAt === age) { statusSince = age; prevStatus = status; } // 은퇴 뒤 일자리는 새 일터라 근속을 새로 센다
    if (status === "job" || status === "selfemp" || status === "retired") { ss.mem.delete("prep_on"); ss.mem.delete("prep_big"); }
    // 사귀는 사람 이름: 사귀는 동안만 따로 부르고, 결혼하면 그 이름이 배우자가 된다(이름은 순수 함수라 다른 난수 줄기를 건드리지 않는다)
    // 사귀는 사람이 없는 해에도 "올해 만날 사람"의 이름을 미리 정해 둔다. 소개팅 선택 줄이 그 이름으로 상대를 소개하고, 그 선택으로 만남이 시작되면 같은 이름이 이어진다
    if (marital !== "married") {
      if (!loverP && !prospect) prospect = newPerson(age, marital !== "single");
      if (!loverP) fitGap(prospect!, age, marital !== "single" ? 8 : 5);
      const shown = loverP ?? prospect!;
      cast.연인 = shown.name.slice(1);
      cast.연인정보 = `${nativeAge(age + shown.gap)} ${shown.job}`;
    }
    // 큰 사건이 있는 해에는 풍경 줄을 쉰다(결혼, 이혼, 사별, 출생, 집 장만, 일터가 바뀐 해)
    const bigYear = events.length > 0 || (age >= 19 && age === statusSince && (status === "job" || status === "selfemp" || status === "retired"));
    const sctx: SCtx = { bigYear, age, sex, status: stEff, marital, children: nAlive, owner, sido, region, area, quintile, family, yin: age - statusSince, enlistNext: stEff !== "military" && milLeft > 0 && age + 1 >= milAge, career: firstWorkAge < 0 ? -1 : age - firstWorkAge, name: childName, ...(earlyKey ? { earlyKey } : {}), mem: ss.mem, job: job ? { industry: job.industry, size: job.size, type: job.type } : null, shop: (shop as ShopRecord | null)?.path ?? null, kidAge: nAlive > 0 ? age - youngAlive : null, kidList: kidsAlive.map((b) => ({ name: b.name.slice(1), age: age - b.age })), ...(kin ? { kin } : {}), par: { mother: age < parLeave[0], father: age < parLeave[1], left: parLeave.some((d) => d === age), who: parLeave[0] === age && parLeave[1] === age ? "부모님" : parLeave[0] === age ? "어머니" : parLeave[1] === age ? "아버지" : "" }, mYears: marital === "married" ? age - marriedAt : 0, cast, money: { 월급: formatMan(income), 통장: formatMan(Math.max(0, Math.round(bank))), 밀린돈: formatMan(income * 2), 가게: (shop as ShopRecord | null)?.name ?? "가게" }, annual: income * 12 };
    for (const l of pickStories(rs, sctx, ss, STORIES)) {
      meet(l.def.variants[l.v], age);
      story.push({ text: l.text, tone: l.tone, note: l.def.note ? { text: l.def.note.text(), id: l.def.note.id } : undefined, id: l.id, tags: l.tags, variant: l.v, fx: l.def.vfx ? sr(l.fx) : undefined, help: l.def.heavy ? helpFor(l.tags, age) : undefined, back: l.back });
    }
    if (age === 19) chronoOrder(story); // 수능, 졸업식, 합격 발표가 시간순으로 나오게
    if (status === "job" && !ss.mem.has("worked")) ss.mem.set("worked", age); // 첫 직장을 다닌 기억. 입사 첫 주 줄은 이 해까지만(G9: 15년 차 이직 해에 뜨던 것)
    // 몇 해 전 선택이 남긴 나중 일
    for (let i = laters.length - 1; i >= 0; i--) {
      const x = laters[i];
      if (x.due > age || status === "military") continue;
      laters.splice(i, 1);
      if ((ctx.parents ?? 2) < 2 && /(?<!시)부모님(?! 집)/.test(x.line)) continue; // 그 사이 한 분이 떠나셨으면 "부모님" 나중 일은 접는다(칠순 사진 줄). "부모님 집"은 한 분만 계셔도 맞아 남긴다
      const xc = age < 20 ? undefined : x.cash;
      if (xc) bank += xc;
      story.push({ text: fill(x.line, sctx), tone: x.tone, id: x.id, tags: x.tags, fx: sr(x.fx), cash: xc, back: fill(x.from, sctx) });
    }
    // 아이 이정표(가족 깊이 M2): 태어날 때 정한 기록대로 그 아이 나이에 한 줄. 꿈 카드에서 고른 대답은 첫 일자리 해에 되돌아본다(M3, 결과는 그대로)
    kidLives.forEach((k, i) => {
      const a = age - births[i]!.age;
      if (a < 1 || !live(i)) return;
      const kc: SCtx = { ...sctx, focus: { name: k.name, dream: k.dream, ...(k.grand ? { grand: k.grand.name } : {}) } };
      for (const mile of kidMiles(k, i + 1, a)) {
        const vs = KID_MILE_LINES[mile];
        const tms = KID_TEMPER_MILE[mile]; // 아홉 살, 사춘기, 다 큰 뒤 연락은 아이 기질대로 갈린다. 같은 기질 형제는 두 줄을 번갈아 받는다
        const byTemper = tms !== undefined && tms.length === 6;
        const key = byTemper ? mile + k.temper : mile;
        const kv = byTemper ? k.temper * 2 + ((kmStart + (kmUsed.get(key) ?? 0)) % 2) : (kmStart + (kmUsed.get(key) ?? 0)) % vs.length; // 아이가 여럿이어도 같은 이정표 문장이 겹치지 않게 차례로 돈다
        kmUsed.set(key, (kmUsed.get(key) ?? 0) + 1);
        const tm = tms?.[kv];
        story.push({ text: fill(vs[kv]!.replaceAll("{일터}", kidWorkplace(k.job)), kc), tone: tm?.tone ?? "plain", id: "km_" + mile, variant: kv, tags: ["가족"], ...(tm ? { tie: tm.tie } : {}) });
        if ((mile === "job" || mile === "pro") && k.answer !== undefined && k.askedAt !== undefined)
          story.push({ text: fill(KID_RECALL[k.answer]![k.dreamJob ? 0 : 1], kc), tone: "good", id: "km_recall", tags: ["가족"], back: `${k.askedAt}세에 꿈을 물었던 날` });
      }
    });
    // 노년의 자녀(가족 깊이 L): 74, 80, 86, 92세에 살아 있는 아이가 돌아가며 한 줄. 난수는 쓰지 않는다
    if (nAlive > 0 && (age === 74 || age === 80 || age === 86 || age === 92)) {
      const n = (age - 74) / 6;
      const kb = kidsAlive[n % nAlive]!;
      const kv = (seed + n) % KID_OLD_LINES.length;
      story.push({ text: fill(KID_OLD_LINES[kv]!, { ...sctx, focus: { name: kb.name.slice(1), dream: "" } }), tone: "good", id: "km_old", variant: kv, tags: ["가족"], tie: 4 });
    }
    // 내 운동부 길(가족 깊이 L): 효과는 없고 나이에 맞춰 한 줄씩
    if (myAthlete) for (const [at, t] of MY_ATHLETE) if (at === age) story.push({ text: fill(t, sctx), tone: "plain", id: "my_athlete", tags: ["학업"] });

    // ── L2·L3·L4: 해마다 오는 사건(통계 줄기 rv) ──
    // 다음 해에 반드시 나올 구조 선택(졸업, 은퇴, 대기업 결과)이 있으면 이번 해의 선택은 쉰다(두 해 연속 선택 방지)
    const soon: boolean =
      (eduNow && !stageEndAsked && studyLeft === 0 && status === "college" && eduStage < 2 && age + 1 < retireAge) ||
      (age + 1 === retireAge && retireAsks < 2 && (status === "job" || status === "selfemp")) ||
      (age + 1 === TEINEN_AGE && status === "job") ||
      age + 1 === PENSION_AGE ||
      (bigTries > 0 && !job && waitLeft === 0 && studyLeft === 0 && milLeft === 0 && age + 1 < retireAge);
    for (let i = arcs.length - 1; i >= 0; i--) if (arcs[i].id === "first_pay" && arcs[i].due <= age && status !== "job" && status !== "selfemp") arcs.splice(i, 1); // 첫 직장을 그만두었으면 첫 월급 선택은 없다
    for (let i = arcs.length - 1; i >= 0; i--) if (arcs[i].id === "first_pay" && age > arcs[i].due + 12) arcs.splice(i, 1); // 첫 월급 선택은 첫 직장 뒤 12년 안에만(9차 N5: 3년이면 밀리다 사라졌다. 학교를 한 해 늦춘 뒤 고정 나이 카드와 겹쳐 8년도 모자랐다)
    for (let i = arcs.length - 1; i >= 0; i--) if (arcs[i].id === "newlywed_home" && (marital !== "married" || age - marriedAt > 2)) arcs.splice(i, 1); // 신혼집 이야기는 결혼 뒤 두 해 안에만(G9: 다른 카드에 밀려 8년 뒤에 뜨던 것)
    for (let i = arcs.length - 1; i >= 0; i--) if (arcs[i].id.startsWith("care_") && age > arcs[i].due + 3) arcs.splice(i, 1); // 부모님 돌봄 뒷이야기는 3년 넘게 밀리면 버린다(은퇴 앞뒤로 카드가 몰리면 13년 뒤에 뜨던 것, 11차)
    for (let i = arcs.length - 1; i >= 0; i--) if (arcs[i].id === "lead_weight" && arcs[i].due <= age && (status !== "job" || age > arcs[i].due + 3)) arcs.splice(i, 1); // 은퇴했거나 일터를 떠난 뒤에는 팀 이야기가 없다
    for (let i = arcs.length - 1; i >= 0; i--) if (arcs[i].id.startsWith("shop_") && arcs[i].due <= age && (status !== "selfemp" || shopGone)) arcs.splice(i, 1); // 가게가 없어진 뒤에는 가게 이야기가 이어지지 않는다
    // ── 반려동물(2026-11-14 3차 플레이): 카드로 종류와 이름을 정한다. 별도 난수 줄기만 써서 다른 굴림은 그대로다 ──
    // 자동으로 굴리면 비중대로 뽑은 종류를 기본 이름으로 항상 들인다. 양육비는 통장에서 매년 빠지고(올해의 "그 밖의 돈"), 떠나는 해는 종류별 평균 수명으로 정한다
    if (petKind && age >= 20) bank -= Math.round(petCostMonthly(petKind) * 12);
    if (petKind && petLeaveAt === age) {
      const pl = PET_LEAVE[petKind];
      story.push({ text: fill(pl[(seed + age) % pl.length], sctx), tone: "bad", id: "pet_leave", tags: ["가족", "반려동물"], fx: sr({ mind: -3 }, 1) });
      ss.mem.set("pet_gone", age);
      petLeaveAt = -1; petGoneKind = petKind;
    }
    if (petKind && petMidAt === age && age < petLeaveAt) {
      const pm = PET_MID[petKind];
      story.push({ text: fill(pm[(seed + age) % pm.length], sctx), tone: "good", id: "pet_mid", tags: ["가족", "반려동물"], fx: sr({ mind: 1 }, 1) });
      petMidAt = -1;
    }
    { const gone = ss.mem.get("pet_gone"); // 떠난 뒤 첫째 해는 마음 -4, 둘째 해는 줄만(11차 N3)
      if (petGoneKind && gone !== undefined && (age === gone + 1 || age === gone + 2)) {
        const pg = PET_GRIEF[petGoneKind];
        story.push({ text: fill(pg[age - gone - 1], sctx), tone: "bad", id: "pet_grief", tags: ["가족", "반려동물"], fx: age === gone + 1 ? sr({ mind: -4 }, 1) : undefined });
      } }
    // ── 투자 바꾸기 카드(직접 고른 판에서 굴리는 사람만. 자동 인생은 예금만이라 나오지 않는다) ──
    // 은퇴 무렵(정년 뒤 은퇴했거나 66세부터) 한 번 "덜 위험하게" 카드, 아니면 크게 오르내린 다음 해에 "계속 둘까" 카드. 다른 카드와 같은 해에 겹치지 않는다
    if (Object.keys(investMix).length > 0 && age >= 21 && status !== "military" && askAllowed(age) && !soon && lastAsk !== age) {
      const late = !retireInvestAsked && age > TEINEN_AGE && (status === "retired" || age > PENSION_AGE);
      const swingNow = !late && swing && swing.at === age - 1 && swingAsks < 2 && !retireInvestAsked && age - swingLast >= 5;
      if (late || swingNow) {
        markAsk(age, false);
        const ie = late ? INVEST_RETIRE_EVENT : investSwingEvent(investIdx, swing!.pct > 0, swing!.pct);
        if (late) retireInvestAsked = true; else { swingAsks++; swingLast = age; }
        let pick = ie.def;
        if (interactive) {
          const v = yield { kind: "event", age, event: ie, ctx, lead: leadOf() };
          const i = typeof v === "number" ? v : typeof v === "object" && v ? v.i : ie.def;
          if (ie.options[i]) pick = i;
        }
        if (late) {
          if (pick === 0) { investMix = {}; investIdx = 0; investWay = INVEST_WAYS[0].label; }
          else if (pick === 1) { investMix = Object.fromEntries(Object.entries(investMix).map(([k, x]) => [k, x / 2])); investWay = `${investWay}(절반으로 줄임)`; }
        } else if (pick !== investIdx) { investMix = MIXES[pick] ?? {}; investIdx = pick; investWay = INVEST_WAYS[pick].label; }
        story.splice(decAt++, 0, { text: ie.options[pick].line, tone: "plain", id: ie.id, tags: ["돈"] });
        if (interactive) yield { kind: "result", age, line: story[decAt - 1] };
      }
    }
    // 어린 시절 "키우고 싶어요" 카드(early_want_dog)에서 키우기로 했으면 이듬해부터 종류와 이름을 정하는 같은 카드가 나온다(2026-11-19 8차 N1). 20세 전이라 돈은 들지 않는다
    const childPet = ss.mem.has("early_pet_yes") && !ss.mem.has("fm_pet") && age >= 10 && age < 20 && status !== "military" && askAllowed(age) && !soon;
    if (childPet || (!ss.mem.has("fm_pet") && petAsks < 2 && age >= Math.max(22, petNextAge) && age <= 65 && status !== "military" && askAllowed(age) && !soon && root.fork("pet" + age).chance(P.petAsk))) {
      if (!childPet) petAsks++;
      markAsk(age, false); // 반려동물 카드를 묻는 해에는 다른 카드가 겹치지 않는다
      // 어린 시절 입양의 기본 종류는 강아지(8차 D1). 자동으로 굴릴 때도 같다
      const defK = childPet ? 0 : root.fork("petk").pickWeighted([0, 1, 2, 3, 4], speciesWeights());
      let pick = defK;
      let nm = cast.반려;
      if (interactive) {
        const v = yield { kind: "event", age, event: petEvent(age, defK, cast.반려, childPet), ctx, lead: leadOf() };
        const i = typeof v === "number" ? v : typeof v === "object" && v ? v.i : defK;
        if (i >= 0 && i <= 5) pick = i;
        if (typeof v === "object" && v) nm = cleanPetName(v.name) ?? nm;
      }
      if (pick < PET_KINDS.length) {
        const k = PET_KINDS[pick];
        petKind = k;
        cast.반려 = nm;
        meet("{반려}", age);
        ss.mem.set("fm_pet", age); ss.mem.set(KIND_MEM[k], age); ss.mem.delete("pet_gone");
        const life = petLifespan(k);
        petLeaveAt = age + Math.max(2, Math.round(life * (0.8 + 0.4 * root.fork("petl" + age).next())));
        petMidAt = petLeaveAt - age >= 3 ? age + 1 + ((seed + age) % Math.min(4, petLeaveAt - age - 1)) : -1;
        petGoneKind = null;
        const pa = PET_ADOPT[k];
        story.splice(decAt++, 0, { text: fill(pa[(seed + age) % pa.length], sctx), tone: "good", id: "fm_pet_adopt", tags: ["가족", "반려동물"], fx: sr(shapeFx({ mind: 3, bond: 1 })) });
        if (interactive) yield { kind: "result", age, line: story[decAt - 1] };
      } else {
        petNextAge = age + 4;
        const o = petEvent(age, defK, nm).options[PET_KINDS.length];
        story.splice(decAt++, 0, { text: o.line, tone: o.tone, id: "pet_plan", tags: ["가족", "반려동물"], fx: sr(shapeFx(o.fx)) });
        if (interactive) yield { kind: "result", age, line: story[decAt - 1] };
      }
    }
    const canAsk: boolean = askAllowed(age) && !soon;
    const eligible: LifeEvent[] = canAsk ? EVENTS.filter((e) => (status !== "military" || e.id === "military_year") && (askN.get(e.id) ?? 0) < askMax(e.id) && topicOk(e.id, age) && e.when(ctx) && (ss.last.get(e.id) === undefined || age - ss.last.get(e.id)! >= (e.cooldown ?? 3)) && recentTag(ss, e.tags ?? [], age) < 2) : [];
    let ev: LifeEvent | null = null;
    const evW = (e: LifeEvent) => (e.id === "burnout" && st.mind < P.mindLow ? e.p * P.mindLowBurnout : e.p); // 행복이 아주 낮으면 번아웃 카드가 잦다(D4)
    if (eligible.length > 0 && rv.chance(Math.min(0.6, eligible.reduce((a, e) => a + evW(e), 0)))) ev = rv.pickWeighted(eligible, eligible.map(evW));
    // 이야기 선택(진짜 선택지가 있는 L2·L3): 기본 선택은 상태 4개와 기억 태그뿐이라 자동 인생(통계)에 영향이 없다. 직접 고른 선택만 돈·처지(out)를 바꾼다
    // 일자리를 잃기 한 해 전에 3분의 2는 전조 카드(소문 또는 감봉 제안)가 온다. 나머지는 갑자기 온다(2026-11-17 5차, 비율은 D)
    const warnId: string | null = canAsk && status === "job" && job && groupOf(job.industry) !== "public" && !bridge && age >= 29 && layoffAt(age + 1) && root.fork("warn" + age).chance(2 / 3) ? (age >= 40 && age <= 58 && root.fork("warnk" + age).chance(0.4) ? "pay_cut" : "job_rumor") : null;
    if (warnId && (askN.get(warnId) ?? 0) < askMax(warnId)) ev = EVENTS.find((e) => e.id === warnId) ?? ev;
    let cd = canAsk ? pickChoice(rs, sctx, ss, LIFE_CHOICES) : null;
    if (cd && cd.id === "sx_hire" && shopLeft < 3) cd = null; // 곧 문 닫을 가게에서 사람을 뽑는 모순을 막는다
    if (cd && cd.at === undefined && ((askN.get(cd.id) ?? 0) >= askMax(cd.id) || !topicOk(cd.id, age))) cd = null;
    // 한 해 한 장: 정해진 나이의 선택 > 이어지는 이야기 > 해마다 오는 사건 > 작은 선택. 밀린 것은 다음 해로(이어지는 이야기는 남겨 두고, 정해진 나이의 선택은 pickChoice가 2해까지 미룬다)
    const fpWaits = arcs.some((x) => x.id === "first_pay" && x.due <= age); // 첫 월급 선택이 밀려 있으면 정해진 나이 카드도 한 해 양보한다(늦게 취직한 사람은 결혼, 집 카드에 계속 밀렸다)
    // 아이마다 여덟에서 열한 살 사이에 꿈 카드를 한 번은 묻는다(가족 깊이 M3: 1%만 보던 것). 큰 카드 뒤 쉬는 햇수 대신 두 해만 쉬고, 정해진 나이 카드가 있는 해는 양보한다
    const dreamKid: KidLife | undefined = dieAt < 0 && age - lastAsk >= 2 && !soon && !fpWaits && status !== "military" && (cd === null || cd.at === undefined)
      ? kidLives.find((k, i) => live(i) && k.answer === undefined && age - births[i]!.age >= 8 && age - births[i]!.age <= 11) : undefined;
    const dreamCard = dreamKid ? LIFE_CHOICES.find((c) => c.id === "kq_dream") : undefined;
    if (dreamKid && dreamCard) { sctx.focus = { name: dreamKid.name, dream: dreamKid.dream }; cd = dreamCard; }
    // 막내가 한두 해 뒤 결혼하면 날짜를 잡는 카드를 한 번 묻는다(가족 깊이 M: 결혼 이정표 창이 한두 해라 작은 선택 추첨으로는 거의 안 나왔다)
    const wedDef = LIFE_CHOICES.find((c) => c.id === "l3_c_kid_wedding");
    const wedCard = !dreamCard && canAsk && !fpWaits && kin?.wedSoon && wedDef && !ss.last.has(wedDef.id) && (cd === null || cd.at === undefined) && age >= wedDef.ages[0] && age <= wedDef.ages[1] && sctx.kidAge !== null && sctx.kidAge >= 24 && sctx.kidAge <= 40 ? wedDef : undefined;
    if (wedCard) cd = wedCard;
    const gateCard = !dreamCard && !wedCard && canAsk && !fpWaits && (cd === null || cd.at === undefined)
      ? gated.find((x) => age >= x.due && age <= x.d.ages[1] && !ss.last.has(x.d.id) && choiceFits(x.d, sctx, ss))?.d : undefined;
    if (gateCard) cd = gateCard;
    const useCd = cd !== null && !fpWaits && (cd === dreamCard || cd === wedCard || cd.at !== undefined || !((ev && !(status === "military" && ev.id === "military_year")) || arcs.some((x) => x.due <= age))); // 군 복무 중에는 군대 선택이 일반 군 생활 사건(military_year)보다 먼저다(2026-11-11)
    if (!useCd) cd = null;
    // 연금 카드는 65세가 되는 해에 나온다(2026-11-16 15차: 은퇴한 다음 해에만 나와 86세에 뜨던 것). 아직 일하고 있어도 나온다. 진단 뒤 마지막 해들에는 묻지 않는다
    // 같은 해에 이미 다른 카드(결혼, 집, 은퇴 등)를 물었으면 한 해 한 장 규칙대로 다음 해로 미룬다
    if (age === PENSION_AGE && dieAt < 0 && owner && houseValue > 0) pushArc(age + 3, "housing_pension"); // 집이 있으면 연금 카드 뒤에 주택연금도 묻는다
    if (age === PENSION_AGE && dieAt < 0 && lastAsk !== age) { cd = null; ev = pensionEvent(pensionOf(paidYears), paidYears); }
    else if (age === PENSION_AGE && dieAt < 0) { pushArc(age + 2, "pension_start"); }
    else if (cd === null) {
      // 첫 월급 선택은 쉬는 햇수에 걸리지 않고, 다른 이어지는 이야기보다 먼저 온다(9차 N5: 큰 카드 뒤 쉬는 동안 3년 기한이 지나 한 번도 안 뜨던 것)
      const fp = arcs.findIndex((x) => x.id === "first_pay" && x.due <= age);
      const due: number = (canAsk || (fp >= 0 && lastAsk < age - 1 && !soon)) && status !== "military" ? (fp >= 0 ? fp : arcs.findIndex((x) => x.due <= age)) : -1;
      if (due >= 0) { ev = ARC_EVENTS[arcs[due].id]; arcs.splice(due, 1); }
      if (ev?.id === "home_loan") ev = homeLoanEvent(loan, bank, P.loanRate); // 선택지에 대출과 통장 숫자를 붙인다(2026-11-17 E)
      if (ev && (ev.body + ev.options.map((o) => o.line).join("")).includes("{")) ev = { ...ev, title: fill(ev.title, sctx), body: fill(ev.body, sctx), options: ev.options.map((o) => ({ ...o, label: fill(o.label, sctx), line: fill(o.line, sctx), ...(o.alt ? { alt: o.alt.map((x) => fill(x, sctx)) } : {}) })) }; // 아이 이름을 부르는 이어지는 이야기(가족 깊이 S2)
    } else ev = null;
    if (ev) {
      markAsk(age, ev.major);
      askN.set(ev.id, (askN.get(ev.id) ?? 0) + 1);
      topicMark(ev.id, age);
      let pick: number = ev.def;
      let r: { pct: number; ok: boolean } | undefined;
      let offer: { job: Job; body: string } | undefined; // 이직 제안이 온 회사(직접 고른 판에서만)
      if (interactive) {
        // 조건(when)이 맞는 선택지만 보인다. 화면이 돌려주는 번호는 보인 목록의 번호라 원래 번호로 되돌린다
        const avail = ev.options.map((_, i) => i).filter((i) => !ev!.options[i].when || ev!.options[i].when!(ctx));
        let asked = withPct({ ...ev, options: avail.map((i) => ev!.options[i]) });
        if (ev.id === "pay_cut") {
          // 줄어드는 월급 숫자를 보인다(2026-11-17 5차). 선택지 번호는 job_cards.ts의 순서(거절, 수락, 조건 요구)
          const li = rows[rows.length - 1]?.income ?? 0, n0 = netMonthly(li);
          const cut = (m: number) => `세후 월급 ${formatMan(n0)} → 약 ${formatMan(netMonthly(Math.round(li * m)))}(3년간)`;
          asked = { ...asked, options: asked.options.map((o, k) => ({ ...o, desc: k === 1 ? `${cut(0.9)}. ${o.desc}` : k === 2 ? `${cut(0.95)}. ${o.desc}` : `월급은 ${formatMan(n0)} 그대로입니다. ${o.desc}` })) };
        }
        if (ev.id === "job_offer" && job) offer = makeJobOffer(root.fork(`joboffer${age}`), seed, job);
        const v = yield { kind: "event", age, event: age < 20 ? noCash(asked) : offer ? { ...asked, body: offer.body } : asked, ctx, lead: leadOf() };
        if (typeof v === "number" && avail[v] !== undefined) pick = avail[v];
        const pct = asked.options[avail.indexOf(pick)].pct;
        if (pct !== undefined) r = roll(pct); // 확률이 붙은 선택: 보인 확률 그대로 굴린다
      }
      const o = ev.options[pick];
      record(ss, ev.id, ev.tags ?? [], age);
      if (r && !r.ok && o.chance) {
        // 실패: 그 선택의 결과(효과·소득 변화·이어지는 이야기)는 없고 실패 줄만 남는다
        story.splice(decAt++, 0, { text: o.chance.fail.line, tone: "bad", note: ev.note?.(ctx), id: ev.id, tags: ev.tags, fx: sr(o.chance.fail.fx, 1), roll: r });
        if (interactive) yield { kind: "result", age, line: story[decAt - 1] };
      } else {
        const evShown = sr(shapeFx(o.fx)); // 2026-11-05 사용자: 배수 없이 +3 −2 +1처럼
        const cash = age < 20 ? undefined : o.cash;
        if (cash) bank += cash;
        if (ev.id === "home_loan" && cash) loan = Math.max(0, loan + cash); // 앞당겨 갚은 만큼 대출이 줄고, 해마다 갚는 원리금은 그대로라 더 일찍 끝난다
        if (pick !== ev.def) applyOut(o.out, age);
        if (ev.id === "pay_cut" && pick === 0) refusedCutAt = age;
        if (ev.id === "housing_pension" && pick === 1 && houseValue > 0) { housingPension = Math.round((Math.min(houseValue, 90000) / 10000) * HOUSING_PENSION(age)) * 12; } // 연금 가입: 집은 그대로 살고(담보), 죽을 때까지 매달 받는다
        if (ev.id === "pension_start" && pick === 1) oldWorkUntil = Math.min(75, age + 5); // 노인 일자리(월 활동비)로 몇 해 번다
        if (ev.id === "promotion" && (pick === 0 || o.label === PROMO_SHORT_LABEL)) careerYears = nextRankYears(careerYears); // 승진을 받으면 직급이 실제로 오른다
        let moveLine = "";
        if (ev.id === "newlywed_home" && pick > 0 && age >= 20) {
          // 신혼집을 옮기면 이사비가 들고 집값이 달라진다(2026-11-17 5차 7번): 부모님 동네(비교적 싼 곳) 0.9배, 직장 가까운 곳(비싼 곳) 1.1배, 게임 가정 D. 차액은 대출이나 통장에서 맞춘다
          const f = pick === 1 || pick === 3 ? 0.9 : 1.1;
          bank -= MOVE_COST;
          moveLine = `이사비와 중개 비용으로 ${formatMan(MOVE_COST)}을 썼습니다.`;
          if (houseValue > 0) {
            const nv = Math.round(houseValue * f), d = nv - houseValue, oldLoan = loan;
            if (d > 0) loan += d; else { const pay = Math.min(loan, -d); loan -= pay; bank += -d - pay; }
            if (oldLoan > 0) loanAnnual = Math.round(loanAnnual * (loan / oldLoan));
            moveLine += ` 살던 집(${formatMan(houseValue)})을 팔고 ${formatMan(nv)}짜리 집으로 옮겼습니다. ${d > 0 ? `모자라는 ${formatMan(d)}은 대출로 맞췄습니다.` : loan > 0 ? `남은 ${formatMan(-d)}은 대출을 갚는 데 썼습니다.` : `남은 ${formatMan(-d)}은 통장에 넣었습니다.`} 대출 잔액은 ${formatMan(loan)}입니다.`;
            houseValue = nv;
          } else if (jeonse > 0) {
            const nj = Math.round(jeonse * f), d = nj - jeonse;
            bank -= d; jeonse = nj;
            moveLine += ` 전세 보증금이 ${formatMan(nj)}이 되었습니다.`;
          }
        }
        if (ev.id === "first_pay") { investMix = MIXES[pick] ?? {}; investIdx = pick; investWay = INVEST_WAYS[pick]?.label ?? investWay; }
        if (ev.major && age >= 21) recalls.push({ at: age, label: o.label, bank });
        const next = ev.followUp?.(pick);
        if (next) pushArc(age + next.after, next.id);
        const nth = evN.get(ev.id) ?? 0;
        evN.set(ev.id, nth + 1);
        const moved: Job | undefined = offer && pick === 0 ? offer.job : undefined;
        const sev: StoryLine[] = [];
        if (moved) {
          severancePay(age, sev);
          // 이직 제안으로 옮긴 회사의 직업: 지금 직업이 그 업종에도 있으면 그대로, 아니면 그 업종에서 새로 고른다
          const cur = occOf(job?.occ);
          moved.occ = cur && cur.g.includes(groupOf(moved.industry)) ? cur.id : pickOcc(root.fork("occoffer" + age), groupOf(moved.industry), eduNow, sido, sex).id;
          job = moved;
        } // 새 직장으로 옮기면 상단 회사 이름도 바뀐다. 다니던 곳의 퇴직금을 받는다
        if (o.chance?.move && status === "job") tenure = 0; // 이직에 성공하면 새 회사 근속은 0부터(직급을 정하는 경력 햇수는 이어진다)
        story.splice(decAt++, 0, { text: moved ? `새 직장 ${moved.name}에 첫 출근을 했습니다. ${moved.industry}, ${moved.size} 규모의 일터입니다.${income > 0 ? ` 세후 월급은 약 ${formatMan(netMonthly(income))}에서 ${formatMan(netMonthly(Math.round(income * 1.05)))}이 됩니다.` : ""} ${bossLine(moved, age)}` : optLine(o, nth), tone: o.tone, note: ev.note?.(ctx), id: ev.id, tags: ev.tags, fx: evShown, cash, roll: r });
        for (const x of sev) story.splice(decAt++, 0, x);
        if (moveLine) story.splice(decAt++, 0, { text: moveLine, tone: "plain", id: "move_home", tags: ["돈", "집"] });
        if (interactive) yield { kind: "result", age, line: story[decAt - 1] };
        if (CHECKUP_IDS.has(ev.id)) {
          // 정밀검사를 받으면 병 이름과 치료 길이 그 자리에서 드러난다. 미루면 숨은 병으로 남는다(같은 병이 선택과 무관하게 정해져 있다)
          const hr = onCheckup(dz, drawFinding(root.fork(`health${age}`), age, sex), pick === 0, pick === 1 && ev.options.length === 3, age, income);
          dz = hr.dz;
          if (hr.cash) bank += hr.cash;
          for (const l of hr.lines) {
            story.splice(decAt++, 0, { text: l.text, tone: l.tone, id: ev.id, tags: ev.tags, cash: l.cash, fx: l.tone === "bad" ? sr({ health: -3, mind: -3 }) : undefined });
            if (interactive) yield { kind: "result", age, line: story[decAt - 1] };
          }
        }
      }
    }
    if (cd) {
      markAsk(age, cd.major);
      askN.set(cd.id, (askN.get(cd.id) ?? 0) + 1);
      topicMark(cd.id, age);
      const ce = compileChoice(cd, sctx);
      let pick = ce.def;
      let r: { pct: number; ok: boolean } | undefined;
      if (interactive) {
        const asked = withPct(ce);
        const v = yield { kind: "event", age, event: age < 20 ? noCash(asked) : asked, ctx, lead: leadOf() };
        if (typeof v === "number" && ce.options[v]) pick = v;
        const pct = asked.options[pick].pct;
        if (pct !== undefined) r = roll(pct);
      }
      const o = cd.options[pick];
      if (cd === dreamCard && dreamKid) { dreamKid.answer = pick; dreamKid.askedAt = age; } // 대답은 아이의 길을 바꾸지 않는다. 첫 일자리 해의 되돌아봄 말투만 바꾼다
      const help = cd.heavy ? helpFor(cd.tags, age) : cd.help ? HELP[cd.help] : undefined;
      if (cd.major) ss.lastMajor = age;
      if (r && !r.ok && o.chance) {
        // 실패: 돈·기억·나중 일 없이 실패 줄만 남는다
        record(ss, cd.id, cd.tags, age);
        story.splice(decAt++, 0, { text: fill(o.chance.fail.line, sctx), tone: "bad", note: ce.note?.(ctx), id: cd.id, tags: cd.tags, fx: sr(o.chance.fail.fx, 1), roll: r, help });
        if (interactive) yield { kind: "result", age, line: story[decAt - 1] };
      } else {
        const chShown = sr(shapeFx(o.fx));
        record(ss, cd.id, cd.tags, age, o.mem);
        meet(o.line, age);
        const cash = age < 20 ? undefined : optCash(o, sctx);
        if (cash) bank += cash;
        applyOut(o.out, age);
        if (cd.major && age >= 21) recalls.push({ at: age, label: o.label, bank });
        if (o.chance?.move && status === "job") tenure = 0; // 이직에 성공하면 새 회사 근속은 0부터
        if (o.later) laters.push({ due: age + o.later.after, id: `${cd.id}_later`, tags: cd.tags.filter((t) => DOMAINS.includes(t)), from: `${age}세에 고른 ${cd.title}에서 이어진 일`, ...o.later, ...(sctx.focus ? { line: fill(o.later.line, sctx) } : {}) }); // 아이 하나를 두고 물은 카드는 그 아이 이름으로 미리 채운다
        story.splice(decAt++, 0, { text: ce.options[pick].line, tone: o.tone, note: ce.note?.(ctx), id: cd.id, tags: cd.tags, fx: chShown, cash, roll: r, help });
        if (interactive) yield { kind: "result", age, line: story[decAt - 1] };
      }
    }
    delete sctx.focus;
    // ── 연애 카드(2026-11-17 C, D3): 혼자이고 사귀는 사람이 없을 때 정해 둔 나이에 한 장. 다른 카드가 나온 해면 두 해까지 미룬다 ──
    // 한 해의 카드를 다 물은 뒤에 와서, 다른 카드가 없는 해에만 나오고 다른 카드의 차례(쉬는 햇수)를 바꾸지 않는다
    while (loveI < loveAt.length && age > (loveAt[loveI] <= 40 ? Math.min(40, loveAt[loveI] + 2) : loveAt[loveI] + 2)) loveI++; // 20~40세 카드는 마흔을 넘겨 밀리지 않는다
    if (loveI < loveAt.length && age >= loveAt[loveI] && marital !== "married" && !loverP && age > loveRest && age - loveLast >= 2 && !events.includes("이혼") && !events.includes("사별") && status !== "military" && dieAt < 0 && lastAsk !== age && age >= 20) {
      const fated = loveAt[loveI] === fateAt && marital === "single" && marryAge === fateMarry;
      loveI++;
      loveLast = age;
      const past = people.filter((x) => x.rel === "연인" && x.end !== undefined && x.why === "헤어짐");
      let kind: LoveKind;
      if (age > 40) kind = marital === "single" ? "late" : "again";
      else if (ss.mem.has("fm_met")) kind = "chance"; // 이야기 줄에서 이미 마주친 사람
      else { const ks: LoveKind[] = ["match", "chance", ...(status === "job" ? ["office" as const] : []), "old"]; kind = ks[rl.int(0, ks.length - 1)]; }
      const old = kind === "old" && past.length > 0 ? past[rl.int(0, past.length - 1)] : null;
      const who = old ?? fitGap(prospect ?? newPerson(age, marital !== "single"), age, marital !== "single" ? 8 : 5);
      if (!old) prospect = null;
      const scenes: string[] = [];
      if ((kind === "match" || kind === "chance") && met.has("친구") && age >= 26 && age <= 36) scenes.push(`${cast.친구}의 결혼식에서`);
      if ((kind === "match" || kind === "office") && newJob) scenes.push("새 직장에 들어간 해,");
      if ((kind === "match" || kind === "old") && age >= 28 && age <= 40) scenes.push("동창회 소식을 들은 주에");
      const scene = scenes.length > 0 && rl.chance(0.6) ? scenes[rl.int(0, scenes.length - 1)] : "";
      const by = met.has("친구") ? cast.친구 : "아는 사람";
      const prev = old ? `${nativeAge(old.since)}에 만나다 헤어진` : "학창 시절 같은 반이던";
      const le = loveEvent(kind, { name: who.name.slice(1), age: age + who.gap, job: who.job, trait: who.trait }, scene, fated ? 0 : 1, by, prev);
      let pick = le.def;
      if (interactive) {
        const v = yield { kind: "event", age, event: le, ctx, lead: leadOf() };
        const i = typeof v === "number" ? v : typeof v === "object" && v ? v.i : le.def;
        if (i === 0 || i === 1) pick = i;
      }
      const o = le.options[pick];
      // 9차 N2: 이어지지 않는 만남은 "사귀기 시작했습니다" 줄을 내지 않고 한 줄로 끝낸다(앞 줄에서 사귄다고 해 놓고 바로 뒤에 헤어지던 모순). 한 인생에 두 번까지만, 다음 카드는 다섯 해 뒤
      const miss = pick === 0 && !fated && !old && loveMiss < 2 && !rl.chance(P.loveSuccess);
      if (!miss) story.splice(decAt++, 0, { text: o.line, tone: o.tone, id: "love_card", tags: ["사람", "연애"], fx: sr(shapeFx(o.fx)) });
      if (miss) {
        // 고른 만남이 이어지지 않는 경우(6차 C4): 소개팅이 늘 성사되지는 않는다. 두 해 뒤 새 인연 카드가 한 장 더 온다
        story.splice(decAt++, 0, { text: `${who.name.slice(1)} 씨와는 두 번 만나고 연락이 뜸해졌습니다. 서로 맞지 않았던 것뿐입니다.`, tone: "plain", id: "love_miss", tags: ["사람", "연애"], fx: sr({ mind: -1 }) });
        loveMiss++;
        for (let j = loveAt.length - 1; j >= loveI; j--) if (loveAt[j] < age + 4) loveAt.splice(j, 1); // 이미 잡힌 가까운 카드도 네 해 안에는 오지 않게
        loveAt.splice(loveI, 0, age + 5);
        loveAt.sort((a, b) => a - b);
      } else if (pick === 0) {
        if (old) { old.end = undefined; old.why = undefined; old.since = age; }
        else { who.since = age; people.push(who); }
        loverP = who;
        cast.연인 = who.name.slice(1);
        ss.mem.set("dating", age); ss.mem.set("steady", age);
        if (!fated) { chosen = true; marryAge = age + rl.int(P.loveToMarry[0], P.loveToMarry[1]); marryLeft = 2; marryShift = 0; marryGap = 0; }
      } else if (fated) marryAge = Infinity; // 결혼할 운명의 만남을 넘기면 그 결혼은 오지 않는다(다음 카드에서 다시 만날 수 있다)
    }
    // 헤어지거나 정리한 해(fm_end), 또는 만난 지 세 해가 되도록 사귀지 않은 해에는 만남과 연애 기억을 모두 지운다. 다음 소개팅은 새 사람이다
    if (ss.mem.has("fm_end") || (ss.mem.has("fm_met") && !ss.mem.has("dating") && age - (ss.mem.get("fm_met") ?? age) >= 3)) {
      for (const t of ["fm_end", "dating", "fm_met", "fm_prop", "fm_live"]) ss.mem.delete(t);
      if (loverP && marital !== "married") { endLover(age, "헤어짐"); marryAge = Infinity; } // 이야기 선택에서 정리한 만남
      prospect = null;
    }
    if (events.includes("집 장만")) pushArc(age + 2, "home_loan");
    if (events.some((e) => e === "1째 출생")) { pushArc(age + 6, "child_school"); pushArc(age + 27, "child_leave"); }
    if (events.includes("결혼")) { pushArc(age + 1, "newlywed_home"); }
    if (status === "selfemp" && statusSince === age) pushArc(age + 1, "shop_first_year");

    // 시대의 큰 사건(intent/era-events.md): 효과 없는 줄이라 돈과 지문은 그대로다
    story.push(...eraLines(era, { age, status, parents: pars, work: family.parent, story }));
    // 근거 줄이 없는 이정표 줄에 공식 통계 한 줄을 붙인다(content/milestone_notes.ts). 난수를 쓰지 않아 인생 결과는 그대로다
    for (const sl of story) if (sl.note) usedNotes.add(`${sl.note.id}|${sl.note.text}`);
    for (const sl of story) {
      if (sl.note || !sl.id) continue;
      const n = MILESTONE_NOTES[sl.id]?.({ age, sex, text: sl.text });
      if (n && !usedNotes.has(`${n.id}|${n.text}`)) { usedNotes.add(`${n.id}|${n.text}`); sl.note = n; }
    }
    const assets = age < 20 ? 0 : bank + (owner ? houseValue : 0) + jeonse - loan; // 줄을 만들기 직전에 센다(앞에서 센 뒤 통장이 바뀌어 순자산과 어긋나던 것을 고침)
    const row: YearRow = { age, status, marital, children, owner, income, investWay: age >= 20 ? investWay : undefined, assets, bank, houseValue: owner ? houseValue : 0, loan, events, state: st, story, company: job?.name,
      who: { 친구: met.has("친구") ? cast.친구 : undefined, 연인: loverP ? loverP.name.slice(1) : undefined, 반려: met.has("반려") ? cast.반려 : undefined }, edu: age >= 20 && eduNow ? eduLabel(eduNow, status === "college") : undefined, kid, spouse: marital === "married" ? { name: spouseName, age: spouseAge } : undefined,
      annual: income > 0 ? income * 12 : undefined, net: status === "job" && income > 0 ? netMonthly(income) : undefined, tier: status === "job" && job ? tierOf(job.industry, job.size) : undefined, tenure: status === "job" ? tenure : 0, shop: status === "selfemp" ? (shop as ShopRecord | null)?.name : undefined, occ: status === "job" ? job?.occ : undefined, rank: status === "job" && bridge ? "계약직" : status === "job" && income > 0 && job?.type === "임시·일용" && eduNow && eduNow.degree > 0 ? "연구원(계약직)" : status === "job" && income > 0 && job?.type !== "임시·일용" ? (contract ? "계약직" : isExec && careerYears >= 22 ? "임원" : rankOf(careerYears)) : undefined,
      money: age < 20 ? undefined : { earn: led.earn, tax: led.tax, spend: led.spend, interest: led.interest, loanPay: led.loanPay, other: bank - bank0 - ledSaved - investG, change: bank - bank0, invest: investG || undefined, pension: ownPension || undefined, side: ownSide || undefined } };
    row.people = peopleRows(age, status === "job");
    if (mileFx.retire || mileFx.kid) row.mileFx = mileFx;
    if (status === "college" && eduNow && eduNow.degree > 0) row.degree = eduNow.degree as 1 | 2;
    // 사람마다 사이: 그해 이야기 줄 가운데 그 사람을 부른 줄의 관계 효과만 그 사람에게 간다(ties.ts)
    if (spouseName !== tieSpouse) { delete tieMap["배우자"]; tieSpouse = spouseName; }
    const tieP: TiePerson[] = [
      ...(age < parLeave[0] ? [{ key: "엄마", name: "" }] : []), ...(age < parLeave[1] ? [{ key: "아빠", name: "" }] : []),
      ...(marital === "married" && spouseName ? [{ key: "배우자", name: spouseName.slice(1) }] : []),
      ...births.map((b) => ({ key: "kid:" + b.name.slice(1), name: b.name.slice(1) })),
      ...(family.order > 1 ? [{ key: "sib:" + family.elderName, name: family.elderName }] : []),
      ...(family.youngerAt !== null && family.youngerAt <= age ? [{ key: "sib:" + family.youngerName, name: family.youngerName }] : []),
    ];
    tieMap = moveTies(tieMap, story, tieP, st.bond);
    if (tieP.length) row.ties = Object.fromEntries(tieP.map((x) => [x.key, tieMap[x.key]!]));
    rows.push(row);
    if (interactive) {
      const nm = new Set<string>([family.elderName, family.youngerName, spouseName.slice(1), ...births.map((b) => b.name.slice(1)), spouseName, ...births.map((b) => b.name), ...people.map((x) => x.name), ...bosses.map((b) => b.name)]); // 성까지 붙은 이름도 굵게(2026-11-17 5차)
      for (const r of CAST_ROLES) if (met.has(r) && cast[r] && !/ (팀장|과장|실장|부장|사장님)$/.test(cast[r])) nm.add(cast[r].replace(/ 선배$/, ""));
      for (const r of ["연인", "배우자", "첫째", "막내"] as const) if (cast[r]) nm.add(cast[r]!);
      yield { kind: "year", row, life: { region, sex, names: [...nm].filter((x) => x.length >= 2) } };
    }
  }

  const grands = kidLives.flatMap((k, i) => {
    const b = births[i]!;
    return k.grand && k.grandAge !== null && (b.diedAt === undefined || b.diedAt > k.grandAge) && b.age + k.grandAge <= deathAge ? [{ name: k.grand.name, parent: k.name, bornAt: b.age + k.grandAge }] : [];
  });
  return { seed, region: birth.region, sido: birth.sido, sex, quintile, deathAge, cause, ...(grands.length ? { grands } : {}), deathLines: drawDeathLines(cause, deathAge, root.fork("deathscene"), dxAt >= 0), rows, marriages, divorces, births, job: job ?? lastJob, shops, finalState: st, family, moves, finalRegion: region, edu: eduNow, cast: CAST_ROLES.filter((r) => met.has(r)).map((r) => ({ role: r, name: r === "상사" && rosterBoss ? rosterBoss : cast[r], first: met.get(r)![0], last: met.get(r)![1] })), ...(grown ? { grown } : {}), ...(petKind ? { pet: petKind } : {}), ...(custom ? { custom } : {}) };
}

/** 20세 전 선택지에서 돈 칩을 지운다 */
const noCash = <E extends { options: { cash?: number }[] }>(e: E): E => ({ ...e, options: e.options.map((o) => ({ ...o, cash: undefined })) });
const MIL_MONTHS = 18;
/** 군 복무 n년 차(1, 2)에 받는 봉급 합계(만 원). 이병 2개월, 일병 6개월, 상병 6개월, 병장 4개월(육군 18개월), military.pay.monthly */
function milPayOf(year: number): number {
  const r = Object.fromEntries(dist("military.pay.monthly").map((d) => [d.label, d.value]));
  return year <= 1 ? 2 * r["이병"] + 6 * r["일병"] + 4 * r["상병"] : 2 * r["상병"] + 4 * r["병장"];
}

/** 입대 전에 진로를 고르면 그 준비는 전역한 뒤에 시작한다 */
const TRACK_LATER: Record<number, string> = {
  2: "전역하고 나면 대기업 공채에 도전하기로 마음먹었습니다.",
  3: "전역하고 나면 공무원 시험을 준비하기로 마음먹었습니다.",
  4: "전역하고 나면 자격증 공부를 시작하기로 마음먹었습니다.",
  5: "전역하고 나면 하고 싶은 일에 매달려 보기로 마음먹었습니다.",
};
const PRE_MIL = [
  "입영 통지서를 기다리며 동네 편의점에서 야간 아르바이트를 했습니다.",
  "입대 전까지 물류센터에서 상하차 아르바이트를 했습니다. 첫 주는 온몸이 쑤셨습니다.",
  "입대를 앞두고 고깃집 서빙 아르바이트를 했습니다. 손님 없는 시간엔 사장님과 군대 이야기를 했습니다.",
];
// 회사 이름은 업종과 규모에 맞춰 지어낸다(2026-11-15 E, workplace.ts): 대기업은 패러디 이름, 작은 일터는 동네 가게 같은 이름
const companyName = workplaceName;

/** 이직 제안(2026-11-06): 어떤 회사에서 왔는지 지어낸다. 월급 5%는 선택의 결과(events.ts OUT.job_offer)와 같은 값이다. 전용 줄기라 다른 줄기에 영향이 없다 */
function makeJobOffer(r: Rng, seed: number, cur: Job): { job: Job; body: string } {
  const ind = r.pickWeighted(INDUSTRY, INDUSTRY.map((d) => d.value));
  const size = r.pickWeighted(SIZE, SIZE.map((d) => d.value));
  let name = companyName(seed + 31, ind.label, size.label);
  for (let k = 1; name === cur.name && k < 12; k++) name = companyName(seed + 31 + k, ind.label, size.label);
  const up = SIZE.findIndex((d) => d.label === size.label) - SIZE.findIndex((d) => d.label === cur.size);
  const pts = up > 0
    ? ["회사가 지금보다 커서 복지와 안정성이 낫다고 합니다. 대신 일이 정해진 틀대로 돈다는 말도 있습니다.", "규모가 더 큰 회사라 교육과 복지가 탄탄하다고 합니다. 대신 내 몫이 작아질 수 있습니다.", "더 큰 회사라 경력에 이름이 남는다고 합니다. 대신 경쟁이 센 곳입니다."]
    : up < 0
      ? ["회사는 더 작지만 맡는 일이 넓고 결정이 빠르다고 합니다. 대신 복지는 지금보다 얇습니다.", "작은 회사라 처음부터 끝까지 내가 맡는 일이 많다고 합니다. 대신 쉬는 날이 불규칙합니다.", "규모는 작아도 분위기가 가족 같다고 합니다. 대신 회사가 흔들릴 수도 있습니다."]
      : ["하는 일은 비슷하고 출퇴근이 짧아진다고 합니다. 대신 새 사람들과 처음부터 다시 맞춰야 합니다.", "규모는 비슷하지만 일하는 방식이 더 자유롭다고 합니다. 대신 지금 쌓은 신뢰는 내려놓아야 합니다.", "규모는 비슷하고 팀 분위기가 좋다고 합니다. 대신 지금 동료들과는 멀어집니다."];
  const body = `${name}(${ind.label}, ${size.label} 규모)에서 연락이 왔습니다. 월급은 지금보다 약 5% 높게 제안한다고 합니다. ${pts[r.int(0, 2)]}`;
  return { job: { name, industry: ind.label, size: size.label, type: "상용", pct: { industry: ind.value, size: size.value, type: 100 - (TEMP.get(size.label) ?? 14.6) } }, body };
}

/** 결혼 두 해 전, 아직 사귀는 사람이 없을 때 만남 장면 */
const DATE_START = [
  "친구 소개로 만난 사람과 사귀기 시작했습니다. 첫 만남에서 좋아하는 떡볶이집이 같아 한참 웃었습니다.",
  "회사 근처 독서 모임에서 만난 사람과 사귀기 시작했습니다. 모임이 끝나면 둘이 따로 남아 이야기를 했습니다.",
  "대학 동기 결혼식에서 다시 만난 동창과 사귀기 시작했습니다. 그날 뒤풀이 자리에서 연락처를 주고받았습니다.",
];
