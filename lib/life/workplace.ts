// 일터 이름, 상사, 첫날 장면(2026-11-15, intent/career-money-realism.md 제안 D, E).
// 회사 이름은 모두 지어낸 것이다. 300인 이상은 실제 이름을 한두 글자 비튼 패러디(2026-11-03 사용자 결정, companies.ts),
// 그 아래 규모와 공공, 비영리는 흔한 낱말을 섞어 지어낸 이름이다. 실제 회사의 평판이나 사건은 말하지 않는다.
// 난수는 쓰지 않고 씨앗값으로만 고른다(다른 굴림에 영향이 없다).
import { createRng } from "../engine/rng";
import { bigCompanyName } from "./companies";

const pickBy = <T,>(a: readonly T[], n: number): T => a[((n % a.length) + a.length) % a.length];
const hash = (seed: number, salt: number) => (Math.imul(seed + salt * 7919, 2654435761) >>> 0);

/** 업종(통계 라벨)을 이름 풀의 묶음으로 */
type Group = "mfg" | "it" | "fin" | "retail" | "build" | "logi" | "food" | "pro" | "biz" | "public" | "edu" | "health" | "art" | "svc" | "agri";
export function groupOf(industry: string): Group {
  if (industry.includes("제조")) return "mfg";
  if (industry.includes("정보통신")) return "it";
  if (industry.includes("금융")) return "fin";
  if (industry.includes("도매")) return "retail";
  if (industry.includes("건설")) return "build";
  if (industry.includes("운수")) return "logi";
  if (industry.includes("숙박")) return "food";
  if (industry.includes("전문")) return "pro";
  if (industry.includes("사업시설")) return "biz";
  if (industry.includes("공공")) return "public";
  if (industry.includes("교육")) return "edu";
  if (industry.includes("보건")) return "health";
  if (industry.includes("예술")) return "art";
  if (industry.includes("농업")) return "agri";
  return "svc";
}

// 300인 이상인데 companies.ts에 풀이 없는 업종: 공기업, 큰 병원, 대학, 큰 단체(패러디 또는 지어낸 이름)
const BIG_EXTRA: Partial<Record<Group, string[]>> = {
  public: ["한국전럭공사", "한국수자언공사", "한국도러공사", "한국토치주택공사", "국민연굼공단", "국민견강보험공단", "근로복지공탄", "한국가수공사", "인천국재공항공사", "한국철두공사", "한국농어촌공샤", "한국전기안전공샤"],
  health: ["서울대학교벙원", "세브란쓰병원", "삼승서울병원", "서울아싼병원", "가톨릭성모병언", "고려대안암병언", "국립중앙의료언", "분당서울대벙원"],
  edu: ["연새대학교", "고러대학교", "서강대하교", "성균간대학교", "한양대하교", "경희대하교", "부싼대학교", "경북대하교", "전남대하교", "충남대하교"],
  art: ["씨지이엔엠", "에스앰엔터테인먼트", "와이쥐엔터테인먼트", "재이와이피", "롯대월드", "에버렌드"],
  biz: ["에스운", "캡쓰", "삼승웰스토리", "현데그린푸드", "씨지프레시웨이"],
  agri: ["눙협경제지주", "하린", "동운산업", "사조산엽"],
  svc: ["대한상공회의서", "한국무역협외", "대한적십짜사", "한국소비자언"],
};

// 50~299인(중견)과 5~49인(중소)이 함께 쓰는 지어낸 앞말. 실제 회사와 겹치지 않게 흔하지 않은 말
const HEAD = ["새솔", "가람", "해온", "다올", "누림", "한결", "보람찬", "늘봄", "솔빛", "푸른들", "하랑", "온새미", "미르", "벼리", "가온", "나래", "다솜", "라온", "마루", "바름", "아띠", "예그리", "윤슬", "이든", "초아", "한울", "희나", "그루", "도담", "빛찬", "산들", "시나브로", "아름", "에움", "참빛", "큰들", "단비", "든솔", "모람", "열매"];
const MID_TAIL: Record<Group, string[]> = {
  mfg: ["정밀", "테크", "화학", "금속", "산업", "전자부품", "기계", "식품"],
  it: ["소프트", "랩스", "데이터", "시스템즈", "네트웍스", "게임즈"],
  fin: ["저축은행", "캐피탈", "손해사정", "자산운용", "보험서비스"],
  retail: ["유통", "상사", "리테일", "무역", "커머스"],
  build: ["건설", "엔지니어링", "종합건설", "건축", "토건"],
  logi: ["로지스", "물류", "운수", "해운", "익스프레스"],
  food: ["푸드", "외식", "에프앤비", "호텔", "리조트"],
  pro: ["기술연구소", "디자인", "컨설팅", "설계", "회계법인"],
  biz: ["시큐리티", "인력개발", "환경", "시설관리", "렌탈"],
  public: ["시설관리공단", "도시공사", "문화재단", "복지재단"],
  edu: ["학원", "에듀", "교육", "어학원"],
  health: ["요양병원", "의료재단", "복지관", "재활병원"],
  art: ["엔터", "스튜디오", "스포츠", "레저"],
  svc: ["서비스", "협회", "모터스", "클린"],
  agri: ["농산", "영농조합", "수산", "축산"],
};
// 5인 미만: 동네 가게와 작은 사무실
const SHOP_TAIL: Record<Group, string[]> = {
  mfg: ["공업사", "정밀", "철공소", "인쇄소"],
  it: ["디자인 스튜디오", "웹 제작소", "영상 스튜디오"],
  fin: ["보험대리점", "세무회계", "공인중개사사무소"],
  retail: ["상회", "마트", "문구", "슈퍼"],
  build: ["인테리어", "설비", "타일", "전기"],
  logi: ["용달", "퀵서비스", "택배 대리점"],
  food: ["식당", "분식", "국밥", "치킨", "카페"],
  pro: ["세무사무소", "설계사무소", "법무사사무소"],
  biz: ["청소 대행", "경비 용역", "인력사무소"],
  public: ["행정복지센터", "주민센터"],
  edu: ["학원", "공부방", "피아노 학원", "태권도장"],
  health: ["의원", "치과", "약국", "한의원", "요양원"],
  art: ["헬스장", "필라테스", "PC방", "노래방"],
  svc: ["세탁소", "미용실", "카센터", "수선집"],
  agri: ["농원", "과수원", "양식장"],
};

/** 회사 이름: 300인 이상은 패러디 대기업(또는 공기업, 대학병원 등), 50~299인은 중견, 5~49인은 (주)중소, 5인 미만은 동네 가게 */
export function workplaceName(seed: number, industry: string, size: string): string {
  const g = groupOf(industry);
  const h = hash(seed, industry.length);
  if (size === "300인 이상") {
    const big = bigCompanyName(seed, industry);
    if (big) return big;
    const ex = BIG_EXTRA[g];
    if (ex) return pickBy(ex, h);
  }
  const head = pickBy(HEAD, h);
  if (size === "5인 미만") return `${head} ${pickBy(SHOP_TAIL[g], h >>> 8)}`;
  const tail = pickBy(MID_TAIL[g], h >>> 8);
  if (g === "public" || g === "health" || g === "edu") return `${head}${tail}`;
  return size === "300인 이상" || size === "50~299인" ? `${head}${tail}` : `(주)${head}${tail}`;
}

/** 이 일터가 어느 무리인지 한 낱말(머리줄, 통지서용) */
export function tierOf(industry: string, size: string): string {
  const g = groupOf(industry);
  if (g === "public") return size === "300인 이상" ? "공기업" : "공공기관";
  if ((g === "health" || g === "edu") && size === "300인 이상") return g === "health" ? "큰 병원" : "대학";
  return size === "300인 이상" ? "대기업" : size === "50~299인" ? "중견기업" : size === "5~49인" ? "중소기업" : "동네 일터";
}

// ── 상사(입사, 이직 때 한 줄). 이름은 지어낸 흔한 이름 ──
const BOSS_SUR = ["김", "이", "박", "최", "정", "강", "조", "윤", "장", "임", "한", "오", "서", "신", "권"];
const BOSS_GIVEN = ["성민", "재훈", "준호", "동현", "민수", "상우", "현석", "정훈", "지영", "수진", "은정", "미영", "혜진", "선영", "영준", "진우"];
const QUIRK = [
  "회의는 짧게 끝내지만 보고서는 꼼꼼히 고칩니다.",
  "점심은 늘 같은 국밥집이고, 메뉴를 묻지 않습니다.",
  "칭찬은 아끼지만 휴가는 군말 없이 내줍니다.",
  "퇴근 무렵에 일을 건네는 버릇이 있습니다.",
  "말수는 적지만 아래 사람 실수는 먼저 막아 줍니다.",
  "메신저 답은 빠르고 주말에는 연락하지 않습니다.",
  "숫자에는 밝은데 표정으로는 속을 알 수 없습니다.",
  "회식을 좋아해 금요일 저녁이 자주 비지 않습니다.",
  "새 방식을 좋아해 일하는 도구가 자주 바뀝니다.",
  "옛 방식을 고집해 결재 서류가 아직 종이로 돕니다.",
  "윗선 눈치를 많이 봐서 지시가 하루에도 몇 번 바뀝니다.",
  "자기 일처럼 챙겨 주지만 사적인 이야기도 많이 묻습니다.",
];
export interface Boss { name: string; title: string; quirk: string }
/** 상사 한 명(같은 씨앗값과 tag면 항상 같다). 규모에 따라 호칭이 다르다 */
/** avoid: 이 판에서 이미 쓴 이름(성 뺀 이름). 겹치면 목록의 다음 이름으로 넘기고, 고른 이름을 넣는다(2026-11-17 C) */
export function bossOf(seed: number, tag: string, size: string, industry: string, avoid?: Set<string>): Boss {
  const r = createRng(seed).fork("boss-" + tag);
  const sur = r.pickWeighted(BOSS_SUR, BOSS_SUR.map(() => 1));
  let given = r.pickWeighted(BOSS_GIVEN, BOSS_GIVEN.map(() => 1));
  if (avoid) {
    const i = BOSS_GIVEN.indexOf(given);
    for (let k = 1; k < BOSS_GIVEN.length && avoid.has(given); k++) given = BOSS_GIVEN[(i + k) % BOSS_GIVEN.length];
    avoid.add(given);
  }
  const name = sur + given;
  const g = groupOf(industry);
  const title = size === "5인 미만" ? (g === "health" ? "원장" : "사장") : g === "public" ? "과장" : g === "health" ? "수간호사" : size === "5~49인" ? "실장" : "팀장";
  return { name, title, quirk: r.pickWeighted(QUIRK, QUIRK.map(() => 1)) };
}

// ── 첫날 장면(업종마다 3개 이상, 숫자 없음) ──
const FIRST_DAY: Record<Group, string[]> = {
  mfg: ["첫날 받은 건 안전화와 두꺼운 점검 일지였습니다. 기계 소리에 귀가 먹먹했습니다.", "작업복 이름표를 달고 라인을 한 바퀴 돌았습니다. 선배가 손가락 조심하라는 말만 세 번 했습니다.", "첫날은 안전 교육 영상만 종일 봤습니다. 퇴근길에 작업복 냄새가 따라왔습니다."],
  it: ["첫날은 노트북을 받고 개발 환경을 까는 데 하루가 다 갔습니다.", "입사 첫날 받은 계정만 열 개가 넘었습니다. 비밀번호를 적은 쪽지를 몰래 챙겼습니다.", "첫날 사수가 코드 저장소 주소를 알려 주며 아무거나 고쳐 보라고 했습니다."],
  fin: ["첫날 정장 차림으로 영업점 뒤편에서 금고 여닫는 법부터 배웠습니다.", "입사 첫날 받은 상품 설명서가 책 한 권 두께였습니다.", "첫날 창구 옆에 앉아 선배가 손님을 대하는 말투를 종일 들었습니다."],
  retail: ["첫날은 창고에서 재고를 세다 끝났습니다. 바코드 찍는 소리가 꿈에도 들렸습니다.", "명찰을 달고 매장에 서자 손님이 먼저 물건 위치를 물어 왔습니다.", "첫날 진열대를 다시 채우는 법을 배웠습니다. 앞줄을 맞추는 데 손이 많이 갔습니다."],
  build: ["첫날 안전모와 안전화를 받고 새벽 조회에 섰습니다. 체조부터 하고 일을 시작합니다.", "현장 사무실 컨테이너에서 도면 보는 법부터 배웠습니다. 먼지가 책상까지 앉았습니다.", "첫날은 현장을 따라다니며 자재 이름만 외웠습니다. 저녁엔 다리가 풀렸습니다."],
  logi: ["첫날 배차표를 받고 지도 앱을 몇 번이나 다시 켰습니다.", "물류센터 첫날, 컨베이어를 따라 상자가 끝없이 흘러왔습니다.", "첫날 선배 차에 같이 타 노선을 익혔습니다. 엘리베이터 없는 건물이 유난히 많았습니다."],
  food: ["첫날은 칼질 대신 설거지와 재료 손질만 했습니다. 손끝이 쭈글쭈글해졌습니다.", "유니폼을 입고 홀에 서자 주문 받는 말이 입에 잘 붙지 않았습니다.", "첫날 주방 선배가 불 앞에서는 뛰지 말라는 말부터 했습니다."],
  pro: ["첫날 받은 건 회사 양식 파일 묶음이었습니다. 글자 크기까지 정해져 있었습니다.", "첫날 선배가 지난 보고서를 건네며 이대로 한 번 써 보라고 했습니다.", "입사 첫날 고객사 회의에 따라 들어가 받아 적기만 했습니다."],
  biz: ["첫날 근무표와 무전기를 받았습니다. 교대 시간을 몇 번이나 확인했습니다.", "첫날은 건물 열쇠 꾸러미 위치부터 익혔습니다. 비상구가 생각보다 많았습니다.", "첫날 용역 계약서에 서명하고 바로 현장으로 나갔습니다."],
  public: ["첫날 임용장을 받고 자리에 앉자 민원 전화가 먼저 울렸습니다.", "첫날 선배가 업무 편람을 건네며 법 조항부터 찾는 법을 알려 줬습니다.", "첫날 결재 시스템 사용법을 배우고 도장을 새로 팠습니다."],
  edu: ["첫날 교실 앞에 서자 학생들 눈이 일제히 쏠렸습니다. 준비한 말이 반쯤 날아갔습니다.", "첫날 받은 시간표가 빽빽했습니다. 쉬는 시간에도 질문하러 오는 아이가 있었습니다.", "첫날은 수업 대신 출석부와 상담 일지 정리하는 법을 배웠습니다."],
  health: ["첫날 병동을 돌며 인수인계 받는 법부터 익혔습니다. 약 이름이 귀에 들어오지 않았습니다.", "첫날 받은 근무표에 밤 근무가 벌써 들어 있었습니다.", "첫날 선배가 어르신 이름부터 외우라고 했습니다. 손을 잡아 드리는 법도 배웠습니다."],
  art: ["첫날 무대 뒤 장비 창고를 정리하며 케이블 감는 법을 배웠습니다.", "첫날 손님 맞는 인사 연습만 몇 번을 했습니다. 목소리 높이까지 정해져 있었습니다.", "첫날 촬영장에 따라가 종일 서 있었습니다. 끝나니 밤이었습니다."],
  svc: ["첫날 손님 대하는 법을 배우고 가게 문 여는 순서를 적어 뒀습니다.", "첫날 공구 이름을 하나씩 외우며 선배 옆에서 지켜만 봤습니다.", "첫날 단골손님이 새 얼굴이라며 이름부터 물었습니다."],
  agri: ["첫날 장화를 신고 해 뜨기 전에 밭으로 나갔습니다.", "첫날 선배가 날씨 앱부터 깔라고 했습니다. 일이 하늘에 달려 있었습니다.", "첫날은 축사 청소부터 배웠습니다. 냄새에 금방 익숙해졌습니다."],
};
export function firstDayLine(industry: string, n: number): string {
  return pickBy(FIRST_DAY[groupOf(industry)], n);
}
/** 시험용 */
export const FIRST_DAY_LINES = FIRST_DAY;
export const QUIRKS = QUIRK;
