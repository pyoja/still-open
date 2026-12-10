// 해마다 한 번쯤 오는 사건. 작은 선택이며 효과는 상태 4개(건강·마음·역량·관계)에만 미친다.
// 소득·집·결혼 같은 통계로 맞춘 값은 건드리지 않는다(통계 시험을 지키기 위해). 무거운 주제는 장면 없이 자료 줄과 도움받을 곳만 둔다.
import { dist, num, share } from "../engine/data";
import type { Marital, Status } from "./simulate";
import type { Sex } from "./tables";
import type { ChanceSpec } from "./chance";
import { JOB_EVENTS } from "./content/job_cards";
import { assetStats, type Asset } from "./invest";
import { HOME_EVENTS } from "./content/home_cards";
import { formatMan } from "./narrate";

/** 첫 월급 카드 자산 설명: 지난 실제 연도들의 수익률 요약(data/money.json money.return.*, 코스피 A, 나머지 C) */
function assetDesc(a: Exclude<Asset, "deposit">): string {
  const t = assetStats(a);
  const p = (v: number) => `${v >= 0 ? "+" : "−"}${Math.abs(Math.round(v * 1000) / 10)}%`;
  const hist = `지난 ${t.n}년(${t.from}~${t.to}) 연평균 ${p(t.avg)}. 가장 좋았던 ${t.bestYear}년은 ${p(t.best)}, 가장 나빴던 ${t.worstYear}년은 ${p(t.worst)}였고 ${t.n}년 가운데 ${t.down}년은 내렸습니다.`;
  const pro = a === "index" ? "여러 회사에 나눠 담아 한 회사가 무너져도 버팁니다. 신경 쓸 일이 적습니다." : a === "stock" ? "잘 맞히면 지수보다 크게 오를 수 있습니다." : a === "global" ? "세계에서 가장 큰 시장에 걸고, 원화 가치가 떨어지는 때에는 환율이 도움이 됩니다." : "크게 오른 해의 폭이 가장 큽니다.";
  const con = a === "index" ? "시장이 꺾이면 같이 꺾이고 회복까지 몇 해가 걸리기도 합니다." : a === "stock" ? `종목 운이 더해져 흔들림이 큽니다. 한 증권사 고객의 ${num("invest.stock.loss_share")}%가 손실 계좌였습니다.` : a === "global" ? "오른 해에 세금 22%가 붙고, 환율이 오르면 수익이 줄어듭니다." : "반토막 이상 떨어지는 해가 있어 밤잠을 설칠 수 있습니다.";
  return `${hist} 좋은 점: ${pro} 아쉬운 점: ${con} 남는 돈의 절반을 넣습니다.`;
}

export interface States { health: number; mind: number; skill: number; bond: number }
export const STATE_NAME: Record<keyof States, string> = { health: "건강", mind: "행복", skill: "역량", bond: "관계" };

export interface Ctx {
  age: number;
  sex: Sex;
  status: Status;
  marital: Marital;
  children: number;
  owner: boolean;
  sido: string;
  /** 살아 계신 부모님 수(없으면 가리지 않는다) */
  parents?: number;
  /** 가장 어린 자녀의 나이(자녀가 없으면 없음) */
  kidAge?: number;
  /** 공기업, 공공기관 근무자인가(구조조정 사건이 없다, 2026-11-19 10차) */
  pub?: boolean;
  /** 자녀 기록상 손주가 있는가(가족 깊이 M). 없으면 손주 카드가 오지 않는다 */
  grand?: boolean;
}
export const PROMO_SHORT_LABEL = "근무 시간을 줄여 맡는다";
/** 한 인생에 이 사건이 나오는 최대 횟수(기본 2). 같은 일이 되풀이돼 지겹다는 사용자 플레이(2026-11-13)로, 술자리 같은 생활 습관 사건은 한 번만 묻는다 */
export const LIFE_MAX: Record<string, number> = { drinking: 1, exercise: 1, hobby: 1, friends: 1, loneliness: 1, wkc_hoesik: 1, y_c_dinner_second: 1, home_campus: 1, home_alone: 1, home_senior: 1, job_rumor: 1, pay_cut: 1, pay_talk: 3, kq_dream: 6 }; // kq_dream은 아이마다 한 번(가족 깊이 M3)
/** 같은 주제의 사건·선택 묶음: 묶음 안에서 한 인생에 max번, 한 번 물은 뒤 gap해는 다른 것도 묻지 않는다. 건강 검사류(checkup)는 묶지 않아 나이가 들수록 반복된다 */
export const TOPICS: { ids: string[]; max: number; gap: number }[] = [
  { ids: ["drinking", "wkc_hoesik", "y_c_dinner_second"], max: 1, gap: 10 },
  // 집 갈림길은 한 인생에 세 번까지(2026-11-13 사용자: 집 결정이 너무 자주, 엉뚱한 때에 나온다)
  { ids: ["home_campus", "home_alone", "rent_renewal", "home_senior"], max: 3, gap: 4 },
  // 복지관 수업·새 취미 선택이 노년에 되풀이된다는 7차 플레이 23번: 한 인생에 두 번까지
  { ids: ["l3_c_hobby_class", "l3_c_hobby_class_later", "l_hobby_start", "l_hobby_start_later"], max: 2, gap: 6 },
];
/** 선택의 결과(게임 가정). 기본 선택이 아닌 쪽을 고를 때만 적용돼서, 기본으로 굴린 인생은 통계 그대로다. */
export interface Out { kind: "income" | "mort" | "wait" | "seek" | "shop" | "retire" | "family"; mult?: number; years: number }
export interface EventOption { /** 이 조건이 맞는 해에만 선택지로 보인다(없으면 항상) */ when?: (c: Ctx) => boolean; label: string; line: string; /** 같은 선택이 한 인생에 또 나올 때 차례로 쓰는 다른 문장(첫 번째는 line) */ alt?: string[]; tone: "good" | "bad" | "plain"; fx: Partial<States>; /** 통장 변화(만원). 선택지에 숫자로 보인다 */ cash?: number; out?: Out[]; /** 연봉 변화 등을 칩 대신 문장으로 */ desc?: string; /** 선택지 설명에 붙이는 자료 줄(이동 갈림길의 순이동 통계 등) */ hint?: { text: string; id: string };
  /** 게임 속 확률이 붙는 선택(chance.ts). 기본 선택에는 붙이지 않는다 */
  chance?: ChanceSpec;
  /** 화면에 보일 확률(%)·오기 보정 여부 — 엔진이 물을 때 채운다 */
  pct?: number;
  grit?: boolean;
  /** "이직 준비" 보정이 붙었는가 */
  prep?: boolean;
}
export interface LifeEvent {
  id: string;
  title: string;
  body: string;
  /** 조건이 맞는 해에 이 사건이 올 가중치 */
  p: number;
  when: (c: Ctx) => boolean;
  options: EventOption[];
  /** 자동 결정이 고르는 선택 */
  def: number;
  note?: (c: Ctx) => { text: string; id: string };
  /** 이 선택 뒤에 이어지는 이야기: 몇 해 뒤에 어떤 사건이 오는지 */
  followUp?: (pick: number) => { id: string; after: number } | null;
  /** 큰 갈림길이면 true(진로·창업·은퇴·기질 등). 화면이 모달로 띄운다 */
  major?: boolean;
  /** 이야기 층: L2 작은 선택 · L3 중대 결정 · L4 줄기 */
  layer?: "L2" | "L3" | "L4";
  /** 반복 방지에 쓰는 태그(첫 태그는 영역) */
  tags?: string[];
  /** 같은 사건이 다시 나오지 않는 햇수 */
  cooldown?: number;
  /** 이름 입력칸(반려동물 카드). def는 처음 채워 둘 이름, max는 글자 수 */
  nameField?: { label: string; def: string; max: number };
}

const working = (c: Ctx) => c.status === "job" || c.status === "selfemp";
const between = (c: Ctx, lo: number, hi: number) => c.age >= lo && c.age <= hi;
const schoolLevel = (age: number) => (age <= 13 ? "초등학교" : age <= 16 ? "중학교" : "고등학교");
// 초등 입학 카드의 사교육비(6차 C7): 초등 참여 학생의 유형별 월평균(school.tutoring.cost_by_type, 2025년 A)에 6년
const TUTOR_ACADEMY = Math.round(share("school.tutoring.cost_by_type", "학원") * 12 * 6);
const TUTOR_PRIVATE = Math.round(share("school.tutoring.cost_by_type", "개인과외") * 12 * 6);
const TUTOR_WORKBOOK = Math.round(share("school.tutoring.cost_by_type", "방문학습지") * 12 * 6);
const minWage = () => num("events.wage.minimum").toLocaleString("ko-KR");

export const EVENTS: LifeEvent[] = [
  {
    id: "tutoring", title: "학원을 더 보낼까요?", body: "주변 친구들이 학원을 늘리고 있습니다.", p: 0.12,
    when: (c) => between(c, 8, 17),
    options: [
      { label: "학원을 늘린다", line: "동네 수학 학원에 등록해 일주일에 세 번, 학교가 끝나면 학원 버스를 탔습니다.", tone: "plain", fx: { skill: 2, mind: -1 }, desc: "성적은 오르지만 놀 시간이 줄어듭니다." },
      { label: "지금 그대로 둔다", line: "학원을 늘리지 않고 학교가 끝나면 친구들과 놀이터에서 한 시간씩 더 놀았습니다.", tone: "plain", fx: { mind: 2, skill: -1 }, desc: "여유는 지키지만 성적은 제자리일 수 있습니다." },
      { label: "필요한 과목만 골라 보낸다", line: "어려워하는 한 과목만 학원에 보내고 나머지 저녁은 집에서 보냈습니다.", tone: "plain", fx: { skill: 3, mind: -1 }, desc: "부담은 줄지만 나머지 과목은 스스로 챙겨야 합니다." },
    ], def: 1,
    note: (c) => ({ text: `${schoolLevel(c.age)} 학생의 ${share("school.tutoring.participation", schoolLevel(c.age))}%가 사교육을 받습니다`, id: "school.tutoring.participation" }),
  },
  {
    id: "school_hard", title: "학교생활이 힘든 해", body: "친구 관계가 어려운 한 해였습니다. 학교폭력으로 힘들면 117(학교폭력 신고)로, 마음이 힘들면 1388(청소년 상담)로 연락해야 합니다.", p: 0.05,
    when: (c) => between(c, 9, 17),
    options: [
      { label: "믿을 만한 어른에게 말한다", line: "어른에게 어렵게 이야기를 꺼냈습니다.", tone: "good", fx: { bond: 3, mind: -1 }, desc: "짐을 나눌 수 있지만 말을 꺼내기까지 용기가 필요합니다." },
      { label: "혼자 견딘다", line: "혼자 견딘 힘든 해였습니다.", tone: "bad", fx: { skill: 3, mind: -2 }, desc: "스스로 버티는 힘이 생기지만 마음이 더 무거워집니다." },
      { label: "상담 전화에 연락해 본다", line: "청소년 상담 전화에 처음으로 연락해 이야기를 털어놓았습니다.", tone: "good", fx: { mind: 3, bond: -1 }, desc: "이야기할 곳이 생기지만 처음 연락하기가 쉽지 않습니다." },
    ], def: 0,
    note: () => ({ text: `초·중·고 학생 ${num("school.violence.victim_rate.all")}%가 한 해 동안 피해를 겪었다고 답했습니다`, id: "school.violence.victim_rate.all" }),
  },
  {
    id: "part_time", title: "아르바이트를 시작할까요?", body: "용돈과 경험이 필요한 때입니다.", p: 0.15,
    when: (c) => between(c, 18, 25) && (c.status === "college" || c.status === "prep" || c.status === "seeking"),
    options: [
      { label: "시작한다", line: "아르바이트를 시작했습니다.", tone: "good", fx: { skill: 3, mind: -2 }, desc: "돈과 경험이 생기지만 시간과 체력이 줄어듭니다." },
      { label: "공부와 준비에 집중한다", line: "아르바이트 없이 한 해를 보냈습니다.", tone: "plain", fx: { skill: 2, bond: -1 }, desc: "준비는 탄탄해지지만 용돈이 빠듯합니다." },
      { label: "방학에만 짧게 한다", line: "방학 한 달만 단기로 일해 용돈을 벌고, 학기 중에는 학교에 집중했습니다.", tone: "plain", fx: { skill: 2, health: -1 }, desc: "용돈과 공부를 둘 다 챙기지만 방학이 짧아집니다." },
    ], def: 0,
    note: () => ({ text: `최저임금은 시간당 ${minWage()}원입니다`, id: "events.wage.minimum" }),
  },
  {
    id: "exam_prep", title: "시험 준비냐, 일단 취업이냐", body: "합격이 확실하지 않은 길을 더 갈지 정해야 합니다.", p: 0.15,
    when: (c) => between(c, 22, 30) && (c.status === "prep" || c.status === "seeking"),
    options: [
      { label: "시험 준비를 이어 간다", line: "시험 준비를 한 해 더 이어 갔습니다.", tone: "plain", fx: { skill: 4, mind: -3 }, desc: "합격에 가까워질 수 있지만 마음과 시간이 더 듭니다." },
      { label: "일단 일자리를 구한다", line: "눈높이를 낮춰 일자리를 알아봤습니다.", tone: "plain", fx: { mind: 2, skill: -1 }, desc: "수입이 생기지만 준비하던 길에서 멀어집니다." },
      { label: "일하며 틈틈이 준비한다", line: "낮에는 일하고 밤에는 문제집을 펼쳤습니다. 주말이 통째로 사라졌습니다.", tone: "plain", fx: { skill: 3, health: -2 }, desc: "돈은 벌지만 준비 시간과 체력이 줄어듭니다." },
    ], def: 1,
    note: () => ({ text: `졸업 후 첫 일자리까지 평균 ${num("events.first_job.months")}개월이 걸립니다`, id: "events.first_job.months" }),
  },
  {
    id: "overtime", title: "야근이 많은 해", body: "일이 몰려 퇴근이 늦어집니다.", p: 0.1,
    when: (c) => working(c) && between(c, 26, 50),
    options: [
      { label: "버틴다", line: "야근을 버티며 일을 해냈습니다.", tone: "plain", fx: { skill: 5, health: -3, mind: -1 }, desc: "수당과 평가는 오르지만 몸이 상합니다." },
      { label: "선을 긋는다", line: "퇴근 시간을 지키기로 했습니다.", tone: "good", fx: { mind: 2, health: 1, skill: -2 }, desc: "저녁과 건강은 지키지만 성과표에서 한 칸 밀릴 수 있습니다." },
      { label: "일을 동료와 나눈다", line: "몰린 일을 팀원들과 나누고 점심을 같이 먹으며 순서를 정했습니다.", tone: "good", fx: { bond: 3, skill: -2 }, desc: "짐은 가벼워지지만 부탁한 만큼 빚이 남습니다." },
    ], def: 1,
  },
  {
    id: "job_offer", title: "이직 제안이 왔습니다", body: "다른 회사에서 연락이 왔습니다.", p: 0.08,
    when: (c) => c.status === "job" && between(c, 27, 50),
    options: [
      { label: "옮긴다", line: "새 직장으로 옮겼습니다.", tone: "plain", fx: { skill: 4, bond: -3 }, chance: { base: 65, min: 45, max: 85, bar: "skill", move: true, fail: { line: "최종 면접까지 갔지만 떨어져서, 다음 날 아무 일 없던 얼굴로 출근했습니다.", fx: { mind: -2 } } }, desc: "새 환경과 연봉을 얻을 수 있지만 익숙한 사람들과 멀어집니다." },
      { label: "남는다", line: "지금 직장에 남기로 했습니다.", tone: "plain", fx: { bond: 2, skill: -1 }, desc: "익숙한 사람들과 일하지만 연봉은 지금 수준에 머뭅니다." },
      { label: "조건을 협상해 본다", line: "지금 회사에 다른 곳의 제안을 조심스레 꺼내 조건을 협상했습니다. 며칠 뒤 면담 일정이 잡혔습니다.", tone: "plain", fx: { skill: 3, bond: -2 }, desc: "통하면 연봉이 오르지만 서먹해질 수도 있습니다." },
    ], def: 1,
    note: (c) => ({ text: `${c.age < 30 ? "15~29세" : c.age < 40 ? "30~39세" : "40~49세"}의 한 해 이직(일터 이동) 비율은 ${share("work.job_move.rate.by_age", c.age < 30 ? "15-29세" : c.age < 40 ? "30-39세" : "40-49세")}%입니다`, id: "work.job_move.rate.by_age" }),
  },
  {
    id: "promotion", title: "승진 제안", body: "올해 승진 심사에서 이름이 올랐습니다. 책임이 늘고 월급도 늘어납니다. 어떻게 받아들일지 정해야 합니다.", p: 0.06, cooldown: 6,
    when: (c) => c.status === "job" && between(c, 30, 55),
    options: [
      { label: "받는다", line: "새 직함이 적힌 명함 상자가 책상 위에 놓여 첫 장은 가족에게 보여 주었습니다.", alt: ["인사 발표 날 메신저 알림이 쉴 새 없이 울려, 퇴근길 편의점에서 평소보다 좋은 맥주를 샀습니다.", "승진 면담을 마치고 새 자리로 짐을 옮기는데 서랍 정리가 가장 오래 걸렸습니다.", "승진했지만 월급 명세서의 숫자보다 늘어난 회의 일정이 먼저 눈에 들어왔습니다."], tone: "good", fx: { skill: 4, health: -2, mind: -1 }, desc: "연봉이 오르지만 책임과 야근이 늘고 저녁이 줄어듭니다." },
      { label: "한 해 미룬다", line: "승진을 한 해 미루고 지금 맡은 일부터 마무리하기로 했습니다. 다음 인사철까지 책상 서랍에 계획표를 넣어 두었습니다.", tone: "plain", fx: { mind: 2, skill: -1 }, desc: "숨 돌릴 틈은 생기지만 다음 기회가 온다는 보장은 없습니다." },
      { label: "실무 전문가로 남는다", line: "관리 자리 대신 실무 전문가로 남기로 했습니다. 직함은 그대로인데 맡은 일은 더 깊어졌습니다.", tone: "plain", fx: { skill: 3, bond: -2 }, desc: "하던 일을 깊게 하지만 직급 인상이 없어 연봉은 천천히 오릅니다." },
      { when: (c) => c.kidAge !== undefined && c.kidAge <= 8, label: PROMO_SHORT_LABEL, line: "단축 근무를 조건으로 승진을 받아들였습니다. 퇴근 시간은 지켰고 회의 일정은 오전으로 몰렸습니다.", tone: "plain", fx: { bond: 2, skill: -1 }, desc: "저녁은 지키지만 연봉 인상 폭이 줄어듭니다." },
    ], def: 0,
  },
  {
    id: "checkup", title: "건강검진에서 이상 소견", body: "검진 결과표에 정밀검사를 받아 보라는 안내가 나왔습니다. 검사는 하루면 끝나지만 결과에 따라 치료가 길어지고 치료비가 들 수 있습니다.", p: 0.08,
    when: (c) => between(c, 40, 69),
    options: [
      { label: "바로 정밀검사를 받는다", line: "휴가를 내고 검진센터에서 정밀검사를 받았습니다.", tone: "good", fx: { health: 2, mind: -1 }, cash: -100, desc: "검사비와 휴가가 듭니다. 대부분은 이상 없음으로 끝나고, 병이 있으면 일찍 찾습니다." },
      { label: "검사 대신 건강식품과 민간요법으로 버틴다", line: "지인이 권한 건강식품과 민간요법에 기대 보기로 하고 안내문은 서랍에 넣었습니다.", tone: "bad", fx: { mind: 1, health: -1 } },
      { label: "이번 일을 끝낸 뒤 받는다", line: "맡은 일이 끝나는 두 달 뒤로 검사 날짜를 잡고 안내문을 냉장고 문에 붙여 두었습니다.", tone: "plain", fx: { mind: 2, health: -1 }, chance: { base: 75, min: 55, max: 90, bar: "health", fail: { line: "두 달 뒤 받은 검사에서는 처음 안내 때보다 소견이 나빠져 있었습니다. 치료 일정이 길어졌습니다.", fx: { health: -3, mind: -2 } } }, desc: "일은 지키지만 결과를 두 달 늦게 알게 됩니다. 그 사이 소견이 나빠졌을 수도 있습니다." },
    ], def: 0,
    note: () => ({ text: `암은 일찍 찾으면 5년 뒤 살아 있을 확률이 ${share("health.cancer.survival5y_stage", "국한")}%, 다른 장기까지 퍼진 뒤에는 ${share("health.cancer.survival5y_stage", "원격")}%입니다`, id: "health.cancer.survival5y_stage" }),
  },
  {
    id: "checkup_old", title: "검진 결과표에 표시가 늘었습니다", body: "나이가 들면서 검진 결과표에 주의 표시가 늘었습니다. 정밀검사를 권하는 안내가 또 나왔고, 이 나이에는 검사와 치료의 부담도 가볍지 않습니다.", p: 0.1,
    when: (c) => between(c, 70, 88),
    options: [
      { label: "정밀검사를 받는다", line: "누구에게도 알리지 않고 혼자 병원에 가서 정밀검사를 받았습니다.", tone: "good", fx: { health: 2, mind: -1 }, cash: -100, desc: "병이 있어도 일찍 찾아 치료하면 가장 덜 위험합니다." },
      { label: "검사 대신 건강식품과 민간요법으로 버틴다", line: "경로당에서 들은 건강식품을 챙겨 먹기로 하고 안내문은 서랍에 넣었습니다.", tone: "bad", fx: { mind: 1, health: -1 } },
      { label: "이 나이에 굳이 받지 않는다", line: "이 나이에 검사를 받아 무엇하겠느냐며 안내문을 접어 두었습니다.", tone: "bad", fx: { mind: 1, health: -1 } },
    ], def: 0,
    note: () => ({ text: `암은 일찍 찾으면 5년 뒤 살아 있을 확률이 ${share("health.cancer.survival5y_stage", "국한")}%, 다른 장기까지 퍼진 뒤에는 ${share("health.cancer.survival5y_stage", "원격")}%입니다`, id: "health.cancer.survival5y_stage" }),
  },
  // 증상 카드(2026-11-14 죽음의 전조 A): 몸이 먼저 신호를 보낸다. 병원에 가면 정밀검사와 같고, 버티면 숨은 병으로 남는다(health.ts 재사용)
  {
    id: "symptom_cough", title: "기침이 오래 갑니다", body: "감기인 줄 알았던 기침이 몇 주째 멎지 않습니다. 밤에는 기침 때문에 잠을 깨기도 합니다.", p: 0.015,
    when: (c) => between(c, 45, 80),
    options: [
      { label: "병원에 가서 검사를 받는다", line: "반차를 내고 동네 병원에 들렀다가 큰 병원 검사까지 받았습니다.", tone: "plain", fx: { health: 2, mind: -1 } },
      { label: "약국 약과 민간요법으로 버틴다", line: "약국에서 기침약을 사고 도라지청을 타 마시며 버텨 보기로 했습니다.", tone: "bad", fx: { mind: 1, health: -1 } },
      { label: "곧 낫겠지 하고 넘긴다", line: "환절기라 그렇겠거니 하고 마스크를 쓰고 다녔습니다.", tone: "bad", fx: { mind: 1, health: -1 } },
    ], def: 0,
    note: () => ({ text: `암은 일찍 찾으면 5년 뒤 살아 있을 확률이 ${share("health.cancer.survival5y_stage", "국한")}%, 다른 장기까지 퍼진 뒤에는 ${share("health.cancer.survival5y_stage", "원격")}%입니다`, id: "health.cancer.survival5y_stage" }),
  },
  {
    id: "symptom_chest", title: "가슴이 답답합니다", body: "계단을 오르면 가슴이 조이고 숨이 찹니다. 쉬면 괜찮아지지만 요즘 들어 자주 그렇습니다.", p: 0.015,
    when: (c) => between(c, 45, 80),
    options: [
      { label: "병원에 가서 검사를 받는다", line: "가족에게 말하고 병원에서 심장 검사를 받았습니다.", tone: "plain", fx: { health: 2, mind: -1 } },
      { label: "건강식품을 챙기며 버틴다", line: "혈관에 좋다는 건강식품을 사서 아침마다 챙겨 먹기로 했습니다.", tone: "bad", fx: { mind: 1, health: -1 } },
      { label: "피곤해서 그렇겠지 하고 넘긴다", line: "요즘 무리해서 그렇겠거니 하고 일찍 자는 것으로 넘겼습니다.", tone: "bad", fx: { mind: 1, health: -1 } },
    ], def: 0,
    note: () => ({ text: `암은 일찍 찾으면 5년 뒤 살아 있을 확률이 ${share("health.cancer.survival5y_stage", "국한")}%, 다른 장기까지 퍼진 뒤에는 ${share("health.cancer.survival5y_stage", "원격")}%입니다`, id: "health.cancer.survival5y_stage" }),
  },
  {
    id: "burnout", title: "번아웃", body: "아침에 일어나기가 힘듭니다.", p: 0.04,
    when: (c) => working(c) && between(c, 30, 55),
    options: [
      { label: "휴직하고 쉰다(1년 뒤 복귀)", line: "휴직하고 한동안 쉬며 마음을 돌봤습니다.", tone: "good", fx: { mind: 4, skill: -3 }, desc: "회사는 그만두지 않고 휴직합니다. 마음은 돌아오지만 일의 흐름이 끊기고 일 감각이 조금 무뎌집니다." },
      { label: "그냥 버틴다", line: "쉬지 못하고 버텼습니다.", tone: "bad", fx: { skill: 3, mind: -2 }, desc: "일은 이어지지만 몸과 마음이 더 닳습니다." },
      { label: "계속 출근하며 일을 줄이고 상담을 받는다", line: "맡은 일을 줄이고 상담을 받기 시작했습니다. 상담실 의자에 앉는 데 몇 번이 걸렸습니다.", tone: "good", fx: { mind: 3, skill: -2 }, desc: "휴직 없이 출근하며 맡은 일을 줄입니다. 마음은 돌보지만 상담 비용이 들고 일이 느려집니다." },
    ], def: 0,
  },
  {
    id: "rent_renewal", title: "전·월세 계약 갱신", body: "집주인이 계약 갱신을 이야기합니다.", p: 0.08,
    when: (c) => !c.owner && between(c, 25, 60),
    options: [
      { label: "인상분을 받아들이고 남는다", line: "임대료 인상을 받아들이고 계속 살기로 했습니다.", tone: "plain", fx: { mind: 2, skill: -1 }, desc: "익숙한 동네에 남지만 매달 나가는 돈이 늘어납니다." },
      { label: "이사한다", line: "더 맞는 집을 찾아 이사했습니다.", tone: "plain", fx: { skill: 2, bond: -1 }, desc: "부담은 줄일 수 있지만 이사와 새 동네 적응이 힘듭니다." },
      { label: "집주인과 조건을 협상한다", line: "집주인과 마주 앉아 인상 폭과 수리 문제를 두고 조건을 하나씩 따졌습니다.", tone: "plain", fx: { skill: 2, mind: -1 }, desc: "잘 풀리면 인상 폭이 줄지만 서먹해질 수 있습니다." },
    ], def: 0,
    note: () => ({ text: `임대료 인상 상한은 ${num("events.rent.increase_cap")}%입니다`, id: "events.rent.increase_cap" }),
  },
  {
    id: "child_care", title: "육아가 힘든 해", body: "아이를 돌보느라 하루가 모자랍니다.", p: 0.1,
    when: (c) => c.children > 0 && between(c, 28, 45),
    options: [
      { label: "함께 나눠 맡는다", line: "육아를 함께 나눠 맡았습니다.", tone: "good", fx: { bond: 3, skill: -2 }, desc: "관계는 단단해지지만 개인 시간이 줄어듭니다." },
      { label: "혼자 떠안는다", line: "육아를 혼자 떠안은 힘든 해였습니다.", tone: "bad", fx: { skill: 3, mind: -2 }, desc: "아이와는 가까워지지만 몸과 마음이 지칩니다." },
      { label: "돌봄 서비스와 가족의 도움을 받는다", line: "동네 돌봄 서비스를 알아보고 가까운 가족에게도 부탁해 낮 시간의 짐을 덜었습니다.", tone: "plain", fx: { mind: 3, bond: -1 }, desc: "한숨은 돌리지만 맡기는 일이 마음에 걸립니다." },
    ], def: 0,
    note: () => ({ text: `출생아 부모 중 육아휴직 사용률: 어머니 ${share("family.parental_leave.rate.by_parent", "어머니")}%, 아버지 ${share("family.parental_leave.rate.by_parent", "아버지")}%`, id: "family.parental_leave.rate.by_parent" }),
  },
  {
    id: "care_parents", title: "부모님 돌봄", body: "부모님의 건강이 나빠졌습니다.", p: 0.08,
    when: (c) => between(c, 48, 65) && (c.parents ?? 2) >= 1,
    options: [
      { label: "형제와 나눠 맡는다", line: "형제와 부모님 돌봄을 나눴습니다.", tone: "good", fx: { bond: 3, health: -2 }, desc: "짐은 나뉘지만 형제와 의견이 부딪힐 수 있습니다." },
      { label: "요양 서비스를 알아본다", line: "요양 서비스를 알아보고 도움을 받았습니다.", tone: "plain", fx: { mind: 2, bond: -1 }, desc: "몸은 덜 힘들지만 맡기는 일이 마음에 걸립니다." },
      { label: "혼자 돌본다", line: "부모님을 혼자 돌보며 지친 해였습니다.", tone: "bad", fx: { bond: 4, health: -3 }, desc: "곁을 지키지만 몸과 마음이 크게 지칩니다." },
    ], def: 1,
    note: () => ({ text: `노인장기요양 인정자는 ${num("events.care.longterm").toLocaleString("ko-KR")}명입니다`, id: "events.care.longterm" }),
  },
  {
    id: "loneliness", title: "외로운 해", body: "연락하는 사람이 줄었습니다.", p: 0.1,
    when: (c) => c.age >= 60,
    options: [
      { label: "모임에 나간다", line: "동네 모임에 나가기 시작했습니다.", tone: "good", fx: { bond: 3, skill: -2 }, desc: "사람이 생기지만 처음 나가는 자리가 어색합니다." },
      { label: "집에 머문다", line: "집에 머물며 외로운 해를 보냈습니다.", tone: "bad", fx: { mind: 2, bond: -1 }, desc: "마음은 편하지만 외로움이 깊어질 수 있습니다." },
      { label: "먼저 연락해 본다", line: "오래 연락 못 한 사람들에게 먼저 안부를 물었습니다. 답이 늦은 사람도 있었습니다.", tone: "good", fx: { bond: 2, mind: -1 }, desc: "답이 오면 관계가 살아나지만 머쓱한 순간도 지나야 합니다." },
    ], def: 0,
    note: () => ({ text: `어려울 때 의지할 사람이 있다고 답한 비율은 ${num("health.social_support.korea")}%입니다`, id: "health.social_support.korea" }),
  },
  {
    id: "senior_job", title: "은퇴 뒤의 일", body: "일을 완전히 놓기에는 이릅니다.", p: 0.12,
    when: (c) => c.status === "retired" && between(c, 58, 72),
    options: [
      { label: "일자리를 구한다", line: "은퇴 뒤에도 일자리를 구해 일했습니다.", tone: "plain", fx: { bond: 2, health: -1 }, desc: "용돈과 사람이 생기지만 몸이 고단합니다." },
      { label: "쉰다", line: "일을 내려놓고 쉬었습니다.", tone: "plain", fx: { health: 1, mind: 2, bond: -1 }, desc: "몸은 편하지만 하루가 길고 사람 만날 일이 줄어듭니다." },
      { label: "동네 노인 일자리에 신청한다", line: "구청 노인 일자리 사업에 신청해 아침마다 골목 청소와 안내를 맡았습니다.", tone: "plain", fx: { mind: 2, skill: -1 }, desc: "가볍게 움직이고 사람을 만나지만 수입은 크지 않습니다." },
    ], def: 1,
  },
  {
    id: "grandchild", title: "손주 돌봄 부탁", body: "자녀가 손주를 맡아 달라고 합니다.", p: 0.08,
    when: (c) => c.children > 0 && c.grand !== false && c.age >= 58 && c.age <= 78,
    options: [
      { label: "돌봐 준다", line: "손주를 돌보며 정이 깊어졌습니다.", tone: "good", fx: { bond: 4, health: -3 }, desc: "손주와 가까워지지만 몸이 고됩니다." },
      { label: "정중히 사양한다", line: "체력이 따라 주지 않아 정중히 사양했습니다.", tone: "plain", fx: { health: 2, bond: -1 }, desc: "몸은 쉬지만 자녀와 서먹해질 수 있습니다." },
      { label: "요일을 정해 돌본다", line: "일주일에 이틀만 돌보기로 자녀와 약속하고 나머지 날은 내 시간으로 지켰습니다.", tone: "plain", fx: { bond: 3, health: -1 }, desc: "정과 체력을 함께 지키지만 자녀가 아쉬워할 수 있습니다." },
    ], def: 0,
  },
  {
    id: "hobby", title: "어떤 취미를 시작할까요?", body: "시간이 조금 생겨 보니, 주말 아침 동네 게시판에 등산 모임, 사진 수업, 풋살팀 모집 글이 나란히 붙어 있습니다.", p: 0.08,
    when: (c) => between(c, 20, 70),
    options: [
      { label: "등산 모임에 나간다", line: "동네 등산 모임에 나갔다가 첫 산행에서 선두 어르신을 따라가느라 숨이 턱까지 찼습니다.", tone: "good", fx: { mind: 3, skill: -2 }, desc: "몸과 사람이 생기지만 주말 아침이 사라집니다." },
      { label: "사진 수업에 등록한다", line: "문화센터 사진 수업에 등록했는데, 첫 과제는 퇴근길 골목을 찍어 오는 것이었습니다.", tone: "good", fx: { mind: 3, skill: -2 }, desc: "보는 눈이 늘지만 수강료와 시간이 듭니다." },
      { label: "풋살팀에 들어간다", line: "동네 풋살팀에 들어가 첫 경기에서 신발 끈이 풀려 웃음거리가 됐습니다.", tone: "good", fx: { mind: 3, skill: -2 }, desc: "땀과 친구가 생기지만 다칠 수 있습니다." },
      { label: "바빠서 못 한다", line: "취미 없이 바쁘게 지냈습니다.", tone: "plain", fx: { skill: 2, mind: -1 }, desc: "당장은 편하지만 쉬는 법을 찾지 못한 채 시간이 갑니다." },
    ], def: 0,
  },
  {
    id: "friends", title: "오랜 친구의 연락", body: "오랜만에 만나자는 연락이 왔습니다.", p: 0.06,
    when: (c) => between(c, 20, 55),
    options: [
      { label: "만난다", line: "오랜 친구를 만나 한참을 웃었습니다.", tone: "good", fx: { bond: 3, skill: -2 }, desc: "반가움이 크지만 일정과 비용이 듭니다." },
      { label: "다음으로 미룬다", line: "약속을 미루다 연락이 뜸해졌습니다.", tone: "plain", fx: { skill: 2, bond: -1 }, desc: "부담은 없지만 연락이 더 뜸해질 수 있습니다." },
      { label: "안부 문자만 남긴다", line: "만나지는 못하고 안부 문자만 남겼습니다. 다음을 기약했습니다.", tone: "plain", fx: { bond: 1 }, desc: "마음은 전하지만 얼굴을 보는 일은 미뤄집니다." },
    ], def: 0,
  },
  {
    id: "drinking", title: "술자리가 잦은 해", body: "회식과 모임이 이어집니다.", p: 0.06,
    when: (c) => between(c, 22, 55),
    options: [
      { label: "줄인다", line: "술자리를 줄였습니다.", tone: "good", fx: { health: 3, bond: -2 }, desc: "몸과 아침이 나아지지만 모임에서 멀어질 수 있습니다." },
      { label: "끝까지 어울린다 (2차, 3차까지)", line: "술자리가 2차, 3차까지 이어진 한 해였습니다.", tone: "plain", fx: { bond: 3, health: -2 }, desc: "끝까지 남아 가까워지지만 몸이 더 상합니다." },
      { label: "1차만 하고 먼저 일어선다", line: "술자리에는 가되 1차만 하고 먼저 일어났습니다. 아쉬워하는 인사가 따라왔습니다.", tone: "plain", fx: { health: 2, bond: -1 }, desc: "몸은 지키지만 2차에서 오가는 이야기를 놓칩니다." },
    ], def: 1,
    note: (c) => ({ text: `${c.sido}의 고위험음주율은 ${dist("health.high_risk_drinking.sido").find((d) => d.label === c.sido)!.value}%입니다`, id: "health.high_risk_drinking.sido" }),
  },
  {
    id: "exercise", title: "운동을 시작할까요?", body: "몸이 예전 같지 않습니다.", p: 0.07,
    when: (c) => between(c, 30, 70),
    options: [
      { label: "시작한다", line: "꾸준히 운동하기 시작했습니다.", tone: "good", fx: { health: 3, skill: -2 }, desc: "몸이 가벼워지지만 시간을 내야 합니다." },
      { label: "다음에 한다", line: "운동은 계속 미뤘습니다.", tone: "plain", fx: { mind: 2, health: -1 }, desc: "당장은 편하지만 몸은 그대로입니다." },
      { label: "집 앞을 걸어 본다", line: "헬스장 대신 저녁마다 집 앞 천변을 걸었습니다. 신발만 한 켤레 샀습니다.", tone: "good", fx: { health: 2, skill: -1 }, desc: "돈은 거의 안 들고 가볍게 시작하지만 효과는 느립니다." },
    ], def: 0,
  },
  {
    id: "military_year", title: "군 생활 중", body: "쉬는 시간을 어떻게 보낼까요?", p: 0.4,
    when: (c) => c.status === "military",
    options: [
      { label: "책과 자격증 공부를 한다", line: "군 복무 중 공부를 이어 갔습니다.", tone: "good", fx: { skill: 3, health: -2 }, desc: "제대 뒤가 든든해지지만 쉬는 시간이 줄어듭니다." },
      { label: "운동과 동료와의 시간을 즐긴다", line: "함께 복무한 동료들과 끈끈해졌습니다.", tone: "good", fx: { health: 2, bond: 1, skill: -2 }, desc: "몸과 사람이 남지만 공부는 뒤로 밀립니다." },
      { label: "일기를 쓰며 마음을 정리한다", line: "일과가 끝나면 수첩에 하루를 적으며 마음을 정리하는 시간을 가졌습니다.", tone: "plain", fx: { mind: 3, bond: -1 }, desc: "마음은 단단해지지만 동료와 어울리는 시간이 줄어듭니다." },
    ], def: 1,
  },
  {
    id: "long_search", title: "구직이 길어지는 해", body: "지원서를 낼수록 마음이 지칩니다.", p: 0.35,
    when: (c) => c.status === "seeking" && c.age >= 30,
    options: [
      { label: "눈높이를 조정한다", line: "눈높이를 조정해 지원했습니다.", tone: "plain", fx: { mind: 2, skill: -1 }, desc: "일자리는 구하기 쉬워지지만 처음 바라던 곳은 멀어집니다." },
      { label: "자격증·교육을 받는다", line: "교육을 받으며 다시 준비했습니다.", tone: "plain", fx: { skill: 3, mind: -2 }, desc: "역량은 쌓이지만 구직이 더 길어질 수 있습니다." },
      { label: "아는 사람에게 소개를 부탁한다", line: "아는 사람들에게 일자리 소개를 부탁했습니다. 어색했지만 연락이 한 곳 닿았습니다.", tone: "plain", fx: { bond: 3, mind: -1 }, desc: "길이 열릴 수 있지만 부탁하는 일이 쉽지 않습니다." },
    ], def: 1,
    note: (c) => ({ text: `${c.age < 40 ? "30~34세" : c.age < 50 ? "40~49세" : "50~59세"} 실업률은 ${share("work.unemployment.by_age", c.age < 40 ? "30~34세" : c.age < 50 ? "40~49세" : "50~59세")}%입니다`, id: "work.unemployment.by_age" }),
  },
  {
    id: "after_divorce", title: "이혼 뒤", body: "생활이 크게 달라졌습니다.", p: 0.15,
    when: (c) => c.marital === "divorced",
    options: [
      { label: "주변에 도움을 청한다", line: "가까운 사람들에게 도움을 청했습니다.", tone: "good", fx: { bond: 3, mind: -2 }, desc: "기댈 곳이 생기지만 속을 보이는 일이 힘듭니다." },
      { label: "혼자 추스른다", line: "혼자 마음을 추스른 시간이었습니다.", tone: "plain", fx: { mind: 3, bond: -2 }, desc: "마음은 스스로 정리되지만 외로움이 길어질 수 있습니다." },
      { label: "새 모임에 나간다", line: "퇴근 뒤 동네 수영장에 등록해 처음 보는 사람들 속에서 시간을 보냈습니다.", tone: "plain", fx: { health: 3, bond: -1 }, desc: "몸과 하루가 정리되지만 마음의 이야기는 미뤄집니다." },
    ], def: 0,
    note: () => ({ text: `연간 이혼은 ${num("family.divorce.count").toLocaleString("ko-KR")}건입니다`, id: "family.divorce.count" }),
  },
  {
    id: "after_widow", title: "배우자를 보낸 해", body: "집이 많이 조용해졌습니다.", p: 0.2, cooldown: 99,
    when: (c) => c.marital === "widowed",
    options: [
      { label: "가족·이웃과 시간을 보낸다", line: "이웃이 반찬을 들고 찾아왔습니다. 말없이 같이 밥을 먹었습니다.", alt: ["가까운 사람들이 번갈아 집에 들러 빈자리를 채워 주었습니다."], tone: "good", fx: { bond: 3, mind: -2 }, desc: "곁은 채워지지만 혼자 정리할 시간이 줄어듭니다." },
      { label: "혼자 견딘다", line: "혼자 오래 슬픔을 견뎠습니다.", tone: "bad", fx: { mind: 2, bond: -1 }, desc: "마음은 조용히 정리되지만 외로움이 깊어질 수 있습니다." },
      { label: "복지관 모임의 도움을 받는다", line: "지역 복지관의 사별 가족 모임에 나가 같은 일을 겪은 사람들의 이야기를 들었습니다.", tone: "plain", fx: { mind: 3, skill: -1 }, desc: "털어놓을 곳이 생기지만 처음 나가는 발걸음이 무겁습니다." },
    ], def: 0,
  },
  {
    id: "shop_slump", title: "가게 매출이 떨어졌습니다", body: "손님이 눈에 띄게 줄었습니다.", p: 0.1,
    when: (c) => c.status === "selfemp",
    options: [
      { label: "버티며 방법을 찾는다", line: "매출이 떨어졌지만 방법을 찾으며 버텼습니다.", tone: "plain", fx: { skill: 3, mind: -2 }, desc: "가게를 지키지만 몸과 마음이 닳습니다." },
      { label: "접는 것을 생각한다", line: "문을 닫는 일을 진지하게 고민했습니다.", tone: "bad", fx: { mind: 2, health: -1 }, desc: "무거운 짐은 덜 수 있지만 가게를 잃는 아쉬움이 큽니다." },
      { label: "지원 상담을 받아 본다", line: "지역 소상공인 지원센터를 찾아가 매출 상담을 받고 메뉴표를 새로 짰습니다.", tone: "plain", fx: { skill: 3, bond: -1 }, desc: "배울 것이 생기지만 시간이 들고 꼭 효과가 있지는 않습니다." },
    ], def: 0,
    note: () => ({ text: `새로 연 사업체의 5년 생존율은 ${num("survival.firm.5y")}%입니다`, id: "survival.firm.5y" }),
  },
  {
    id: "voluntary_exit", title: "희망퇴직 권유", body: "회사가 조직을 줄이며 희망퇴직을 권하는데, 퇴직금은 나오지만 다음 일자리는 정해지지 않았습니다.", p: 0.04,
    when: (c) => c.status === "job" && between(c, 45, 58),
    options: [
      { label: "거절하고 남는다", line: "희망퇴직 권유를 거절하고 회사에 남았습니다.", tone: "plain", fx: { skill: 2, mind: -1 }, desc: "월급은 이어지지만 회사 안에서 눈치가 보일 수 있습니다." },
      { label: "퇴직금을 받고 나온다", line: "희망퇴직을 받아들이고 회사를 떠났습니다.", tone: "bad", fx: { mind: 2, skill: -1 }, desc: "목돈과 시간이 생기지만 다음 일자리가 정해지지 않았습니다." },
      { label: "일단 남고 조건만 알아 둔다", line: "인사팀에 퇴직금과 조건을 자세히 물어본 뒤 가족과 상의해, 이번에는 회사에 남기로 했습니다.", tone: "plain", fx: { skill: 2, mind: -1 }, desc: "이번에는 회사에 남는 것과 같습니다. 조건을 알아 두지만 결정을 나중으로 넘기는 건 아니고, 마음이 조금 불편합니다." },
    ], def: 0,
    note: () => ({ text: `평생 가장 오래 일한 일자리를 그만둔 이유 가운데 권고사직·명예퇴직·정리해고가 ${share("work.longest_job.leave_reason.dist", "권고사직·명예퇴직·정리해고")}%입니다`, id: "work.longest_job.leave_reason.dist" }),
  },
];


const clamp = (v: number) => Math.max(0, Math.min(100, v));

export function applyFx(s: States, fx: Partial<States>): States {
  return { health: clamp(s.health + (fx.health ?? 0)), mind: clamp(s.mind + (fx.mind ?? 0)), skill: clamp(s.skill + (fx.skill ?? 0)), bond: clamp(s.bond + (fx.bond ?? 0)) };
}

/** 선택지 숫자(2026-11-05 사용자: "4·4·2처럼 하지 말고 +3 −2 +1처럼, 합은 +1~+2"). 배수 없이 쓰고, 합이 +2보다 작으면 가장 큰 +를 그만큼(최대 2) 키운다. 대가(−)는 그대로 */
export function shapeFx(fx: Partial<States> | undefined): Partial<States> {
  const out: Partial<States> = {};
  const ks = (["health", "mind", "skill", "bond"] as const).filter((k) => fx?.[k]);
  for (const k of ks) out[k] = fx![k]!;
  const net = ks.reduce((a, k) => a + out[k]!, 0);
  const pos = ks.filter((k) => out[k]! > 0);
  if (pos.length > 0 && net < 2) { const top = pos.reduce((a, b) => (out[b]! > out[a]! ? b : a)); out[top] = out[top]! + Math.min(2, 2 - net); }
  return out;
}

/** 효과를 적용하고, 실제로 바뀐 값(shown)을 함께 돌려준다. 화면 칩은 이 값이라 "보이는 만큼만" 막대가 바뀐다.
 *  80을 넘으면 오르기 어렵다(D14): 80~89에서는 절반(올림), 90 이상에서는 절반(내림). 내려가는 값은 그대로. */
export function applyShown(s: States, fx: Partial<States> | undefined, mult = 1): { st: States; shown: Partial<States> | undefined } {
  const st = { ...s };
  const shown: Partial<States> = {};
  for (const k of ["health", "mind", "skill", "bond"] as const) {
    let d = Math.round((fx?.[k] ?? 0) * mult);
    if (d > 0) d = s[k] >= 90 ? Math.floor(d / 2) : s[k] >= 80 ? Math.ceil(d / 2) : d;
    const next = clamp(s[k] + d);
    if (next !== s[k]) { shown[k] = next - s[k]; st[k] = next; }
  }
  return { st, shown: Object.keys(shown).length > 0 ? shown : undefined };
}

// ───────── 선택이 결과에 미치는 영향(게임 가정) ─────────
const OUT: Record<string, Out[][]> = {
  overtime: [[{ kind: "income", mult: 1.04, years: 5 }, { kind: "mort", mult: 1.03, years: 5 }], []],
  job_offer: [[{ kind: "income", mult: 1.05, years: 40 }], []],
  promotion: [[], [], [{ kind: "income", mult: 0.97, years: 10 }], []],
  burnout: [[], [{ kind: "mort", mult: 1.05, years: 3 }]],
  exercise: [[], [{ kind: "mort", mult: 1.04, years: 10 }]],
  drinking: [[{ kind: "mort", mult: 0.97, years: 10 }], []],
  exam_prep: [[{ kind: "wait", years: 1 }], []],
  care_parents: [[{ kind: "mort", mult: 0.98, years: 5 }], [], [{ kind: "mort", mult: 1.06, years: 5 }, { kind: "income", mult: 0.95, years: 3 }]],
  loneliness: [[], [{ kind: "mort", mult: 1.05, years: 5 }]],
  voluntary_exit: [[], [{ kind: "seek", years: 2 }, { kind: "income", mult: 0.9, years: 8 }]],
};
for (const e of EVENTS) e.options.forEach((o, i) => { o.out = OUT[e.id]?.[i]; });

// 선택이 통장에 미치는 돈(만원, 허구 가정)
const CASH: Record<string, (number | undefined)[]> = {
  tutoring: [-600], part_time: [400], exam_prep: [-300], overtime: [250], job_offer: [300], promotion: [400, undefined, undefined, 200],
  checkup: [-100, -50], checkup_old: [-80, -40], burnout: [-200, undefined, -80], rent_renewal: [-300, -200, -100], voluntary_exit: [undefined, 4000], shop_slump: [undefined, undefined],
};
for (const e of EVENTS) e.options.forEach((o, i) => { o.cash = CASH[e.id]?.[i]; });

// 반복 방지용 태그(첫 태그는 영역)와 쿨다운(년)
const EV_TAGS: Record<string, string[]> = {
  tutoring: ["학업", "학원"], school_hard: ["마음", "학교생활"], part_time: ["돈", "알바"], exam_prep: ["일", "시험준비"],
  overtime: ["일", "야근"], job_offer: ["일", "이직"], promotion: ["일", "승진"], checkup: ["건강", "검진"], checkup_old: ["건강", "검진"], burnout: ["마음", "번아웃"],
  rent_renewal: ["돈", "전월세"], child_care: ["가족", "육아"], care_parents: ["가족", "간병"], loneliness: ["마음", "외로움"], senior_job: ["일", "노년일"],
  grandchild: ["가족", "손주"], hobby: ["마음", "취미"], friends: ["사람", "친구"], drinking: ["건강", "술"],
  exercise: ["건강", "운동"], military_year: ["일", "군복무"], long_search: ["일", "구직"], after_divorce: ["마음", "이혼후"], after_widow: ["마음", "사별후"],
  shop_slump: ["일", "가게"], voluntary_exit: ["일", "희망퇴직"],
};
const EV_COOLDOWN: Record<string, number> = { school_hard: 6, blind_date: 4, friends: 4, hobby: 10, exercise: 10, overtime: 6, loneliness: 6, burnout: 6, checkup: 8, checkup_old: 6, military_year: 2 };
for (const e of EVENTS) { e.tags = EV_TAGS[e.id]; e.cooldown = EV_COOLDOWN[e.id] ?? 3; e.layer = "L2"; }
// 실직 앞뒤 사건(회사 소문, 감봉 제안)과 집 갈림길(학교 앞, 혼자 살 집, 노년의 집): 효과표 뒤에 붙인다(자기 효과를 직접 적었다)
EVENTS.push(...JOB_EVENTS, ...HOME_EVENTS);

// 이어지는 이야기(줄기): 부모님 돌봄 · 내 집 대출 · 아이의 학교
const FOLLOW: Record<string, (pick: number) => { id: string; after: number } | null> = {
  voluntary_exit: (p) => (p === 1 ? { id: "reemploy", after: 2 } : null),
  care_parents: (p) => (p === 2 ? { id: "care_burnout", after: 2 } : p === 1 ? { id: "care_cost", after: 2 } : { id: "care_end", after: 3 }),
  // 2026-11-04 줄기 넓히기: 작은 선택이 몇 해 뒤 한 번 더 돌아온다
  rent_renewal: (p) => (p === 1 ? { id: "new_town", after: 1 } : { id: "rent_again", after: 2 }),
  job_offer: (p) => (p === 0 ? { id: "new_job_check", after: 1 } : null),
  promotion: (p) => (p === 0 ? { id: "lead_weight", after: 2 } : null),
  burnout: (p) => (p === 0 ? { id: "back_from_rest", after: 1 } : { id: "burnout_body", after: 2 }),
  loneliness: (p) => (p === 0 ? { id: "club_regular", after: 2 } : null),
  hobby: (p) => (p === 0 ? { id: "hobby_deep_hike", after: 3 } : p === 1 ? { id: "hobby_deep_photo", after: 3 } : p === 2 ? { id: "hobby_deep_futsal", after: 3 } : null),
  checkup: (p) => (p !== 0 ? { id: "checkup_again", after: 2 } : null),
  checkup_old: (p) => (p !== 0 ? { id: "checkup_again", after: 2 } : null),
  friends: (p) => (p === 0 ? { id: "friend_favor", after: 2 } : null),
  part_time: (p) => (p === 0 ? { id: "part_time_offer", after: 1 } : null),
};
for (const e of EVENTS) if (FOLLOW[e.id]) e.followUp = FOLLOW[e.id];

const arc = (e: Omit<LifeEvent, "p" | "when">): LifeEvent => ({ p: 0, when: () => true, layer: "L4", ...e });
export const ARC_EVENTS: Record<string, LifeEvent> = Object.fromEntries(
  [
    arc({
      id: "reemploy", title: "퇴직 뒤, 다시 일을 찾을 때", body: "희망퇴직 뒤 두 해가 지났습니다. 퇴직금도 줄어 가고 있습니다.",
      options: [
        { label: "작은 일자리를 구한다", line: "규모를 낮춰 새 일자리를 구했습니다.", tone: "plain", fx: { mind: 2, skill: -1 } },
        { label: "작은 가게를 연다", line: "퇴직금으로 작은 가게를 열기로 했습니다.", tone: "plain", fx: { skill: 3, health: -2 }, out: [{ kind: "shop", years: 0 }] },
      ], def: 0,
      note: () => ({ text: `새로 연 사업체의 5년 생존율은 ${num("survival.firm.5y")}%입니다`, id: "survival.firm.5y" }),
    }),
    arc({
      id: "care_burnout", title: "혼자 돌본 시간의 끝", body: "부모님을 혼자 돌본 지 두 해가 지나 몸도 마음도 한계에 가깝습니다.",
      options: [
        { label: "가족에게 도움을 청한다", line: "처음으로 가족에게 도움을 청했고, 짐을 나눴습니다.", tone: "good", fx: { bond: 3, mind: -2 } },
        { label: "끝까지 혼자 맡는다", line: "혼자 끝까지 맡았지만 몸이 많이 상했습니다.", tone: "bad", fx: { skill: 3, health: -2 }, out: [{ kind: "mort", mult: 1.05, years: 5 }] },
      ], def: 0, followUp: () => ({ id: "care_end", after: 2 }),
      note: () => ({ text: `노인장기요양 인정자는 ${num("events.care.longterm").toLocaleString("ko-KR")}명입니다`, id: "events.care.longterm" }),
    }),
    arc({
      id: "care_cost", title: "요양 비용", body: "요양 서비스를 쓰면서 비용 걱정이 생겼습니다.",
      options: [
        { label: "가족과 비용을 나눈다", line: "가족과 요양 비용을 나눠 냈습니다.", tone: "good", fx: { bond: 2, mind: -1 } },
        { label: "내가 감당한다", line: "요양 비용을 혼자 감당하며 허리띠를 졸랐습니다.", tone: "plain", fx: { mind: 2, bond: -1 }, out: [{ kind: "income", mult: 0.97, years: 3 }] },
      ], def: 0, followUp: () => ({ id: "care_end", after: 2 }),
    }),
    arc({
      id: "care_end", title: "돌봄이 자리 잡은 해", body: "부모님 돌봄이 한 고비를 넘겼습니다.",
      options: [
        { label: "가족과 함께 돌봄을 정리한다", line: "형제와 돌봄 일정을 다시 짜고 요양 시설 면회 순번을 정해 한시름 놓았습니다.", alt: ["돌봄 비용과 면회 일정을 가족과 다시 맞추자 주말 오후가 그 시간이 되었습니다."], tone: "good", fx: { bond: 3, mind: -2 } },
        { label: "일에 몰두하며 버틴다", line: "일에 몰두하며 걱정을 눌렀습니다.", tone: "plain", fx: { skill: 3, bond: -2 } },
      ], def: 0,
    }),
    arc({
      id: "home_loan", title: "집 대출의 무게", body: "내 집을 마련한 지 두 해, 매달 나가는 이자가 마음을 누릅니다.",
      options: [
        { label: "정해진 대로만 갚는다", line: "매달 정해진 원리금만 갚고 남는 돈은 생활에 쓰며 지냈습니다.", tone: "plain", fx: { mind: 2, health: -1 }, desc: "대출과 통장은 그대로, 매달 원리금만 나갑니다." },
        { label: "일을 더 해서 갚는다", line: "일을 늘려 대출 갚을 돈을 모았습니다.", tone: "plain", fx: { skill: 3, health: -2 }, out: [{ kind: "income", mult: 1.03, years: 3 }] },
      ], def: 0,
      note: (c) => ({ text: `${c.age < 40 ? "30~39세" : c.age < 50 ? "40~49세" : "50~59세"} 가구의 ${share("money.debt.holding_rate.by_age", c.age < 40 ? "30~39세" : c.age < 50 ? "40~49세" : "50~59세")}%가 빚이 있습니다`, id: "money.debt.holding_rate.by_age" }),
    }),
    arc({
      id: "child_school", title: "아이가 학교에 들어갑니다", body: "{첫째}(이)가 초등학교에 입학합니다. 수업이 끝난 뒤의 시간을 어떻게 보낼지 정해야 합니다.",
      options: [
        { label: "학원에 보낸다", line: "수업이 끝나면 아이가 다닐 학원을 정했습니다.", tone: "plain", fx: { skill: 2, mind: -1 }, cash: -TUTOR_ACADEMY, desc: `정해진 시간에 배우고 돌봄도 되어 아이의 학업이 안정되지만, 학원비가 들고 아이도 바빠집니다. 비용은 초등 6년 합계입니다.` },
        { label: "과외를 시킨다", line: "아이 수준에 맞춘 과외 선생님을 구했습니다.", tone: "plain", fx: { skill: 3, mind: -2 }, cash: -TUTOR_PRIVATE, desc: `아이의 학업 성장 폭이 가장 크지만 아이의 마음 여유가 줄고, 선생님을 구하고 시간을 맞추는 일이 따릅니다. 비용은 초등 6년 합계입니다.` },
        { label: "학습지로 시작한다", line: "매주 선생님이 오는 학습지를 시작했습니다.", tone: "plain", fx: { skill: 1 }, cash: -TUTOR_WORKBOOK, desc: `비용이 적게 들고 학습 습관은 잡히지만 아이가 스스로 해야 합니다. 비용은 초등 6년 합계입니다.` },
        { label: "스스로 공부하게 둔다", line: "따로 정하지 않고 아이가 알아서 공부하도록 믿고 지켜보기로 했습니다.", tone: "good", fx: { bond: 2, skill: -1 }, desc: "돈은 들지 않고 아이와 가까워지지만 부모의 시간과 체력이 듭니다." },
      ], def: 0,
      note: () => ({ text: `초등학생의 ${share("school.tutoring.participation", "초등학교")}%가 사교육을 받고, 월평균 ${share("school.tutoring.monthly_cost", "초등학교")}만 원을 씁니다`, id: "school.tutoring.monthly_cost" }),
    }),
    // ───── 2026-11-04 줄기 넓히기(6 → 22). 기본 선택에는 돈·처지 변화를 붙이지 않는다 ─────
    arc({
      id: "rent_again", title: "다시 돌아온 재계약", body: "인상분을 받아들이고 산 지 두 해, 집주인이 또 계약 이야기를 꺼냅니다.",
      options: [
        { label: "한 번 더 맞춰 준다", line: "다시 도장을 찍었습니다. 계약서는 서랍 같은 칸에 겹쳐 넣었습니다.", tone: "plain", fx: { mind: 1, skill: -1 } },
        { label: "이번엔 조건을 따져 본다", line: "부동산 세 곳을 돌며 시세를 물은 뒤, 그 숫자를 들고 집주인과 다시 마주 앉았습니다.", tone: "plain", fx: { skill: 2, mind: -1 } },
      ], def: 0,
      note: () => ({ text: `임대료 인상 상한은 ${num("events.rent.increase_cap")}%입니다`, id: "events.rent.increase_cap" }),
    }),
    arc({
      id: "new_town", title: "낯선 동네의 첫해", body: "이사 온 동네에서 한 해를 보냈습니다. 아직 단골집이 없습니다.",
      options: [
        { label: "천천히 익숙해진다", line: "출근길만 오가며 한 해를 보냈습니다. 동네 이름이 입에 붙었습니다.", tone: "plain", fx: { mind: 1, bond: -1 } },
        { label: "동네를 걸어 다녀 본다", line: "주말마다 골목을 걷자 세탁소 주인이 먼저 인사를 했습니다.", tone: "good", fx: { bond: 2, health: -1 } },
      ], def: 0,
    }),
    arc({
      id: "new_job_check", title: "옮긴 회사에서 한 해", body: "새 회사로 옮긴 지 한 해가 지나 처음 들은 이야기와 다른 점도 보입니다.",
      options: [
        { label: "적응하며 버틴다", line: "새 회사 방식에 맞춰 일했습니다. 사원증 사진이 익숙해졌습니다.", tone: "plain", fx: { skill: 1, mind: -1 } },
        { label: "전 직장 동료에게 묻는다", line: "전 직장 동료와 저녁을 먹으며 속을 털어놓고, 돌아오는 길에 이력서 파일을 열어 보지 않았습니다.", tone: "good", fx: { bond: 2, skill: -1 } },
      ], def: 0,
      note: (c) => ({ text: `${c.age < 30 ? "15~29세" : c.age < 40 ? "30~39세" : "40~49세"}의 한 해 이직(일터 이동) 비율은 ${share("work.job_move.rate.by_age", c.age < 30 ? "15-29세" : c.age < 40 ? "30-39세" : "40-49세")}%입니다`, id: "work.job_move.rate.by_age" }),
    }),
    arc({
      id: "lead_weight", title: "맡은 일이 쌓입니다", body: "승진하고 두 해가 지났습니다. 팀원 둘이 그만두면서 남은 일이 내 책상으로 쌓이고 있습니다.",
      options: [
        { label: "야근하며 내가 다 처리한다", line: "그만둔 팀원 몫까지 밤늦게 마무리하다 보니 책상 위 커피 잔이 늘었습니다.", tone: "plain", fx: { skill: 2, health: -1 }, desc: "일은 빨리 끝나지만 체력이 닳습니다." },
        { label: "팀원들에게 나눠 맡긴다", line: "회의에서 일을 나눠 적었지만 처음엔 불안해 메신저를 자주 들여다봤습니다.", tone: "good", fx: { bond: 2, mind: -1 }, desc: "팀이 가까워지지만 마음이 쓰이고 일이 더딥니다." },
      ], def: 0,
    }),
    arc({
      id: "back_from_rest", title: "쉬고 돌아온 자리", body: "잠시 쉬고 돌아오니 책상은 그대로인데 일이 조금 바뀌어 있습니다.",
      options: [
        { label: "예전 속도로 바짝 일한다", line: "예전 속도로 일을 다시 잡고, 휴가 때 산 화분을 모니터 옆에 두었습니다.", tone: "plain", fx: { skill: 1, mind: -1 }, desc: "일은 빨리 따라잡지만 마음이 다시 닳을 수 있습니다." },
        { label: "칼퇴근하며 천천히 일한다", line: "퇴근 시간을 달력에 먼저 적었습니다. 저녁 약속이 생겼습니다.", tone: "good", fx: { mind: 2, skill: -1 }, desc: "마음은 편해지지만 성과와 승진은 더딜 수 있습니다." },
      ], def: 0,
    }),
    arc({
      id: "burnout_body", title: "몸이 먼저 신호를 보냅니다", body: "버틴 지 두 해, 아침마다 두통이 옵니다.",
      options: [
        { label: "진통제로 넘긴다", line: "서랍에 진통제를 채워 두고 일했습니다.", tone: "bad", fx: { skill: 2, health: -2 } },
        { label: "병원에 간다", line: "점심시간에 병원에 들렀는데, 의사가 잠은 몇 시간 자느냐고 물었습니다.", tone: "plain", fx: { health: 2, skill: -1 } },
      ], def: 0,
    }),
    arc({
      id: "club_regular", title: "모임의 단골", body: "모임에 나간 지 두 해, 이제 모임 날을 다들 내게 묻습니다.",
      options: [
        { label: "꾸준히 나간다", line: "모임 날마다 같은 자리에 앉았더니 빠지는 날엔 안부 문자가 왔습니다.", tone: "good", fx: { bond: 2, health: -1 } },
        { label: "총무를 맡는다", line: "회비 장부를 넘겨받아 단체방 공지를 쓰느라 밤이 짧아졌습니다.", tone: "plain", fx: { bond: 1, skill: 1, mind: -1 } },
      ], def: 0,
      note: () => ({ text: `어려울 때 의지할 사람이 있다고 답한 비율은 ${num("health.social_support.korea")}%입니다`, id: "health.social_support.korea" }),
    }),
    arc({
      id: "hobby_deep_hike", title: "등산이 깊어졌습니다", body: "등산 모임을 나간 지 세 해, 등산화가 어느새 두 켤레째가 됐습니다.",
      options: [
        { label: "지금처럼 즐긴다", line: "주말마다 가까운 산을 올랐는데, 정상에서 먹는 컵라면이 한 주를 버티게 했습니다.", tone: "good", fx: { mind: 1, skill: -1 } },
        { label: "1박 2일 종주에 따라나선다", line: "처음으로 산악회 종주에 따라나서 결과보다 정상 인증 사진을 오래 간직했습니다.", tone: "good", fx: { skill: 2, mind: -1 } },
      ], def: 0,
    }),
    arc({
      id: "hobby_deep_photo", title: "사진이 깊어졌습니다", body: "사진 수업을 들은 지 세 해, 렌즈가 하나둘 늘었습니다.",
      options: [
        { label: "지금처럼 즐긴다", line: "주말마다 카메라를 메고 골목을 걷다 보니 렌즈가 책장 한쪽에 모였습니다.", tone: "good", fx: { mind: 1, skill: -1 } },
        { label: "수강생 전시회에 사진을 내 본다", line: "처음으로 수강생 전시회에 사진 한 장을 걸고 결과보다 이름표를 오래 간직했습니다.", tone: "good", fx: { skill: 2, mind: -1 } },
      ], def: 0,
    }),
    arc({
      id: "hobby_deep_futsal", title: "풋살이 깊어졌습니다", body: "풋살팀에 들어간 지 세 해, 축구화가 닳아 새로 샀습니다.",
      options: [
        { label: "지금처럼 즐긴다", line: "주말마다 팀원들과 공을 차고, 경기가 끝나면 편의점 앞에서 음료를 나눠 마셨습니다.", tone: "good", fx: { mind: 1, skill: -1 } },
        { label: "동네 리그에 나가 본다", line: "처음으로 동네 리그에 이름을 올려 결과보다 유니폼 등번호를 오래 간직했습니다.", tone: "good", fx: { skill: 2, mind: -1 } },
      ], def: 0,
    }),
    arc({
      id: "checkup_again", title: "미뤄 둔 검사", body: "미뤄 둔 정밀검사 안내문이 다시 왔습니다. 그사이 몸에 달라진 데는 없는 것 같지만 검사를 받아 보기 전에는 알 수 없습니다.",
      options: [
        { label: "이번엔 받는다", line: "휴가를 하루 내 검사를 받고 결과지를 받는 날까지 잠을 설쳤습니다.", tone: "plain", fx: { health: 1, mind: -1 }, cash: -15 },
        { label: "또 미룬다", line: "안내문을 냉장고에 붙여 두기만 했습니다.", tone: "bad", fx: { skill: 1, health: -1 } },
      ], def: 0, followUp: (p) => (p !== 0 ? { id: "checkup_last", after: 2 } : null),
      note: () => ({ text: `암은 일찍 찾으면 5년 뒤 살아 있을 확률이 ${share("health.cancer.survival5y_stage", "국한")}%, 다른 장기까지 퍼진 뒤에는 ${share("health.cancer.survival5y_stage", "원격")}%입니다`, id: "health.cancer.survival5y_stage" }),
    }),
    arc({
      id: "checkup_last", title: "마지막 검사 안내", body: "병원에서 전화가 왔습니다. 두 번 미룬 정밀검사를 이번에는 꼭 받아 보라는 마지막 안내입니다.",
      options: [
        { label: "이번엔 받는다", line: "전화를 끊고 곧바로 예약을 잡아 다음 주에 검사를 받았습니다.", tone: "plain", fx: { health: 1, mind: -1 }, cash: -15 },
        { label: "끝내 받지 않는다", line: "전화를 받고도 예약은 잡지 않았습니다.", tone: "bad", fx: { skill: 1, health: -1 } },
      ], def: 0,
      note: () => ({ text: `암은 일찍 찾으면 5년 뒤 살아 있을 확률이 ${share("health.cancer.survival5y_stage", "국한")}%, 다른 장기까지 퍼진 뒤에는 ${share("health.cancer.survival5y_stage", "원격")}%입니다`, id: "health.cancer.survival5y_stage" }),
    }),
    arc({
      id: "friend_favor", title: "친구의 부탁", body: "다시 자주 만나던 친구가 어렵게 말을 꺼내며 대출 보증을 서 달라고 합니다.",
      options: [
        { label: "보증은 어렵다고 말한다", line: "보증은 못 선다고 말하자 친구는 한참 말이 없다가 알겠다고 했습니다.", tone: "plain", fx: { mind: 1, bond: -1 } },
        { label: "보증을 서 준다", line: "은행에서 친구와 나란히 서류에 서명하는데 도장을 찍는 손이 조금 떨렸습니다.", tone: "plain", fx: { bond: 2, mind: -2 } },
        { label: "보증 대신 조금 빌려준다", line: "보증 대신 감당할 만큼만 빌려주자 친구가 차용증을 직접 써 왔습니다.", tone: "plain", fx: { bond: 1, mind: -1 }, cash: -300 },
      ], def: 0,
    }),
    arc({
      id: "part_time_offer", title: "사장님의 제안", body: "아르바이트하던 곳 사장님이 일을 더 맡아 보지 않겠느냐고 합니다.",
      options: [
        { label: "지금만큼만 한다", line: "하던 만큼만 하겠다고 하자 사장님은 다음에 또 묻겠다고 했습니다.", tone: "plain", fx: { mind: 1, skill: -1 } },
        { label: "일을 더 맡는다", line: "마감까지 맡게 됐습니다. 가게 열쇠 하나를 받았습니다.", tone: "good", fx: { skill: 2, health: -1 }, cash: 200 },
      ], def: 0,
      note: () => ({ text: `최저임금은 시간당 ${minWage()}원입니다`, id: "events.wage.minimum" }),
    }),
    // 첫 월급(2026-11-13): 첫 직장에 들어간 다음 해에 한 번 나온다(엔진이 pushArc). 효과표(OUT, CASH)가 아니라 여기에 직접 적는다
    // 2026-11-15 B2(사용자 "추천대로 모두"): 남는 돈을 어디에 둘지 고른다. 고른 비중(invest.ts MIXES)대로 해마다 지난 실제 연도의 수익률을 쓴다. 기본(예금과 적금)은 예전 기본 선택과 같아 자동 인생은 그대로다
    arc({
      id: "first_pay", title: "남는 월급을 어디에 둘까요?", body: "첫 직장에서 한 해를 일하고 보니 월급이 통장에 들어왔다가 빠져나가는 일이 익숙해졌습니다. 남는 돈을 어디에 둘지 정합니다.",
      options: [
        { label: "예금과 적금", line: "월급의 상당 부분을 적금에 넣었습니다. 이자는 적어도 숫자가 줄어드는 일은 없었습니다.", tone: "good", fx: { skill: 2, mind: -1 }, cash: 400, desc: `원금은 그대로이고 이자가 붙습니다. 정기예금 평균 금리는 연 ${dist("money.deposit_rate.annual").at(-1)!.value}%입니다.` },
        { label: "지수 펀드", line: "지수를 따라가는 펀드에 남는 돈의 절반을 넣었습니다. 계좌 숫자가 오르내리는 걸 한 해 내내 지켜봤습니다.", tone: "plain", fx: { skill: 2, mind: -1 }, desc: assetDesc("index") },
        { label: "국내 주식", line: "남는 돈의 절반으로 이름을 아는 회사 주식을 몇 개 샀습니다. 점심시간마다 시세 창을 열었습니다.", tone: "plain", fx: { skill: 3, mind: -2 }, desc: assetDesc("stock") },
        { label: "해외 주식", line: "남는 돈의 절반을 미국 대표 지수에 넣었습니다. 환율 뉴스를 챙겨 보는 버릇이 생겼습니다.", tone: "plain", fx: { skill: 2, mind: -1 }, desc: assetDesc("global") },
        { label: "가상자산", line: "남는 돈의 절반을 가상자산에 넣었습니다. 밤에도 시세 알림이 울렸습니다.", tone: "plain", fx: { skill: 3, mind: -2 }, desc: assetDesc("crypto") },
        { label: "나눠 담기", line: "예금, 지수 펀드, 해외 주식, 가상자산에 조금씩 나눠 담았습니다. 한쪽이 떨어져도 덜 흔들렸습니다.", tone: "plain", fx: { skill: 2 }, desc: "예금 4, 지수 펀드 3, 해외 주식 2, 가상자산 1의 비율로 나눕니다. 한 곳이 크게 떨어져도 덜 흔들립니다." },
      ], def: 0,
      note: () => ({ text: `국내 주식 잔고가 있는 한 증권사 고객의 ${num("invest.stock.loss_share")}%가 손실 계좌였습니다(2025)`, id: "invest.stock.loss_share" }),
    }),
    arc({
      id: "newlywed_home", title: "신혼집을 어디에 둘까요?", body: "결혼하고 한 해가 지났습니다. 지금 사는 곳을 그대로 둘지, 생활이 편한 곳으로 옮길지 이야기가 오갑니다.",
      options: [
        { label: "지금 사는 곳에 그대로 산다", line: "이사 대신 지금 집에 살림을 맞추고 현관 신발장부터 새로 정리했습니다.", tone: "plain", fx: { mind: 2, bond: -1 }, desc: "돈과 품이 들지 않지만 출퇴근이 길 수 있습니다." },
        { when: (c) => c.parents !== 0, label: "부모님 가까운 곳으로 옮긴다", line: "부모님 집에서 걸어갈 만한 동네로 옮겨 주말마다 반찬 통이 오가기 시작했습니다.", tone: "plain", fx: { bond: 2, skill: -1 }, desc: "이사비 300만 원이 듭니다. 집이 있다면 값이 10% 낮은 집으로 옮겨 차액이 통장이나 대출에 반영됩니다. 손 닿는 도움이 생기지만 간섭도 함께 가까워집니다." },
        { label: "직장이 가까운 곳으로 옮긴다", line: "출퇴근 시간을 줄이려 직장 가까운 동네로 옮겼고 이삿짐 상자에서 아침 시간이 먼저 풀렸습니다.", tone: "plain", fx: { skill: 2, mind: -1 }, desc: "이사비 300만 원이 듭니다. 집이 있다면 값이 10% 높은 집으로 옮겨 모자란 돈은 대출로 맞춥니다. 하루가 넉넉해지지만 가까운 사람들과 멀어집니다." },
        { when: (c) => c.parents === 0, label: "고향 근처로 옮긴다", line: "어릴 때 자란 동네 가까이로 옮겨 오랜 친구들과 다시 얼굴을 보게 됐습니다.", tone: "plain", fx: { bond: 2, skill: -1 }, desc: "이사비 300만 원이 듭니다. 집이 있다면 값이 10% 낮은 집으로 옮겨 차액이 통장이나 대출에 반영됩니다. 익숙한 사람들이 가까워지지만 일자리는 줄어듭니다." },
      ], def: 0,
    }),
    arc({
      id: "pension_start", title: "연금을 받기 시작합니다", body: "65세가 되어 국민연금 노령연금이 나오기 시작합니다. 생활비를 다시 짜야 합니다.",
      options: [
        { label: "연금에 맞춰 줄인다", line: "가계부를 새로 펴고 연금 들어오는 날에 동그라미를 쳤습니다.", tone: "plain", fx: { mind: 1, bond: -1 } },
        { label: "작은 일을 함께 한다", line: "동네에서 하루 몇 시간짜리 일을 구해 연금 통장과 월급 통장을 따로 만들었습니다.", tone: "plain", fx: { skill: 1, health: -1 }, cash: 300 },
      ], def: 0,
      note: () => ({ text: `국민연금 노령연금 월평균은 약 ${Math.round(share("life.pension.avg", "노령연금 전체 월평균(2025-12)") / 10000)}만 원입니다(2025년 말)`, id: "life.pension.avg" }),
    }),
    arc({
      id: "housing_pension", title: "집을 담보로 연금을 받을 수 있습니다", body: "살고 있는 집에 계속 살면서, 집을 담보로 죽을 때까지 매달 연금을 받는 주택연금에 가입할 수 있습니다. 가입하면 집은 자식에게 그대로 물려주기 어려워집니다.",
      options: [
        { label: "가입하지 않는다", line: "집은 그대로 두기로 했고, 등기부 등본은 서랍에 다시 넣어 두었습니다.", tone: "plain", fx: { mind: 1 }, desc: "연금은 없지만 집이 온전히 남습니다." },
        { label: "주택연금에 가입한다", line: "공사 창구에서 서류에 도장을 찍었고, 그 달부터 연금 통장에 돈이 들어왔습니다.", tone: "plain", fx: { mind: -1, health: 1 }, desc: "살던 집에 그대로 살면서 매달 연금이 들어옵니다. 집 값어치가 높을수록 많이 받고, 이 몫은 죽을 때까지 이어집니다(한국주택금융공사 2026 예시표)." },
      ], def: 0,
    }),
    arc({
      id: "shop_first_year", title: "가게의 첫해", body: "가게를 연 지 한 해가 지나 단골도 생기고 빚도 생겼습니다.",
      options: [
        { label: "지금 방식대로 간다", line: "같은 시간에 문을 열고 닫았더니 단골이 시간을 맞춰 왔습니다.", tone: "plain", fx: { mind: 1, health: -1 } },
        { label: "메뉴와 시간을 바꿔 본다", line: "영업시간을 늘리고 메뉴판을 새로 쓰자 마감 뒤 장부를 덮는 시간이 늦어졌습니다.", tone: "plain", fx: { skill: 2, health: -1 } },
      ], def: 0,
      note: () => ({ text: `새로 연 사업체의 5년 생존율은 ${num("survival.firm.5y")}%입니다`, id: "survival.firm.5y" }),
    }),
    arc({
      id: "child_leave", title: "아이가 집을 떠납니다", body: "다 큰 {첫째}(이)가 독립하겠다고 해서 방 하나가 비게 됩니다.",
      options: [
        { label: "보내 주고 방을 비워 둔다", line: "{첫째}의 방을 그대로 두고 이불만 한 번씩 털었습니다.", tone: "plain", fx: { mind: 1, bond: -1 }, desc: "아이가 스스로 서게 두지만 집이 조용해집니다." },
        { label: "이삿짐을 같이 싼다", line: "주말 내내 상자를 같이 싸면서 냄비 하나를 몰래 더 넣었습니다.", tone: "good", fx: { bond: 2, health: -1 }, desc: "몸은 고되지만 아이와 마지막 주말을 함께 보냅니다." },
        { label: "보증금을 보태 준다", line: "보증금에 보태라며 봉투를 건네자 {첫째}(이)가 고개를 숙인 채 받았습니다.", tone: "good", fx: { bond: 2, mind: -1 }, cash: -1000 },
      ], def: 0,
    }),
  ].map((e) => [e.id, e]),
);

/** 대기업 준비(P6): 숨은 3배 가중치 대신 보이는 확률로 합격을 굴린다 */
/** 같은 사건이 한 인생에 n번째로 나올 때 쓸 문장 */
export const optLine = (o: EventOption, n: number): string => (o.alt && n > 0 ? o.alt[(n - 1) % o.alt.length] : o.line);

export const BIGCO_CHANCE: ChanceSpec = { base: 35, min: 15, max: 60, bar: "skill", wealth: true, fail: { line: "대기업 공채 최종 면접에서 떨어진 밤, 불합격 문자를 받고 노트북을 덮지 못했습니다.", fx: { mind: -3 } } };
/** 불합격 뒤 해마다 한 번 묻는다(2026-11-10). 입사는 이 선택의 결과로만 일어난다. 한 해 더를 고르면 재도전마다 합격 확률이 오른다(params.bigRetryBoost, D 등급 가정) */
export const BIGCO_RETRY: LifeEvent = {
  id: "bigco_retry", title: "다음 길을 정할 때입니다", body: "대기업 공채에서 떨어져, 한 해 더 준비해 다시 지원할 수도, 눈높이를 낮춰 지원할 수도, 다른 길을 찾을 수도 있습니다.",
  p: 0, when: () => true, layer: "L3", major: true,
  options: [
    { label: "한 해 더 준비한다", line: "한 해 더 준비하기로 하고 책상 앞에 지난 면접 질문을 붙여 두었습니다.", tone: "plain", fx: { skill: 2, mind: -1 }, chance: BIGCO_CHANCE },
    { label: "눈높이를 낮춰 지원한다", line: "대기업 대신 중견과 중소 기업 공고까지 넓혀 지원서를 내며 자기소개서 첫 줄을 새로 썼습니다.", tone: "plain", fx: { mind: 2, skill: -1 } },
    { label: "대기업은 접고 다른 길을 찾는다", line: "대기업의 꿈을 접고 다른 일자리를 알아보기 시작했습니다.", tone: "plain", fx: { mind: 1 } },
  ], def: 2,
};

// ───────── 큰 갈림길(통계상 기본 선택이 0번) ─────────
const big = (e: Omit<LifeEvent, "p" | "when">): LifeEvent => ({ p: 0, when: () => true, layer: "L3", ...e });
export const TRACK_EVENT = big({
  id: "track", major: true, title: "어떤 길로 갈까요?", body: "고등학교를 졸업하고 이제 사회로 나갈 준비를 합니다. 어느 길을 먼저 가고 싶나요?",
  options: [
    { label: "되는 대로 구한다", line: "일자리를 가리지 않고 알아보기 시작했습니다.", tone: "plain", fx: { mind: 1 }, hint: { text: `졸업 후 첫 일자리까지 평균 ${num("events.first_job.months")}개월이 걸립니다`, id: "events.first_job.months" } },
    { label: "대학에 간다", line: "대학에 입학해 공부를 더 하기로 했습니다.", tone: "plain", fx: { skill: 3, mind: -2 } },
    { label: "대기업을 준비한다", line: "대기업 취업을 목표로 준비를 시작했습니다.", tone: "plain", fx: { skill: 4, mind: -3 }, out: [{ kind: "wait", years: 1 }], chance: BIGCO_CHANCE },
    { label: "공무원·공공 분야를 준비한다", line: "공공 분야 시험을 준비하기 시작했습니다.", tone: "plain", fx: { skill: 3, bond: -2 }, out: [{ kind: "wait", years: 2 }] },
    { label: "전문직·자격증을 준비한다", line: "전문 자격을 준비하기 시작했습니다.", tone: "plain", fx: { skill: 4, bond: -3 }, out: [{ kind: "wait", years: 2 }] },
    { label: "예체능·창작의 길을 간다", line: "하고 싶은 일을 향해 길을 잡았습니다.", tone: "plain", fx: { mind: 3, health: -2 }, out: [{ kind: "income", mult: 0.9, years: 10 }, { kind: "wait", years: 1 }] },
  ], def: 0,
  note: () => ({ text: "고등학교 졸업 무렵의 선택으로, 대학은 4년이고 군대는 이 무렵에 다녀오게 됩니다.", id: "events.first_job.months" }),
});
export const STARTUP_EVENT = big({
  id: "startup", major: true, title: "내 가게를 열어 볼까요?", body: "직접 일을 꾸려 볼 기회가 왔는데, 성공하면 내 일이 되지만 새로 연 사업체 가운데 5년 뒤에도 남는 곳은 3곳 중 1곳입니다.",
  options: [
    { label: "대출로 연다", line: "자기 일을 시작했습니다.", tone: "plain", fx: { skill: 3, health: -2 } },
    { label: "규모를 줄여 연다", line: "처음 생각보다 작게 시작하기로 했습니다.", tone: "plain", fx: { skill: 2, health: -1 } },
    { label: "이번엔 접는다", line: "창업 대신 월급을 택했습니다.", tone: "plain", fx: { mind: 2, skill: -1 } },
  ], def: 0,
  note: () => ({ text: `새로 연 사업체의 5년 생존율은 ${num("survival.firm.5y")}%입니다`, id: "survival.firm.5y" }),
});
/** 창업을 하기로 한 뒤 업종을 고른다(2026-11-23 12차 D1). 세 업종만 내밀고, 라벨은 simulate에서 채운다 */
export const SHOP_KIND_EVENT = big({
  id: "shop_kind", major: true, title: "무슨 가게를 열까요?", body: "자리를 알아보며 업종을 세 곳으로 좁혔습니다. 가게마다 손이 가는 일이 다릅니다.",
  options: [
    { label: "첫째", line: "업종을 정했습니다.", tone: "plain", fx: { skill: 1 } },
    { label: "둘째", line: "업종을 정했습니다.", tone: "plain", fx: { skill: 1 } },
    { label: "셋째", line: "업종을 정했습니다.", tone: "plain", fx: { skill: 1 } },
  ], def: 0,
});
export const RETIRE_EVENT = big({
  id: "retire", major: true, title: "은퇴할 때가 됐습니다", body: "일터를 떠날 나이가 됐습니다. 조금 더 일할 수도 있습니다.",
  options: [
    { label: "은퇴한다", line: "일에서 물러나기로 했습니다.", tone: "plain", fx: { health: 1, mind: 2, skill: -1 } },
    { label: "3년 더 일한다", line: "3년 더 일하기로 했습니다.", tone: "plain", fx: { skill: 2, health: -1 } },
  ], def: 0,
  note: () => ({ text: "평생 가장 오래 일한 일자리를 그만둔 평균 나이는 53세입니다(55~79세 조사)", id: "work.longest_job.leave_age.avg" }),
});

/** 정년 카드(2026-11-16 15차): 직장인은 60세에 정년을 맞는다(work.retire.legal_age). 0 계약직으로 더 일한다, 1 은퇴한다. 기본은 엔진이 통계로 정한다 */
export const TEINEN_EVENT = big({
  id: "teinen", major: true, title: "정년이 됐습니다", body: "60세 정년입니다. 계약직으로 몇 해 더 일할 수도, 여기서 일을 마칠 수도 있습니다. 계약직 월급은 정년 전보다 적고 더 오르지 않습니다. 계약은 길어야 70세 무렵까지입니다.",
  options: [
    { label: "계약직으로 더 일한다", line: "정년 뒤에도 계약직으로 일하기로 했습니다.", tone: "plain", fx: { skill: 1, health: -1 } },
    { label: "은퇴한다", line: "정년에 맞춰 일에서 물러나기로 했습니다.", tone: "plain", fx: { health: 1, mind: 2, skill: -1 } },
  ], def: 0,
  note: () => ({ text: `법정 정년은 ${num("work.retire.legal_age")}세 이상이고, 60세 이상 월임금총액은 55~59세의 약 ${Math.round((share("work.wage.total.55_59_60plus", "60세 이상") / share("work.wage.total.55_59_60plus", "55~59세")) * 100) / 100}배입니다`, id: "work.wage.total.55_59_60plus" }),
});
/** 은퇴 카드에 숫자를 붙인다(2026-11-17 5차): 그만두면 월급이 끊기고 연금이 시작되는 때까지의 차이, 3년 더 일하면 월급과 체력 */
export function retireEvent(netNow: number, pensionMonthly: number, years: number): LifeEvent {
  return {
    ...RETIRE_EVENT,
    options: [
      { ...RETIRE_EVENT.options[0], desc: `월급 ${formatMan(netNow)}이 끊기고 퇴직금을 받습니다. ${pensionMonthly > 0 ? `국민연금은 월 약 ${formatMan(Math.round(pensionMonthly))}(가입 ${years}년)` : `국민연금 가입 ${years}년으로 10년이 안 되어 노령연금이 없습니다`}. 몸은 한결 쉽니다.` },
      { ...RETIRE_EVENT.options[1], desc: `세후 월급 ${formatMan(netNow)}을 3년 더 받고 연금 시작도 그만큼 든든해집니다. 대신 체력이 더 듭니다.` },
    ],
  };
}
/** 집 대출 카드(2026-11-17 E): 0 정해진 대로(기본, 돈 변화 없음), 1 통장의 절반까지 앞당겨 갚는다(대출과 통장이 같이 줄고 이자가 준다).
 *  통장에 갚을 돈이 없으면 1은 예전처럼 일을 더 하는 선택(3년 소득 +3%)이다. 숫자는 선택지 아래에 보인다 */
export function homeLoanPrepay(loan: number, bank: number): number {
  return Math.min(Math.round(loan), Math.floor(Math.max(0, bank) * 0.5 / 100) * 100);
}
export function homeLoanEvent(loan: number, bank: number, loanRate: number): LifeEvent {
  const base = ARC_EVENTS.home_loan;
  const x = homeLoanPrepay(loan, bank);
  const o0 = { ...base.options[0], desc: `대출 ${formatMan(Math.round(loan))}과 통장은 그대로, 매달 정해진 원리금만 나갑니다.` };
  if (x <= 0) return { ...base, options: [o0, { ...base.options[1], desc: "통장에 앞당겨 갚을 돈이 없어 3년 동안 일을 늘립니다. 체력이 듭니다." }] };
  const left = Math.round(loan) - x;
  return {
    ...base,
    options: [o0, {
      label: "통장에서 앞당겨 갚는다", line: `통장에서 ${formatMan(x)}을 꺼내 대출을 앞당겨 갚았습니다.${left <= 0 ? " 대출이 모두 끝났습니다." : ""}`, tone: "plain", fx: { mind: 2, skill: -1 }, cash: -x,
      desc: `${left > 0 ? `남은 대출 ${formatMan(left)}` : "대출이 끝납니다"}, 해마다 이자 약 ${formatMan(Math.max(1, Math.round(x * loanRate)))} 줄어듭니다.`,
    }],
  };
}
/** 정년 카드에 숫자를 붙인다: 계약직 세후 월급(지금과 견줘), 은퇴하면 65세부터 연금 월액 */
export function teinenEvent(netNow: number, netAfter: number, pensionMonthly: number, years: number, def: number): LifeEvent {
  return {
    ...TEINEN_EVENT, def,
    options: [
      { ...TEINEN_EVENT.options[0], desc: `세후 월급 ${formatMan(netNow)} → 약 ${formatMan(netAfter)}, 길어야 70세 무렵까지. 퇴직금은 지금 받습니다.` },
      { ...TEINEN_EVENT.options[1], desc: `월급이 끊기고 퇴직금을 받습니다. ${pensionMonthly > 0 ? `65세부터 국민연금 월 약 ${formatMan(Math.round(pensionMonthly))}(가입 ${years}년)` : `국민연금 가입 ${years}년으로 10년이 안 되어 노령연금이 없습니다`}.` },
    ],
  };
}
/** 65세 연금 카드: 일한 햇수(가입 기간)에 따른 노령연금 월액을 보인다. 10년 미만이면 노령연금이 없다는 말로 바꾼다 */
export function pensionEvent(monthly: number, years: number): LifeEvent {
  const base = ARC_EVENTS.pension_start;
  const note = () => ({ text: `가입 10~19년 노령연금 월평균 약 ${Math.round(share("life.pension.by_years", "가입 10~19년") / 10000)}만 원, 20년 이상 약 ${Math.round(share("life.pension.by_years", "가입 20년 이상") / 10000)}만 원(2026년 3월)`, id: "life.pension.by_years" });
  if (monthly > 0) return { ...base, body: `${num("life.pension.start_age")}세가 되어 국민연금 노령연금이 나오기 시작합니다. 일한 ${years}년이 가입 기간으로 잡혀 매달 약 ${Math.round(monthly)}만 원입니다. 생활비를 다시 짜야 합니다.`, note };
  return {
    ...base, title: "연금 나이가 되었습니다",
    body: `${num("life.pension.start_age")}세가 되었지만 국민연금 가입 기간이 10년이 안 되어(일한 해 ${years}년) 노령연금은 나오지 않습니다. 생활비를 다시 짜야 합니다.`,
    options: [{ ...base.options[0], label: "있는 돈에 맞춰 줄인다", line: "가계부를 새로 펴고 한 달에 쓸 돈을 다시 적었습니다." }, { ...base.options[1], line: "동네에서 하루 몇 시간짜리 일을 구해 생활비에 보탰습니다." }],
    note,
  };
}

// ───────── 굴리는 법 바꾸기(2026-11-17 16차, intent/fourth-play-28.md D5) ─────────
/** 굴리는 법 이름 + "으로/로" */
export const investTo = (label: string): string => { const c = label.charCodeAt(label.length - 1) - 0xac00; return label + (c >= 0 && c <= 11171 && c % 28 !== 0 && c % 28 !== 8 ? "으로" : "로"); };
/** 굴리는 법 선택지(첫 월급 카드와 같은 이름과 설명, invest.ts MIXES 번호). 돈 칩과 상태 효과는 없다 */
export const INVEST_WAYS: { label: string; desc?: string }[] = ARC_EVENTS.first_pay.options.map((o) => ({ label: o.label, desc: o.desc }));
/** 크게 오르내린 다음 해에 묻는 카드: 0~5는 MIXES 번호, 기본은 지금 굴리는 법 그대로 */
export function investSwingEvent(cur: number, up: boolean, pct: number): LifeEvent {
  return {
    id: "invest_swing", title: "계속 둘까요, 바꿀까요?", p: 0, when: () => true, layer: "L2", tags: ["돈"],
    body: `지난해 굴린 돈이 ${Math.abs(pct)}% ${up ? "올랐습니다" : "떨어졌습니다"}. ${up ? "주변에서 더 넣으라는 말도 들립니다." : "계좌를 열어 볼 때마다 마음이 무겁습니다."} 굴리는 법을 그대로 둘지, 바꿀지 정합니다. 고르면 다음 해부터 적용합니다.`,
    options: INVEST_WAYS.map((w, i) => ({ label: i === cur ? `${w.label}(지금대로)` : w.label, desc: w.desc, line: i === cur ? "굴리는 법은 그대로 두기로 했습니다." : `남는 돈을 ${investTo(w.label)} 굴리기로 바꿨습니다.`, tone: "plain" as const, fx: {} })),
    def: cur,
  };
}
/** 은퇴 무렵 투자 줄이기 카드: 0 예금으로 옮긴다, 1 절반만 줄인다, 2 지금대로 둔다. 자동 선택은 줄이는 쪽(0) */
export const INVEST_RETIRE_EVENT: LifeEvent = {
  id: "invest_retire", title: "이제 덜 위험하게 굴릴까요?", p: 0, when: () => true, layer: "L2", tags: ["돈"],
  body: "월급이 끊기면 크게 잃은 돈을 다시 메울 시간이 짧습니다. 굴리던 돈을 그대로 둘지, 줄일지 정합니다. 고르면 다음 해부터 적용합니다.",
  options: [
    { label: "예금으로 옮긴다", line: "굴리던 돈을 예금으로 옮겼습니다. 시세 알림을 껐습니다.", tone: "plain", fx: {}, desc: "원금은 그대로이고 이자만 붙습니다." },
    { label: "절반만 줄인다", line: "굴리던 돈의 절반을 예금으로 옮겼습니다.", tone: "plain", fx: {}, desc: "굴리는 몫을 지금의 절반으로 줄입니다." },
    { label: "지금대로 둔다", line: "굴리는 법은 그대로 두기로 했습니다.", tone: "plain", fx: {}, desc: "오르내림이 그대로 통장에 이어집니다." },
  ],
  def: 0,
};

// ───────── 올해의 초점: 한 해 동안 어디에 마음을 쓸지(상태 막대에만 영향) ─────────
export type Focus = "study" | "health" | "people" | "rest" | "endure" | "prep" | "coast";
/** 올해의 초점. endure·prep·coast는 직장 시기의 "태도 3버튼"(2026-11-04 결정). 합은 모두 +1~+2로 맞춘다 */
export const FOCUS: Record<Focus, { label: string; fx: Partial<States>; line?: string }> = {
  study: { label: "공부·일", fx: { skill: 2, mind: -1 } },
  health: { label: "건강", fx: { health: 2 } },
  people: { label: "사람", fx: { bond: 2 } },
  rest: { label: "쉼", fx: { mind: 2, skill: -1 } },
  endure: { label: "버티기", fx: { skill: 2, health: -1 }, line: "올해는 묵묵히 버텨 맡은 일을 다 끝냈고 어깨가 자주 뭉쳤습니다." },
  prep: { label: "이직 준비", fx: { skill: 2, mind: -1 }, line: "퇴근 뒤에 이력서를 고치고 채용 공고를 훑었습니다." },
  coast: { label: "딱 월급만큼", fx: { mind: 2, skill: -1 }, line: "정시에 퇴근하고 일은 딱 월급만큼만 했습니다." },
};
