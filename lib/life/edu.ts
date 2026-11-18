// 수능, 대학, 학과, 대학원(2026-11-06 사용자 결정). 통계가 있는 숫자는 data/edu.json의 id를 주석에 적었고, 없는 것은 "가정(D)"이라고 적었다.
// 기본 인생(비대화형)은 소득 배율의 로그 평균이 0이 되게 맞춰 기존 임금 통계를 해치지 않는다.
import { QUINTILE_Z } from "./params";
import type { LifeEvent } from "./events";
import type { ChanceSpec } from "./chance";

/** 0 SKY, 1 인서울, 2 수도권, 3 지방대, 4 전문대 */
export type Tier = 0 | 1 | 2 | 3 | 4;
export const TIER_NAME = ["SKY", "인서울", "수도권", "지방대", "전문대"] as const;
export const MAJORS = ["인문", "사회", "공학", "자연", "의약", "예체능", "교육"] as const;
export type Major = (typeof MAJORS)[number];
/** 0 학사, 1 석사, 2 박사 */
export type Degree = 0 | 1 | 2;
export const DEGREE_NAME = ["학사", "석사", "박사"] as const;

export interface Edu { tier: Tier; major: Major; degree: Degree }

// ── 수능 점수대: 역량, 가정 형편, 그날의 운으로 만든 z값을 분위로 자른다.
// 학교 유형 비중은 대학 입학자 기준 edu.univ.freshmen_region.dist(2024, C: 서울 23.9%, 경기+인천 17.6%, 비수도권 58.5%), SKY는 edu.univ.sky.share(4%, D, 서울 안에 들어감),
// 전문대는 edu.univ.enrolled_type.dist(21%, D: 재적 기준 대체). 전체 입학자 중 SKY 3.2%, 인서울 15.7%, 수도권 13.9%, 지방 46.2%, 전문대 21.0%.
const CUT = [1.858, 0.882, 0.446, -0.806];
export function bandOf(z: number): Tier {
  return (z >= CUT[0] ? 0 : z >= CUT[1] ? 1 : z >= CUT[2] ? 2 : z >= CUT[3] ? 3 : 4) as Tier;
}
export function csatZ(skill: number, quintile: number, noise: number): number {
  const sk = Math.max(-2.5, Math.min(2.5, (skill - 50) / 10));
  return 0.45 * sk + 0.25 * QUINTILE_Z[quintile - 1] + Math.sqrt(1 - 0.45 ** 2 - 0.25 ** 2) * noise;
}

/** 소신 지원: 한 단계 위 대학에 도전한다(고를 때 보이는 확률) */
export const CSAT_CHANCE: ChanceSpec = { base: 35, min: 15, max: 60, bar: "skill", wealth: true, fail: { line: "합격자 발표 날 소신 지원한 학교는 떨어졌습니다. 한 단계 낮은 학교의 합격 문자를 한참 들여다보았습니다.", fx: { mind: -3 } } };

export function csatEvent(band: Tier, def: number): LifeEvent {
  const near = ["최상위권", "상위권", "중상위권", "중위권", "하위권"][band];
  return {
    id: "csat", major: true, title: "수능을 볼까요?", p: 0, when: () => true, layer: "L3",
    body: `고등학교 마지막 해를 앞두고 있습니다. 이듬해 수능을 볼지 정할 때입니다. 모의고사 성적은 ${near}(${TIER_NAME[band]} 안팎)입니다. 보지 않고 일자리를 알아볼 수도 있습니다.`,
    options: [
      { label: "수능을 본다: 한 단계 위 대학에 소신 지원한다", line: "수능을 보고 한 단계 위 대학에 소신 지원하기로 했습니다.", tone: "plain", fx: { skill: 3, mind: -2 }, chance: CSAT_CHANCE },
      { label: "수능을 본다: 점수에 맞춰 안정 지원한다", line: "수능을 보고 점수에 맞춰 안정적으로 지원하기로 했습니다.", tone: "plain", fx: { skill: 2, mind: -1 } },
      { label: "수능은 보지 않고 일자리를 알아본다", line: "수능은 보지 않고 일찍 일을 시작하기로 했습니다.", tone: "plain", fx: { mind: 1 } },
    ], def,
  };
}

/** 계열별로 많이 가는 길(대략적인 안내, 확률이 아님. 2026-11-18 7차 5번) */
const MAJOR_JOBS: Record<Major, string> = {
  인문: "출판, 교육, 공공기관, 일반 사무직으로 많이 갑니다.",
  사회: "금융, 일반 사무직, 공공기관, 영업과 관리직으로 많이 갑니다.",
  공학: "제조업과 정보통신 회사의 기술직과 연구직으로 많이 갑니다.",
  자연: "연구소, 제조업, 교육, 정보통신 쪽으로 많이 갑니다.",
  의약: "의사, 약사, 간호사 같은 면허직과 보건 분야로 많이 갑니다.",
  예체능: "디자인, 공연과 체육, 교육, 프리랜서로 많이 갑니다.",
  교육: "학교와 학원 같은 교육 분야로 많이 갑니다.",
};

export function majorEvent(tier: Tier, offered: Major[], def: number): LifeEvent {
  return {
    id: "major", major: true, title: "어느 학과로 갈까요?", p: 0, when: () => true, layer: "L3",
    body: `${TIER_NAME[tier]} 대학의 학과를 정할 차례입니다. 졸업한 뒤의 일자리와 월급이 학과마다 조금씩 다릅니다.`,
    options: offered.map((m) => ({ label: m === "의약" ? "의약" : `${m} 계열`, line: m === "의약" ? "의약 학과에 들어갔습니다." : `${m} 계열 학과에 들어갔습니다.`, tone: "plain" as const, fx: { skill: 2, mind: -1 }, desc: MAJOR_JOBS[m] })),
    def,
  };
}

// 전문대(junior)는 대학원 갈림길이 없지만, 졸업하면 바로 일자리 줄로 넘어가지 않고 "바로 취업 / 공채 준비"를 직접 고르게 한다(2026-11-06 사용자: 졸업했는데 선택 없이 갑자기 취업함)
// 박사(stage 2)를 마칠 때도 같은 카드를 띄운다(2026-11-18 사용자: 박사 과정 중 집을 사자 선택 없이 합격통지서가 옴). 더 갈 학위가 없어 대학원 선택지는 없다
export function gradEvent(stage: 0 | 1 | 2, major: Major, canBigCo: boolean, junior = false): LifeEvent {
  const next = stage === 0 ? "석사" : "박사";
  const options: LifeEvent["options"] = [
    { label: "바로 취업한다", line: stage === 0 ? "졸업과 함께 일자리를 구하기로 했습니다." : "학위를 마치고 일자리를 구하기로 했습니다.", tone: "plain", fx: { mind: 1 } },
    ...(junior || stage === 2 ? [] : [{ label: `대학원에 간다(${next} 과정)`, line: `${next} 과정에 들어가 공부를 더 하기로 했습니다.`, tone: "plain" as const, fx: { skill: 3, mind: -2 } }]),
  ];
  if (canBigCo) options.push({ label: "대기업 공채를 준비한다", line: "졸업하고 한 해 동안 대기업 공채를 준비하기로 했습니다.", tone: "plain", fx: { skill: 3, mind: -2 } });
  return {
    id: "grad", major: true, title: stage === 0 ? "졸업이 다가옵니다" : stage === 1 ? "석사 졸업이 다가옵니다" : "박사 졸업이 다가옵니다", p: 0, when: () => true, layer: "L3",
    body: junior
      ? `${major} 계열 졸업을 앞두고 갈림길에 섰습니다. 바로 일자리를 구할 수도, 한 해 더 공채를 준비할 수도 있습니다.`
      : stage === 0
      ? `${major} 계열 졸업을 앞두고 갈림길에 섰습니다. 학위가 높을수록 들어가는 회사와 월급이 달라지지만, 일을 시작하는 때는 늦어집니다.`
      : stage === 2
      ? "박사 졸업을 앞두고 갈림길에 섰습니다. 바로 일자리를 구할 수도, 한 해 더 대기업이나 연구소 공채를 준비할 수도 있습니다."
      : "석사 졸업을 앞두고 갈림길에 섰습니다. 박사까지 하면 4년을 더 공부하지만 연구직과 큰 회사의 문이 넓어집니다.",
    options, def: 0,
  };
}

// ── 학과 뽑기 가중치(가정). 의약은 SKY와 인서울에서만 ──
const MAJOR_W: Record<Major, number> = { 인문: 14, 사회: 22, 공학: 28, 자연: 11, 의약: 5, 예체능: 10, 교육: 10 };
export const offeredMajors = (tier: Tier): Major[] => MAJORS.filter((m) => m !== "의약" || tier <= 1);
export const majorWeights = (ms: Major[]) => ms.map((m) => MAJOR_W[m]);

// ── 대학원 계획(가정): 학사 졸업생 가운데 석사 약 10%, 석사 가운데 박사 약 12%. 전문대와 의약은 대학원 갈림길이 없다 ──
const MASTER_P: Record<Major, number> = { 인문: 0.08, 사회: 0.07, 공학: 0.2, 자연: 0.2, 의약: 0, 예체능: 0.05, 교육: 0.1 };
export const masterChance = (tier: Tier, major: Major) => (tier === 4 ? 0 : MASTER_P[major] * (tier === 0 ? 2 : tier === 1 ? 1.3 : 1));
export const PHD_CHANCE = 0.12;
export const studyYears = (tier: Tier, major: Major) => (tier === 4 ? 2 : major === "의약" ? 6 : 4);

// ── 소득 배율과 대기업 가중치. 정규화 상수는 비대화형 판의 로그 평균과 대기업 비율이 0, 통계 그대로가 되게 맞춘 값이다 ──
// 전문대 0.88은 25~29세 임금 비율(고졸 1.0 / 전문대 1.05 / 대졸 1.19, 전문대/대졸 = 0.88)에 맞춘 값이다. 전 연령 표의 0.856(2024, C: 전문대졸 269.3 / 대졸 314.6)은 전문대 남자가 21~22세에 입대해 취업이 늦어지는 효과가 겹쳐 쓰지 않는다. 4년제 안의 학교 유형별 차이(SKY 1.4 등)는 통계가 없어 가정(D)이다.
const TIER_INC = [1.4, 1.18, 1.03, 0.92, 0.88];
const MAJOR_INC: Record<Major, number> = { 인문: 0.94, 사회: 1, 공학: 1.1, 자연: 1, 의약: 1.55, 예체능: 0.88, 교육: 0.98 };
const NONE_INC = 0.8;
// 학위 배율: 석사 1.33은 edu.wage.index.by_degree(OECD 2023, C: 대졸 132.5 / 대학원졸 176.3)의 비율, 박사는 edu.wage.monthly.by_degree의 박사/석사(653.2/496.2 = 1.32)를 곱한 값. 졸업 직후 취업자 소득이라 의약과 연구직으로 치우친 값이다.
const DEG_INC = [1, 1.33, 1.75];
export const EDU_INC_NORM = 1.047;
export function eduIncome(e: Edu | null): number {
  if (!e) return NONE_INC * EDU_INC_NORM;
  return TIER_INC[e.tier] * MAJOR_INC[e.major] * DEG_INC[e.degree] * EDU_INC_NORM;
}
// 학력별 대기업 입사 가중치는 직접 통계가 없어 D 등급 가정이다. 대기업 종사자 학력 구성(edu.bigco.worker_edu_mix: 고졸 18.9, 전문대 12.3, 대졸 54.7, 대학원 12.5)에 맞춰 조정했다.
const TIER_BIG = [4, 2.5, 1.5, 1, 0.55];
const NONE_BIG = 0.55;
const DEG_BIG = [1, 1.4, 1.8];
export const EDU_BIG_NORM = 0.88;
export function eduBig(e: Edu | null): number {
  if (!e) return NONE_BIG * EDU_BIG_NORM;
  return TIER_BIG[e.tier] * DEG_BIG[e.degree] * EDU_BIG_NORM;
}

/** 결과 화면과 공유 카드용 최종 학력 한 줄: 고졸 / 전문대 졸업 / SKY 학사 / 인서울 석사 */
export const eduSummary = (e: Edu | null): string => (!e ? "고졸" : e.tier === 4 ? "전문대 졸업" : `${TIER_NAME[e.tier]} ${DEGREE_NAME[e.degree]}`);

export const eduLabel = (e: Edu, inSchool: boolean): string => `${TIER_NAME[e.tier]} ${e.major} ${DEGREE_NAME[e.degree]}${inSchool ? "과정" : ""}`;

// ── 이야기 줄(변주 3개 이상). 친구, 선배, 교수 이름은 지어낸 흔한 이름 ──
const FRIEND = ["민재", "서연", "지훈", "하윤", "도현", "수빈", "예린", "준서"];
const pickBy = <T,>(a: T[], n: number) => a[((n % a.length) + a.length) % a.length];
const fr = (n: number) => pickBy(FRIEND, n);

export function csatLine(band: Tier, ok: "none" | "sat", n: number): string {
  if (ok === "none") return pickBy(["수능 날 아침, 교실에는 책상이 몇 개 비어 있었습니다. 저는 그날 면접 보러 가는 버스를 탔습니다.", `${fr(n)}은 수능장으로 가고, 저는 이력서를 들고 다른 방향의 버스를 탔습니다.`, "수능 날에 일하는 곳 사장님께 전화를 걸어 다음 주부터 나가겠다고 말했습니다."], n);
  const L: string[][] = [
    ["수능 성적표가 나왔습니다. 몇 번을 다시 봐도 최상위권이었습니다. 담임 선생님이 교무실에서 한참 악수를 해 주셨습니다.", `성적표를 받은 날, ${fr(n)}이 교문 앞에서 소리를 질렀습니다. 저도 같이 질렀습니다.`, "수능 가채점 점수가 맞아떨어졌습니다. 엄마는 말없이 미역국을 한 번 더 데웠습니다."],
    ["수능 성적표가 나왔습니다. 인서울 상위권을 노려 볼 만한 점수였습니다. 입학 원서 칸을 앞에 두고 한참 계산했습니다.", `성적표를 보고 ${fr(n)}이 서울 쪽 학교 이름을 줄줄이 읊었습니다. 저는 나란히 앉아 고개만 끄덕였습니다.`, "가채점 점수가 모의고사와 거의 같았습니다. 서울 학교 몇 곳이 후보에 올랐습니다."],
    ["수능 성적표가 나왔습니다. 수도권 학교 가운데서 고르게 되었습니다. 입학처 설명회에 가서 팸플릿을 한 아름 받아 왔습니다.", `점수를 맞춰 보니 ${fr(n)}과 같은 학교권이었습니다. 같이 원서를 쓰자며 웃었습니다.`, "수능 성적표를 식탁에 펴 놓고 아빠와 지원할 학교를 하나씩 지웠습니다."],
    ["수능 성적표가 나왔습니다. 생각보다 낮았지만 집에서 다닐 만한 지방 학교가 후보에 올랐습니다.", `수능이 끝난 날 ${fr(n)}과 분식집에서 떡볶이를 먹었습니다. 점수 이야기는 서로 하지 않았습니다.`, "성적표를 받고 하루 동안 말이 없었습니다. 다음 날 지방 학교 입학처 전화번호를 찾아 두었습니다."],
    ["수능 성적표가 나왔습니다. 4년제 문턱에는 조금 모자랐고 전문대 학과 몇 곳을 눈여겨보았습니다.", `수능을 마치고 ${fr(n)}이 어깨를 두드렸습니다. 취업률 높은 학과 목록을 같이 찾아 보았습니다.`, "성적표를 접어 주머니에 넣고 전문대 입학 설명회 일정부터 확인했습니다."],
  ];
  return pickBy(L[band], n);
}

export function enterLine(tier: Tier, n: number): string {
  const L: string[][] = [
    ["SKY 대학 입학식 날, 교문 앞에서 가족사진을 몇 장 찍었습니다. 현수막 글씨가 유난히 크게 보였습니다.", `SKY 대학 신입생 환영회에서 ${fr(n)}을 만났습니다. 둘 다 아직 지도를 보며 강의실을 찾는 중이었습니다.`, "SKY 대학에 입학했습니다. 도서관 열람실의 불은 새벽까지 꺼지지 않았습니다."],
    ["서울에 있는 대학에 입학했습니다. 지하철 노선도를 외우는 데 한 학기가 걸렸습니다.", `서울 소재 대학 입학식에서 ${fr(n)}과 옆자리에 앉았습니다. 학식 메뉴 이야기로 금세 말을 텄습니다.`, "인서울 대학에 입학했습니다. 통학 시간만 하루 두 시간이었습니다."],
    ["수도권 대학에 입학했습니다. 집에서 버스를 두 번 갈아타고 통학했습니다.", `수도권 대학 신입생 오리엔테이션에서 ${fr(n)}이 같은 조가 되었습니다. 어색한 율동까지 같이 했습니다.`, "수도권 대학 입학식 날, 선배들이 과 잠바를 나눠 주었습니다."],
    ["지방 대학에 입학했습니다. 학교 앞 하숙집 주인 아주머니가 반찬을 한 통 더 담아 주셨습니다.", `지방 대학 신입생 환영회에서 ${fr(n)}이 같은 과라는 걸 알았습니다. 둘 다 고향이 멀었습니다.`, "지방 대학에 입학했습니다. 캠퍼스 뒷산 벚꽃이 입학식 날 마침 활짝 피어 있었습니다."],
    ["전문대학에 입학했습니다. 실습실에서 처음 장비를 만져 본 날은 손이 떨렸습니다.", `전문대 입학식에서 ${fr(n)}과 같은 실습조가 되었습니다. 졸업하면 바로 현장에 나가자고 서로 말했습니다.`, "전문대학에 입학했습니다. 2년 안에 자격증을 몇 개 따야 하는지 적어 책상 앞에 붙였습니다."],
  ];
  return pickBy(L[tier], n);
}

export function majorLine(m: Major, n: number): string {
  const profs = ["김 교수님", "박 교수님", "이 교수님", "최 교수님"];
  return pickBy([`${m} 계열 첫 전공 수업 시간에 ${pickBy(profs, n)}이 이 학과를 나온 사람들이 어디로 가는지 칠판에 적어 주셨습니다.`, `${m} 계열 과 선배 ${fr(n + 3)}이 학과 생활을 알려 주겠다며 학식에서 밥을 사 주었습니다.`, `${m} 계열 학과 동기들과 첫 MT를 다녀왔습니다. 돌아오는 버스에서 모두 곯아떨어졌습니다.`], n);
}

export function gradLine(kind: "work" | "master" | "phd" | "bigco", n: number): string {
  const L = {
    work: ["졸업식 날 학사모를 던졌습니다. 다음 주부터는 이력서 접수가 시작됩니다.", `졸업식이 끝나고 ${fr(n)}과 학교 앞 고깃집에서 마지막으로 모였습니다. 다들 취업 이야기뿐이었습니다.`, "졸업장을 받아 들고 학과 사무실에 인사하러 갔습니다. 조교님이 취업 소식 기다리겠다고 하셨습니다."],
    master: ["지도교수님 연구실에 들어갔습니다. 첫 달에는 논문 목록을 출력해서 읽는 일이 전부였습니다.", `석사 과정에 들어가 연구실 선배 ${fr(n + 2)}에게 실험 기록법부터 배웠습니다.`, "석사 입학 첫 학기, 연구실에서 새벽까지 불이 켜져 있는 날이 늘었습니다."],
    phd: ["박사 과정에 들어가 학회 발표 일정이 달력에 하나씩 채워졌습니다.", `박사 과정 첫 해, 지도교수님이 ${fr(n + 1)}과 같이 쓸 논문 주제를 던져 주셨습니다.`, "박사 과정에 입학했습니다. 친구들의 청첩장이 하나둘 도착하기 시작했습니다."],
    bigco: ["졸업하고 도서관에서 대기업 공채 기출문제를 풀었습니다. 점심은 늘 삼각김밥이었습니다.", `졸업 뒤 ${fr(n)}과 같은 스터디에 들어가 대기업 면접 질문을 돌아가며 연습했습니다.`, "졸업 후 한 해 동안 대기업 서류를 쓰고 또 썼습니다. 자기소개서 파일 이름만 열 개가 넘었습니다."],
  };
  return pickBy(L[kind], n);
}
