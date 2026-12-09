// 직업 층(2026-12-09, intent/job-diversity.md). 업종과 규모를 뽑은 뒤, 그 업종에서 일하는 직업 하나를 고른다.
// 무게는 지역별고용조사 직업 소분류 취업자 수(work.occupation.count, A). 한 소분류를 게임 직업 여럿이 나눌 때 s(나누는 비율)는 게임 가정(D).
// 학력 조건, 지역 조건, 업종 묶음, 학력에 따른 배수(eduBoost)도 게임 가정(D)이다. 직업 줄은 content/occupation_lines.ts.
// 난수는 받은 rng 하나만 쓴다(simulate.ts가 root.fork로 갈라 넘긴다).
import { dist } from "../engine/data";
import type { Rng } from "../engine/rng";
import type { Edu, Major } from "./edu";
import type { Group } from "./workplace";

/** 한국표준직업분류 대분류 번호(2 전문가 ~ 9 단순노무). 월급 배수와 은퇴 뒤 일자리 무게에 쓴다 */
type Major9 = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
type Need = (e: Edu | null) => boolean;
type Where = (sido: string, sex: "male" | "female") => boolean;
export interface OccDef { id: string; name: string; k: string; s: number; m: Major9; g: readonly Group[]; need?: Need; where?: Where; senior?: boolean; noBridge?: boolean }

const ALL: readonly Group[] = ["mfg", "it", "fin", "retail", "build", "logi", "food", "pro", "biz", "public", "edu", "health", "art", "svc", "agri"];
const univ: Need = (e) => !!e && e.tier !== 4;
const col: Need = (e) => !!e;
// 간호사, 치료사는 전문대(tier 4) 보건 계열에서도 나온다. 게임의 의약 전공은 상위 대학에만 있어 전문대 졸업생을 함께 받는다(D)
const medCol: Need = (e) => !!e && (e.major === "의약" || e.tier === 4);
const maj = (ms: Major[], u = false): Need => (e) => !!e && ms.includes(e.major) && (!u || e.tier !== 4);
const COAST = ["부산", "인천", "울산", "강원", "충남", "전북", "전남", "경북", "경남", "제주"];

const o = (id: string, name: string, k: string, m: Major9, g: readonly Group[], x: Partial<OccDef> = {}): OccDef => ({ id, name, k, s: 1, m, g, ...x });

export const OCCS: readonly OccDef[] = [
  o("sw_dev", "소프트웨어 개발자", "컴퓨터 시스템 및 소프트웨어 전문가", 2, ["it", "fin", "pro", "mfg"], { need: maj(["공학", "자연"]) }),
  o("semi_eng", "반도체 공정 엔지니어", "전기‧전자공학 기술자 및 시험원", 2, ["mfg", "pro"], { need: maj(["공학"]) }),
  o("mech_eng", "기계 설계 엔지니어", "기계‧로봇공학 기술자 및 시험원", 2, ["mfg", "pro"], { need: maj(["공학"]) }),
  o("arch_eng", "건축 현장 기사", "건축‧토목 공학 기술자 및 시험원", 2, ["build", "pro", "public"], { need: maj(["공학"]) }),
  o("doctor", "의사", "의사·한의사 및 치과의사", 2, ["health"], { s: 0.7, need: maj(["의약"], true) }),
  o("kmd", "한의사", "의사·한의사 및 치과의사", 2, ["health"], { s: 0.15, need: maj(["의약"], true) }),
  o("dentist", "치과의사", "의사·한의사 및 치과의사", 2, ["health"], { s: 0.15, need: maj(["의약"], true) }),
  o("pharm", "약사", "약사 및 한약사", 2, ["health"], { need: maj(["의약"], true) }),
  o("nurse", "간호사", "간호사", 2, ["health"], { need: medCol }),
  o("pt", "물리치료사", "치료‧재활사 및 의료기사", 2, ["health"], { s: 0.4, need: medCol }),
  o("nurse_aide", "간호조무사", "기타 보건 전문가 및 관련 종사자", 2, ["health"], { s: 0.6 }),
  o("care", "요양보호사", "요양보호사 및 간병인", 4, ["health"], { senior: true }),
  o("social", "사회복지사", "사회복지 전문가 및 관련 종사자", 2, ["health", "public"], { need: maj(["사회"]) }),
  o("nursery", "어린이집 보육교사", "보육교사", 2, ["health", "edu"], { need: col }),
  o("dietitian", "영양사", "영양사", 2, ["health", "biz", "edu"], { need: maj(["자연", "의약"]) }),
  o("vet", "수의사", "수의사", 2, ["pro", "agri"], { need: maj(["자연", "의약"], true) }),
  o("teacher_e", "초등학교 교사", "학교 교사", 2, ["edu"], { s: 0.35, need: maj(["교육"], true) }),
  o("teacher_s", "중고등학교 교사", "학교 교사", 2, ["edu"], { s: 0.65, need: maj(["교육", "인문", "자연"], true) }),
  o("kinder", "유치원 교사", "유치원 교사", 2, ["edu"], { need: maj(["교육", "사회"]) }),
  o("tutor", "학원 강사", "문리‧기술 및 예능 강사", 2, ["edu"], { senior: true }),
  o("aftercare", "돌봄교실 선생님", "교사 보조 및 아동 돌봄 종사자", 4, ["edu", "health"], { senior: true }),
  o("lawyer", "변호사", "법률 전문가", 2, ["pro"], { need: (e) => univ(e) && e!.degree >= 1 }),
  o("cpa", "회계사", "인사 및 경영 전문가", 2, ["pro", "fin"], { s: 0.5, need: maj(["사회"], true) }),
  o("fund", "펀드매니저", "금융 및 보험 전문가", 2, ["fin"], { need: univ }),
  o("bank", "은행 창구 직원", "금융 사무 종사자", 3, ["fin"], { need: col }),
  o("insur", "보험 설계사", "영업 종사자", 5, ["fin"], { s: 0.4 }),
  o("sales", "영업 사원", "영업 종사자", 5, ["mfg", "retail", "fin", "it"], { s: 0.6 }),
  o("account", "경리 사무원", "회계 및 경리 사무원", 3, ALL, { senior: true }),
  o("admin", "총무 사무원", "총무 사무원 및 대학 행정조교", 3, ALL, { senior: true }),
  o("marketing", "마케팅 담당자", "기획 및 마케팅 사무원", 3, ["mfg", "retail", "it", "art", "pro"]),
  o("md", "상품기획자(MD)", "상품 기획‧홍보 및 조사 전문가", 2, ["retail", "mfg"], { need: col }),
  o("call", "고객센터 상담원", "고객 상담 및 모니터 요원", 3, ["biz", "fin", "it"]),
  o("civil", "공무원", "정부 행정 사무 종사자", 3, ["public"], { noBridge: true }),
  o("police", "경찰관", "경찰‧소방 및 교도 관련 종사자", 4, ["public"], { s: 0.6, noBridge: true }),
  o("fire", "소방관", "경찰‧소방 및 교도 관련 종사자", 4, ["public"], { s: 0.3, noBridge: true }),
  o("guard_pr", "교도관", "경찰‧소방 및 교도 관련 종사자", 4, ["public"], { s: 0.1, noBridge: true }),
  o("postman", "집배원", "배달원", 9, ["public", "logi"], { s: 0.15 }),
  o("courier", "택배 기사", "배달원", 9, ["logi"], { s: 0.45, senior: true }),
  o("rider", "배달 라이더", "배달원", 9, ["logi"], { s: 0.4 }),
  o("taxi", "택시 기사", "자동차 운전원", 8, ["logi"], { s: 0.25, senior: true }),
  o("bus", "버스 기사", "자동차 운전원", 8, ["logi"], { s: 0.25 }),
  o("truck", "화물차 기사", "자동차 운전원", 8, ["logi"], { s: 0.5, senior: true }),
  o("sorter", "물류센터 분류원", "하역‧적재 및 분류 단순 종사자", 9, ["logi"], { senior: true }),
  o("forklift", "지게차 기사", "물품 이동 장비 조작원", 8, ["logi", "mfg", "retail"]),
  o("train", "기관사", "철도‧전동차 기관사 및 관련 종사자", 8, ["logi", "public"], { noBridge: true }),
  o("crew", "객실 승무원", "운송 서비스 종사자", 4, ["logi"], { s: 0.6, need: col }),
  o("cook", "조리사", "조리사", 4, ["food", "biz", "health"], { senior: true }),
  o("barista", "바리스타", "음료 조리 종사자", 4, ["food"]),
  o("server", "홀 서빙 직원", "식음료 서비스 종사자", 4, ["food"]),
  o("kitchen", "주방 보조", "음식 관련 단순 종사자", 9, ["food", "biz"], { senior: true }),
  o("baker", "제빵사", "식품 가공 관련 기능 종사자", 7, ["food", "mfg"], { s: 0.4 }),
  o("assembly", "자동차 조립원", "운송차량 조립원", 8, ["mfg"]),
  o("elec_asm", "전자부품 조립원", "전기‧전자 부품 및 제품 조립원", 8, ["mfg"]),
  o("metal", "선반 기계 조작원", "금속 공작 기계 조작원", 8, ["mfg"]),
  o("factory_help", "생산직 보조", "제조 관련 단순 종사자", 9, ["mfg"], { senior: true }),
  o("carpenter", "목수", "건설 관련 기능 종사자", 7, ["build"], { s: 0.4, senior: true }),
  o("paper", "도배사", "건축 마감 관련 기능 종사자", 7, ["build"], { s: 0.3, senior: true }),
  o("plumber", "배관공", "배관공", 7, ["build"]),
  o("electrician", "전기공", "전기공", 7, ["build"]),
  o("digger", "굴착기 기사", "건설 및 채굴기계 운전원", 8, ["build"]),
  o("site", "건설 현장 일용직", "건설 및 광업 단순 종사자", 9, ["build"], { senior: true }),
  o("store", "매장 판매원", "매장 판매 종사자", 5, ["retail"], { senior: true }),
  o("phone", "휴대폰 판매원", "통신 관련 판매 종사자", 5, ["retail", "it"], { s: 0.5 }),
  o("shelf", "마트 진열원", "판매 관련 단순 종사자", 9, ["retail"], { senior: true }),
  o("realtor", "공인중개사", "감정‧기술 영업 및 중개 관련 종사자", 2, ["svc"], { s: 0.4 }),
  o("security", "보안 요원", "경호 및 보안 관련 종사자", 4, ["biz"]),
  o("aptguard", "아파트 경비원", "건물 관리원", 9, ["biz"], { s: 0.6, senior: true }),
  o("cleaner", "건물 청소원", "청소 관련 종사자", 9, ["biz"], { s: 0.8, senior: true }),
  o("street", "환경미화원", "청소 관련 종사자", 9, ["public", "biz"], { s: 0.1 }),
  o("parking", "주차 관리원", "계기‧자판기 및 주차 관리 종사자", 9, ["biz", "svc"], { senior: true }),
  o("hair", "미용사", "미용 관련 서비스 종사자", 4, ["svc"]),
  o("mechanic", "자동차 정비사", "자동차 정비원", 7, ["svc", "logi"]),
  o("housekeeper", "가사 도우미", "가사 및 육아 도우미", 9, ["svc", "biz"], { senior: true }),
  o("farmer", "농부", "작물 재배 종사자", 6, ["agri"], { senior: true, where: (s) => s !== "서울" }),
  o("livestock", "축산 농장 직원", "축산 및 사육 관련 종사자", 6, ["agri"]),
  o("fisher", "어부", "어업 관련 종사자", 6, ["agri"], { s: 0.9, senior: true, where: (s) => COAST.includes(s) }),
  o("haenyeo", "해녀", "어업 관련 종사자", 6, ["agri"], { s: 0.06, senior: true, where: (s, x) => s === "제주" && x === "female" }),
  o("farmhand", "농장 일꾼", "농림어업 관련 단순 종사자", 9, ["agri"], { senior: true }),
  o("reporter", "기자", "작가 및 언론 관련 전문가", 2, ["it", "art"], { s: 0.5, need: col }),
  o("video", "영상 편집자", "연극‧영화 및 영상 전문가", 2, ["it", "art"]),
  o("designer", "디자이너", "디자이너", 2, ["it", "pro", "art", "mfg"], { need: maj(["예체능"]) }),
  o("trainer", "헬스 트레이너", "스포츠 및 레크리에이션 관련 전문가", 2, ["art"], { s: 0.6 }),
  o("leisure", "놀이공원 직원", "여가 서비스 종사자", 4, ["art"]),
  o("librarian", "사서", "학예사‧사서 및 기록물 관리사", 2, ["public", "edu", "art"], { need: col }),
];

const BY_ID = new Map(OCCS.map((d) => [d.id, d]));
export const occOf = (id: string | undefined): OccDef | undefined => (id ? BY_ID.get(id) : undefined);

const COUNT = new Map(dist("work.occupation.count").map((d) => [d.label, d.value]));
/** 취업자 수(천 명) x 나누는 비율 */
const base = (d: OccDef) => (COUNT.get(d.k) ?? 0) * d.s;
/** 1천 명 가운데 몇 명꼴인지(통지서 한 줄). 전체 취업자 28,960.6천 명(work.occupation.count note) */
export const perThousand = (d: OccDef) => Math.max(1, Math.round((base(d) / 28960.6) * 1000));

// 학력 배수(D): 대학을 다닌 사람은 전문가 쪽으로, 다니지 않은 사람은 그 반대로 기운다
const eduBoost = (m: Major9, e: Edu | null) => (e ? (m === 2 ? 3 : m === 9 ? 0.3 : 1) : m === 2 ? 0.4 : 1);

// 맞춤 배수(D): 업종 묶음을 먼저 뽑고 그 안에서 직업을 고르므로, 취업자 수 비례만으로는 직업마다 빈도가 출처와 어긋난다.
// 시뮬레이션을 6번 되풀이해(700명씩) 게임 속 직업 빈도가 work.occupation.count 비율에 가까워지게 곱한 값(2026-12-09).
// 30은 상한: 농부, 어부, 의사처럼 자영업이 많은 직업은 직장인만 고르는 이 층에서 출처만큼 나오지 않는다
export const OCC_FIT: Record<string, number> = { sw_dev: 0.86, semi_eng: 1.88, mech_eng: 1.53, arch_eng: 7.09, doctor: 30, kmd: 30, dentist: 30, pharm: 30, nurse: 6, pt: 3, nurse_aide: 0.23, care: 0.42, social: 3.83, nursery: 0.41, dietitian: 6.07, vet: 16.22, teacher_e: 30, teacher_s: 9.58, kinder: 6.48, tutor: 0.52, aftercare: 0.56, lawyer: 0.98, cpa: 0.38, fund: 3.22, bank: 6.94, insur: 2.83, sales: 0.4, account: 0.47, admin: 0.47, marketing: 0.27, md: 0.11, call: 0.93, civil: 1.57, police: 2.02, fire: 1.53, guard_pr: 1.73, postman: 5.74, courier: 18.13, rider: 17.29, taxi: 8.6, bus: 12.86, truck: 8.09, sorter: 21.09, forklift: 0.31, train: 7.96, crew: 20.45, cook: 0.33, barista: 0.21, server: 0.19, kitchen: 0.42, baker: 0.14, assembly: 0.21, elec_asm: 0.26, metal: 0.19, factory_help: 0.27, carpenter: 3.13, paper: 6.6, plumber: 4.3, electrician: 4.41, digger: 5.3, site: 6.72, store: 0.27, phone: 0.34, shelf: 0.54, realtor: 0.44, security: 2.99, aptguard: 5.51, cleaner: 3.5, street: 2.46, parking: 3.01, hair: 1.07, mechanic: 2.22, housekeeper: 30, farmer: 30, livestock: 9.95, fisher: 30, haenyeo: 30, farmhand: 16.97, reporter: 0.47, video: 0.27, designer: 3.68, trainer: 0.69, leisure: 1.5, librarian: 0.46 };

/** 업종 묶음 g에서 직업 하나. 학력과 지역 조건에 맞는 후보가 없으면 조건을 풀어 그 묶음 전체에서 고른다 */
export function pickOcc(rng: Rng, g: Group, e: Edu | null, sido: string, sex: "male" | "female"): OccDef {
  const inG = OCCS.filter((d) => d.g.includes(g));
  const ok = inG.filter((d) => (!d.need || d.need(e)) && (!d.where || d.where(sido, sex)));
  const pool = ok.length > 0 ? ok : inG;
  return rng.pickWeighted(pool, pool.map((d) => (base(d) / d.g.length) * eduBoost(d.m, e) * (OCC_FIT[d.id] ?? 1)));
}

// ── 월급 배수: 직업 대분류 월임금총액(work.wage.by_occupation_major, A) ÷ 전직종의 제곱근. 업종 묶음마다 평균이 1이 되게 맞춘다(D)
const WAGE = dist("work.wage.by_occupation_major");
const MAJOR_LABEL: Record<Major9, string> = { 2: "전문가 및 관련 종사자", 3: "사무 종사자", 4: "서비스 종사자", 5: "판매 종사자", 6: "농림어업 숙련 종사자", 7: "기능원 및 관련 기능 종사자", 8: "장치‧기계 조작 및 조립 종사자", 9: "단순노무 종사자" };
const wageOf = (m: Major9) => WAGE.find((d) => d.label === MAJOR_LABEL[m])!.value;
const ALL_WAGE = WAGE.find((d) => d.label === "전직종")!.value;
const rawPay = (d: OccDef) => Math.sqrt(wageOf(d.m) / ALL_WAGE);
const NORM = new Map<Group, number>(ALL.map((g) => {
  const inG = OCCS.filter((d) => d.g.includes(g));
  const w = inG.map((d) => base(d) / d.g.length);
  const sw = w.reduce((a, b) => a + b, 0);
  return [g, inG.reduce((a, d, i) => a + rawPay(d) * w[i], 0) / sw];
}));
export const occPay = (d: OccDef, g: Group) => rawPay(d) / (NORM.get(g) ?? 1);
/** 은퇴 뒤 상관없는 일자리의 월급(만 원): 대분류 월임금총액(천 원)을 만 원으로 */
export const majorWageMan = (d: OccDef) => wageOf(d.m) / 10;

// ── 은퇴 뒤 상관없는 일자리: 65~79세 취업자의 직업 분포(work.senior.job_dist.65_79, A)를 대분류 무게로, 그 안에서는 취업자 수 비례
const SENIOR_DIST = new Map(dist("work.senior.job_dist.65_79").map((d) => [d.label, d.value]));
const seniorLabel = (m: Major9) => (m === 2 ? "관리자 및 전문가" : m === 3 ? "사무 종사자" : m <= 5 ? "서비스 및 판매 종사자" : m === 6 ? "농림어업 숙련 종사자" : m <= 8 ? "기능 및 기계조작 종사자" : "단순노무 종사자");
export function pickSeniorOcc(rng: Rng, sido: string, sex: "male" | "female", not?: string): OccDef {
  const pool = OCCS.filter((d) => d.senior && d.id !== not && (!d.where || d.where(sido, sex)));
  const sum = new Map<string, number>();
  for (const d of pool) sum.set(seniorLabel(d.m), (sum.get(seniorLabel(d.m)) ?? 0) + base(d));
  return rng.pickWeighted(pool, pool.map((d) => ((SENIOR_DIST.get(seniorLabel(d.m)) ?? 0) * base(d)) / sum.get(seniorLabel(d.m))!));
}
