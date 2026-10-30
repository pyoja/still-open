// 해마다 한 번쯤 오는 사건. 작은 선택이며 효과는 상태 4개(건강·마음·역량·관계)에만 미친다.
// 소득·집·결혼 같은 통계로 맞춘 값은 건드리지 않는다(통계 시험을 지키기 위해). 무거운 주제는 장면 없이 자료 줄과 도움받을 곳만 둔다.
import { dist, num, share } from "../engine/data";
import type { Marital, Status } from "./simulate";
import type { Sex } from "./tables";

export interface States { health: number; mind: number; skill: number; bond: number }
export const STATE_NAME: Record<keyof States, string> = { health: "건강", mind: "마음", skill: "역량", bond: "관계" };

export interface Ctx {
  age: number;
  sex: Sex;
  status: Status;
  marital: Marital;
  children: number;
  owner: boolean;
  sido: string;
}
export interface EventOption { label: string; line: string; tone: "good" | "bad" | "plain"; fx: Partial<States> }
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
}

const working = (c: Ctx) => c.status === "job" || c.status === "selfemp";
const between = (c: Ctx, lo: number, hi: number) => c.age >= lo && c.age <= hi;
const schoolLevel = (age: number) => (age <= 12 ? "초등학교" : age <= 15 ? "중학교" : "고등학교");
const minWage = () => num("events.wage.minimum").toLocaleString("ko-KR");

export const EVENTS: LifeEvent[] = [
  {
    id: "tutoring", title: "학원을 더 보낼까요?", body: "주변 친구들이 학원을 늘리고 있습니다.", p: 0.12,
    when: (c) => between(c, 8, 17),
    options: [
      { label: "학원을 늘린다", line: "학원이 하나 늘었습니다.", tone: "plain", fx: { skill: 4, mind: -3 } },
      { label: "지금 그대로 둔다", line: "학원을 늘리지 않았습니다.", tone: "plain", fx: { mind: 2 } },
    ], def: 1,
    note: (c) => ({ text: `${schoolLevel(c.age)} 학생의 ${share("school.tutoring.participation", schoolLevel(c.age))}%가 사교육을 받습니다`, id: "school.tutoring.participation" }),
  },
  {
    id: "school_hard", title: "학교생활이 힘든 해", body: "친구 관계가 어려운 한 해였습니다. 구체적인 장면은 보여 드리지 않습니다. 힘들면 117(학교폭력 신고)이나 1388(청소년 상담)에 전화할 수 있습니다.", p: 0.05,
    when: (c) => between(c, 9, 17),
    options: [
      { label: "믿을 만한 어른에게 말한다", line: "어른에게 어렵게 이야기를 꺼냈습니다.", tone: "good", fx: { mind: 3, bond: 4 } },
      { label: "혼자 견딘다", line: "혼자 견딘 힘든 해였습니다.", tone: "bad", fx: { mind: -9, bond: -3 } },
    ], def: 0,
    note: () => ({ text: `초·중·고 학생 ${num("school.violence.victim_rate.all")}%가 한 해 동안 피해를 겪었다고 답했습니다`, id: "school.violence.victim_rate.all" }),
  },
  {
    id: "part_time", title: "아르바이트를 시작할까요?", body: "용돈과 경험이 필요한 때입니다.", p: 0.15,
    when: (c) => between(c, 18, 25) && (c.status === "college" || c.status === "prep" || c.status === "seeking"),
    options: [
      { label: "시작한다", line: "아르바이트를 시작했습니다.", tone: "good", fx: { skill: 3, mind: -2, bond: 1 } },
      { label: "공부와 준비에 집중한다", line: "아르바이트 없이 한 해를 보냈습니다.", tone: "plain", fx: { skill: 1 } },
    ], def: 0,
    note: () => ({ text: `최저임금은 시간당 ${minWage()}원입니다`, id: "events.wage.minimum" }),
  },
  {
    id: "exam_prep", title: "시험 준비냐, 일단 취업이냐", body: "합격이 확실하지 않은 길을 더 갈지 정해야 합니다.", p: 0.15,
    when: (c) => between(c, 22, 30) && (c.status === "prep" || c.status === "seeking"),
    options: [
      { label: "시험 준비를 이어 간다", line: "시험 준비를 한 해 더 이어 갔습니다.", tone: "plain", fx: { skill: 3, mind: -5, bond: -2 } },
      { label: "일단 일자리를 구한다", line: "눈높이를 낮춰 일자리를 알아봤습니다.", tone: "plain", fx: { mind: 1, bond: 1 } },
    ], def: 1,
    note: () => ({ text: `졸업 후 첫 일자리까지 평균 ${num("events.first_job.months")}개월이 걸립니다`, id: "events.first_job.months" }),
  },
  {
    id: "first_pay", title: "월급을 어떻게 쓸까요?", body: "월급이 통장에 들어왔습니다.", p: 0.08,
    when: (c) => working(c) && between(c, 23, 32),
    options: [
      { label: "꼬박꼬박 저축한다", line: "월급의 상당 부분을 저축했습니다.", tone: "good", fx: { mind: 2 } },
      { label: "나를 위해 쓴다", line: "스스로에게 선물을 했습니다.", tone: "plain", fx: { mind: 4, bond: 1 } },
    ], def: 0,
    note: () => ({ text: `은행 정기예금 평균 금리는 연 ${dist("money.deposit_rate.annual").at(-1)!.value}%입니다`, id: "money.deposit_rate.annual" }),
  },
  {
    id: "overtime", title: "야근이 많은 해", body: "일이 몰려 퇴근이 늦어집니다.", p: 0.1,
    when: (c) => working(c) && between(c, 26, 50),
    options: [
      { label: "버틴다", line: "야근을 버티며 일을 해냈습니다.", tone: "plain", fx: { skill: 4, health: -6, mind: -4 } },
      { label: "선을 긋는다", line: "퇴근 시간을 지키기로 했습니다.", tone: "good", fx: { health: 2, mind: 3, skill: -1 } },
    ], def: 1,
  },
  {
    id: "job_offer", title: "이직 제안이 왔습니다", body: "다른 회사에서 연락이 왔습니다.", p: 0.08,
    when: (c) => c.status === "job" && between(c, 27, 50),
    options: [
      { label: "옮긴다", line: "새 직장으로 옮겼습니다.", tone: "plain", fx: { skill: 3, mind: 2, bond: -3 } },
      { label: "남는다", line: "지금 직장에 남기로 했습니다.", tone: "plain", fx: { bond: 2 } },
    ], def: 1,
    note: (c) => ({ text: `${c.age < 30 ? "15~29세" : c.age < 40 ? "30~39세" : "40~49세"}의 한 해 이직(일터 이동) 비율은 ${share("work.job_move.rate.by_age", c.age < 30 ? "15-29세" : c.age < 40 ? "30-39세" : "40-49세")}%입니다`, id: "work.job_move.rate.by_age" }),
  },
  {
    id: "promotion", title: "승진 제안", body: "책임이 늘고 월급도 늘어납니다.", p: 0.06,
    when: (c) => c.status === "job" && between(c, 30, 55),
    options: [
      { label: "받는다", line: "승진했습니다.", tone: "good", fx: { skill: 5, health: -3, mind: 1 } },
      { label: "사양한다", line: "승진 제안을 사양했습니다.", tone: "plain", fx: { mind: 2 } },
    ], def: 0,
  },
  {
    id: "checkup", title: "건강검진에서 이상 소견", body: "정밀검사를 받아 보라는 안내가 나왔습니다.", p: 0.08,
    when: (c) => between(c, 40, 75),
    options: [
      { label: "바로 정밀검사를 받는다", line: "정밀검사를 받았고 다행히 큰 문제는 아니었습니다.", tone: "good", fx: { health: 3, mind: -2 } },
      { label: "바빠서 미룬다", line: "검사를 미뤘습니다.", tone: "bad", fx: { health: -5 } },
    ], def: 0,
    note: () => ({ text: `사망자 중 ${num("events.health.cancer_share")}%가 암으로 숨집니다`, id: "events.health.cancer_share" }),
  },
  {
    id: "burnout", title: "번아웃", body: "아침에 일어나기가 힘듭니다.", p: 0.04,
    when: (c) => working(c) && between(c, 30, 55),
    options: [
      { label: "잠시 쉰다", line: "한동안 쉬며 마음을 돌봤습니다.", tone: "good", fx: { mind: 8, skill: -2 } },
      { label: "그냥 버틴다", line: "쉬지 못하고 버텼습니다.", tone: "bad", fx: { mind: -10, health: -4 } },
    ], def: 0,
  },
  {
    id: "rent_renewal", title: "전·월세 계약 갱신", body: "집주인이 계약 갱신을 이야기합니다.", p: 0.08,
    when: (c) => !c.owner && between(c, 25, 60),
    options: [
      { label: "인상분을 받아들이고 남는다", line: "임대료 인상을 받아들이고 계속 살기로 했습니다.", tone: "plain", fx: { mind: -2 } },
      { label: "이사한다", line: "더 맞는 집을 찾아 이사했습니다.", tone: "plain", fx: { mind: -1, bond: -2, health: -1 } },
    ], def: 0,
    note: () => ({ text: `임대료 인상 상한은 ${num("events.rent.increase_cap")}%입니다`, id: "events.rent.increase_cap" }),
  },
  {
    id: "child_care", title: "육아가 힘든 해", body: "아이를 돌보느라 하루가 모자랍니다.", p: 0.1,
    when: (c) => c.children > 0 && between(c, 28, 45),
    options: [
      { label: "함께 나눠 맡는다", line: "육아를 함께 나눠 맡았습니다.", tone: "good", fx: { bond: 4, mind: 2 } },
      { label: "혼자 떠안는다", line: "육아를 혼자 떠안은 힘든 해였습니다.", tone: "bad", fx: { mind: -6, health: -3 } },
    ], def: 0,
    note: () => ({ text: `출생아 부모 중 육아휴직 사용률: 어머니 ${share("family.parental_leave.rate.by_parent", "어머니")}%, 아버지 ${share("family.parental_leave.rate.by_parent", "아버지")}%`, id: "family.parental_leave.rate.by_parent" }),
  },
  {
    id: "care_parents", title: "부모님 돌봄", body: "부모님의 건강이 나빠졌습니다.", p: 0.08,
    when: (c) => between(c, 48, 65),
    options: [
      { label: "형제와 나눠 맡는다", line: "형제와 부모님 돌봄을 나눴습니다.", tone: "good", fx: { bond: 3, health: -2 } },
      { label: "요양 서비스를 알아본다", line: "요양 서비스를 알아보고 도움을 받았습니다.", tone: "plain", fx: { mind: -1 } },
      { label: "혼자 돌본다", line: "부모님을 혼자 돌보며 지친 해였습니다.", tone: "bad", fx: { health: -6, mind: -5, bond: 2 } },
    ], def: 1,
    note: () => ({ text: `노인장기요양 인정자는 ${num("events.care.longterm").toLocaleString("ko-KR")}명입니다`, id: "events.care.longterm" }),
  },
  {
    id: "loneliness", title: "외로운 해", body: "연락하는 사람이 줄었습니다.", p: 0.1,
    when: (c) => c.age >= 60,
    options: [
      { label: "모임에 나간다", line: "동네 모임에 나가기 시작했습니다.", tone: "good", fx: { bond: 5, mind: 4 } },
      { label: "집에 머문다", line: "집에 머물며 외로운 해를 보냈습니다.", tone: "bad", fx: { mind: -4, bond: -2 } },
    ], def: 0,
    note: () => ({ text: `어려울 때 의지할 사람이 있다고 답한 비율은 ${num("health.social_support.korea")}%입니다`, id: "health.social_support.korea" }),
  },
  {
    id: "senior_job", title: "은퇴 뒤의 일", body: "일을 완전히 놓기에는 이릅니다.", p: 0.12,
    when: (c) => c.status === "retired" && between(c, 58, 72),
    options: [
      { label: "일자리를 구한다", line: "은퇴 뒤에도 일자리를 구해 일했습니다.", tone: "plain", fx: { mind: 2, health: -2, bond: 2 } },
      { label: "쉰다", line: "일을 내려놓고 쉬었습니다.", tone: "plain", fx: { health: 1, mind: 1 } },
    ], def: 1,
  },
  {
    id: "grandchild", title: "손주 돌봄 부탁", body: "자녀가 손주를 맡아 달라고 합니다.", p: 0.08,
    when: (c) => c.children > 0 && c.age >= 58 && c.age <= 78,
    options: [
      { label: "돌봐 준다", line: "손주를 돌보며 정이 깊어졌습니다.", tone: "good", fx: { bond: 4, health: -3, mind: 2 } },
      { label: "정중히 사양한다", line: "체력이 따라 주지 않아 정중히 사양했습니다.", tone: "plain", fx: { health: 1 } },
    ], def: 0,
  },
  {
    id: "hobby", title: "취미를 시작할까요?", body: "시간이 조금 생겼습니다.", p: 0.08,
    when: (c) => between(c, 20, 70),
    options: [
      { label: "시작한다", line: "새 취미를 시작했습니다.", tone: "good", fx: { mind: 4, bond: 2 } },
      { label: "바빠서 못 한다", line: "취미 없이 바쁘게 지냈습니다.", tone: "plain", fx: {} },
    ], def: 0,
  },
  {
    id: "friends", title: "오랜 친구의 연락", body: "오랜만에 만나자는 연락이 왔습니다.", p: 0.06,
    when: (c) => between(c, 20, 55),
    options: [
      { label: "만난다", line: "오랜 친구를 만나 한참을 웃었습니다.", tone: "good", fx: { bond: 4, mind: 2 } },
      { label: "다음으로 미룬다", line: "약속을 미루다 연락이 뜸해졌습니다.", tone: "plain", fx: { bond: -2 } },
    ], def: 0,
  },
  {
    id: "blind_date", title: "소개팅 제안", body: "지인이 소개해 주고 싶은 사람이 있다고 합니다.", p: 0.1,
    when: (c) => c.marital === "single" && between(c, 22, 38),
    options: [
      { label: "나가 본다", line: "소개팅에 나갔습니다.", tone: "plain", fx: { bond: 2, mind: 1 } },
      { label: "거절한다", line: "소개팅을 정중히 거절했습니다.", tone: "plain", fx: {} },
    ], def: 0,
    note: () => ({ text: `전체 가구의 ${num("family.single_household.rate.national")}%가 1인 가구입니다`, id: "family.single_household.rate.national" }),
  },
  {
    id: "drinking", title: "술자리가 잦은 해", body: "회식과 모임이 이어집니다.", p: 0.06,
    when: (c) => between(c, 22, 55),
    options: [
      { label: "줄인다", line: "술자리를 줄였습니다.", tone: "good", fx: { health: 3, bond: -1 } },
      { label: "그대로 어울린다", line: "술자리가 이어진 한 해였습니다.", tone: "plain", fx: { health: -3, bond: 2 } },
    ], def: 1,
    note: (c) => ({ text: `${c.sido}의 고위험음주율은 ${dist("health.high_risk_drinking.sido").find((d) => d.label === c.sido)!.value}%입니다`, id: "health.high_risk_drinking.sido" }),
  },
  {
    id: "exercise", title: "운동을 시작할까요?", body: "몸이 예전 같지 않습니다.", p: 0.07,
    when: (c) => between(c, 30, 70),
    options: [
      { label: "시작한다", line: "꾸준히 운동하기 시작했습니다.", tone: "good", fx: { health: 5, mind: 2 } },
      { label: "다음에 한다", line: "운동은 계속 미뤘습니다.", tone: "plain", fx: { health: -1 } },
    ], def: 0,
  },
  {
    id: "military_year", title: "군 생활 중", body: "쉬는 시간을 어떻게 보낼까요?", p: 0.4,
    when: (c) => c.status === "military",
    options: [
      { label: "책과 자격증 공부를 한다", line: "군 복무 중 공부를 이어 갔습니다.", tone: "good", fx: { skill: 3, mind: 1 } },
      { label: "운동과 동료와의 시간을 즐긴다", line: "함께 복무한 동료들과 끈끈해졌습니다.", tone: "good", fx: { health: 3, bond: 3 } },
    ], def: 1,
  },
  {
    id: "long_search", title: "구직이 길어지는 해", body: "지원서를 낼수록 마음이 지칩니다.", p: 0.35,
    when: (c) => c.status === "seeking" && c.age >= 30,
    options: [
      { label: "눈높이를 조정한다", line: "눈높이를 조정해 지원했습니다.", tone: "plain", fx: { mind: -2 } },
      { label: "자격증·교육을 받는다", line: "교육을 받으며 다시 준비했습니다.", tone: "plain", fx: { skill: 3, mind: -3 } },
    ], def: 1,
    note: (c) => ({ text: `${c.age < 40 ? "30~34세" : c.age < 50 ? "40~49세" : "50~59세"} 실업률은 ${share("work.unemployment.by_age", c.age < 40 ? "30~34세" : c.age < 50 ? "40~49세" : "50~59세")}%입니다`, id: "work.unemployment.by_age" }),
  },
  {
    id: "after_divorce", title: "이혼 뒤", body: "생활이 크게 달라졌습니다.", p: 0.15,
    when: (c) => c.marital === "divorced",
    options: [
      { label: "주변에 도움을 청한다", line: "가까운 사람들에게 도움을 청했습니다.", tone: "good", fx: { bond: 4, mind: 3 } },
      { label: "혼자 추스른다", line: "혼자 마음을 추스른 시간이었습니다.", tone: "plain", fx: { mind: -3, bond: -2 } },
    ], def: 0,
    note: () => ({ text: `연간 이혼은 ${num("family.divorce.count").toLocaleString("ko-KR")}건입니다`, id: "family.divorce.count" }),
  },
  {
    id: "after_widow", title: "배우자를 보낸 해", body: "집이 많이 조용해졌습니다.", p: 0.2,
    when: (c) => c.marital === "widowed",
    options: [
      { label: "가족·이웃과 시간을 보낸다", line: "가족과 이웃 곁에서 슬픔을 나눴습니다.", tone: "good", fx: { bond: 4, mind: 3 } },
      { label: "혼자 견딘다", line: "혼자 오래 슬픔을 견뎠습니다.", tone: "bad", fx: { mind: -6, health: -2 } },
    ], def: 0,
  },
  {
    id: "shop_slump", title: "가게 매출이 떨어졌습니다", body: "손님이 눈에 띄게 줄었습니다.", p: 0.1,
    when: (c) => c.status === "selfemp",
    options: [
      { label: "버티며 방법을 찾는다", line: "매출이 떨어졌지만 방법을 찾으며 버텼습니다.", tone: "plain", fx: { mind: -4, skill: 3 } },
      { label: "접는 것을 생각한다", line: "문을 닫는 일을 진지하게 고민했습니다.", tone: "bad", fx: { mind: -6, health: -2 } },
    ], def: 0,
    note: () => ({ text: `새로 연 사업체의 5년 생존율은 ${num("survival.firm.5y")}%입니다`, id: "survival.firm.5y" }),
  },
];

export const START_STATES: States = { health: 85, mind: 70, skill: 10, bond: 60 };

const clamp = (v: number) => Math.max(0, Math.min(100, v));

/** 해마다 저절로 일어나는 변화: 나이 들며 건강이 닳고, 마음은 제자리로 돌아오고, 일하거나 공부하면 역량이 쌓인다 */
export function driftStates(s: States, c: Ctx): States {
  const learning = c.status === "school" || c.status === "college" || working(c) || c.status === "military";
  return {
    health: clamp(s.health - (c.age > 35 ? 0.2 + (c.age - 35) * 0.02 : 0.05)),
    mind: clamp(s.mind + (68 - s.mind) * 0.1),
    skill: clamp(s.skill + (learning ? (c.age < 30 ? 3 : 1) : c.status === "retired" ? -0.5 : -0.2)),
    bond: clamp(s.bond + (c.marital === "married" ? 0.4 : 0) + (c.status === "seeking" ? -0.3 : 0) + (60 - s.bond) * 0.03),
  };
}

export function applyFx(s: States, fx: Partial<States>): States {
  return { health: clamp(s.health + (fx.health ?? 0)), mind: clamp(s.mind + (fx.mind ?? 0)), skill: clamp(s.skill + (fx.skill ?? 0)), bond: clamp(s.bond + (fx.bond ?? 0)) };
}
