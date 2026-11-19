// 실직 앞뒤 카드 J1~J6(2026-11-13 2차 플레이 9번). 회사 소문과 감봉 제안은 해마다 오는 사건 풀에 들어가고,
// 일자리를 잃은 해에는 나이와 씨앗값에 따라 권고사직 면담, 구직 첫해, 전 상사의 연락, 쉰이 넘어 다시 일을 찾는 길 가운데 한 장이 나온다.
// 기본 선택(0번)은 기존 인생과 같아 통계 보정에 영향이 없다. 위로금 개월 수와 복귀 확률은 통계가 없어 게임 가정(D 등급)이다.
import type { EventOption, LifeEvent } from "../events";

const working = (c: { status: string }) => c.status === "job";

/** 해마다 오는 사건 풀에 붙는 J1(회사 소문)과 J2(감봉 제안) */
export const JOB_EVENTS: LifeEvent[] = [
  {
    id: "job_rumor", title: "회사에 안 좋은 소문이 돕니다", body: "점심시간마다 회사가 사람을 줄인다는 이야기가 돕니다. 확인된 건 없지만 분위기가 달라졌습니다.", p: 0.05,
    when: (c) => working(c) && !c.pub && c.age >= 33 && c.age <= 56,
    options: [
      { label: "하던 대로 일하며 지켜본다", line: "소문이 도는 동안에도 맡은 일을 평소처럼 끝내고 퇴근할 때마다 메신저 창을 한 번 더 확인했습니다.", tone: "plain", fx: { skill: 2, mind: -1 }, desc: "일은 지키지만 마음이 계속 졸입니다." },
      { label: "몰래 이직 자리를 알아본다", line: "퇴근 뒤 이력서 파일을 열어 마지막 수정 날짜를 오래 들여다보고 채용 사이트에 알림을 걸어 두었습니다.", tone: "plain", fx: { skill: 2, bond: -1 }, desc: "길이 하나 더 생기지만 회사와 마음이 멀어집니다." },
      { label: "동료들과 속내를 나눈다", line: "점심을 먹고 남은 동료들과 커피를 들고 옥상에 올라가 소문의 속사정을 낮은 목소리로 나눴습니다.", tone: "plain", fx: { bond: 3, skill: -2 }, desc: "혼자가 아니라는 위로는 얻지만 일에 쓸 시간이 줄어듭니다." },
    ], def: 0, tags: ["일", "실직전"], cooldown: 8, layer: "L2",
  },
  {
    id: "pay_talk", title: "올해 연봉 협상", body: "연봉 협상 철이 돌아왔습니다. 통보받은 인상률을 그대로 받아들일 수도 있고, 이야기를 꺼내 볼 수도 있습니다. (협상한 직장인 가운데 인상 받은 비율은 61%, 평균 인상률 7.5%, 인크루트 2026 조사)", p: 0.06,
    when: (c) => working(c) && c.age >= 27 && c.age <= 55,
    options: [
      { label: "통보받은 대로 받아들인다", line: "통보서에 적힌 인상률을 확인하고 별말 없이 서명했습니다.", tone: "plain", fx: { mind: 1 }, desc: "마음은 편하지만 올해 월급은 회사가 정한 대로입니다." },
      { label: "성과를 정리해 인상을 요청한다", line: "한 해 동안 한 일을 표로 정리해 팀장 앞에 내밀고 연봉을 올려 달라고 말했습니다.", tone: "plain", fx: { skill: 2, mind: -1 }, out: [{ kind: "income", mult: 1.03, years: 5 }], chance: { base: 60, min: 35, max: 85, bar: "skill", fail: { line: "팀장은 올해는 어렵다고 답했고, 통보받은 인상률 그대로 서명했습니다.", fx: { mind: -1 } } }, desc: "받아들여질 수도 있고 아닐 수도 있지만, 말하지 않으면 올라가지 않습니다." },
      { label: "다른 회사 제안을 내밀며 협상한다", line: "다른 회사에서 받은 제안서를 책상 위에 올려 두고 지금 조건을 다시 이야기하자고 했습니다.", tone: "plain", fx: { skill: 2, bond: -2 }, out: [{ kind: "income", mult: 1.06, years: 5 }], chance: { base: 45, min: 25, max: 75, bar: "skill", fail: { line: "제안서를 내밀었지만 그 조건은 안 된다는 답이 돌아왔고, 이후 회의에서 팀장과 눈을 덜 마주쳤습니다.", fx: { bond: -2, mind: -1 } } }, desc: "더 받을 수 있지만 회사와 사이가 서먹해집니다." },
    ], def: 0, tags: ["일", "연봉"], cooldown: 5, layer: "L2",
  },
  {
    id: "pay_cut", title: "월급을 줄이자는 제안", body: "회사가 어려워져 3년 동안 월급을 줄이자는 제안이 왔습니다. 받아들이면 회사는 버티지만 내 월급은 줄어듭니다.", p: 0.04,
    when: (c) => working(c) && !c.pub && c.age >= 40 && c.age <= 58,
    options: [
      { label: "거절하고 지금 조건을 지킨다", line: "감봉 동의서에 서명하지 않고 면담실을 나왔고, 그 뒤로 팀장의 인사가 짧아졌습니다.", tone: "plain", fx: { mind: 2, bond: -1 }, desc: "월급은 지키지만 회사 안에서 눈치가 따라옵니다." },
      { label: "받아들이고 함께 버틴다", line: "감봉에 동의하고 서명한 뒤 월급 명세서에서 줄어든 숫자에 볼펜으로 밑줄을 그었습니다.", tone: "plain", fx: { bond: 2, mind: -1 }, out: [{ kind: "income", mult: 0.9, years: 3 }], desc: "월급이 줄지만 회사와 동료 사이의 믿음이 남습니다." },
      { label: "다른 조건을 요구한다", line: "월급을 줄이는 대신 쉬는 날을 늘려 달라고 조건을 되돌려 보냈습니다.", tone: "plain", fx: { skill: 2, mind: -1 }, out: [{ kind: "income", mult: 0.95, years: 3 }], desc: "줄어드는 폭은 작아지지만 줄어드는 건 같습니다." },
    ], def: 0, tags: ["일", "감봉"], cooldown: 8, layer: "L2",
  },
];

/** 일자리를 잃은 해의 카드가 엔진에 남기는 결과: 위로금(직전 월 소득의 몇 배), 다니던 회사로 돌아갈 확률(없으면 기본값) */
export interface LossPick { months?: number; back?: number }
export interface LossCard { event: LifeEvent; picks: LossPick[] }

const card = (id: string, title: string, body: string, options: EventOption[], picks: LossPick[]): LossCard => ({
  event: { id, title, body, p: 0, when: () => true, def: 0, major: true, layer: "L3", tags: ["일", "실직"], options },
  picks,
});

/** 나이대 말(2026-11-17 E: 80세에도 "쉰이 넘어"라고 하던 것) */
export const overAge = (age: number): string => (age >= 90 ? "아흔이" : age >= 80 ? "여든이" : age >= 70 ? "일흔이" : age >= 60 ? "예순이" : "쉰이");

/** 일자리를 잃은 해에 묻는 카드(쉰 살부터는 쉰이 넘어 다시 일을 찾는 길). 난수 없이 나이와 씨앗값으로 고른다 */
export function lossCardFor(age: number, seed: number, company: string): LossCard {
  if (age >= 50) {
    return card("job_after50", `${overAge(age)} 넘어 다시 일을 찾는 길`, `${company}를 나온 뒤 면접마다 나이가 걸림돌이 됩니다. 경력을 살릴지, 새 길을 볼지 정해야 합니다.`, [
      { label: "경력을 살려 계약직 자리를 받는다", line: "면접관이 나보다 한참 어렸지만 경력을 인정한다는 말에 계약직 제안서를 받아 들었습니다.", alt: ["이력서의 마지막 줄이 가장 오래된 회사 이름이라는 걸 다시 확인하고 계약직 자리에 서명했습니다.", "계약 기간이 적힌 서류에 이름을 쓰며 이번에는 오래 다니자고 혼잣말을 했습니다."], tone: "plain", fx: { mind: 2, skill: -1 }, desc: "일은 이어지지만 월급과 안정이 줄어듭니다." },
      { label: "작은 가게를 열어 본다", line: "퇴직금을 꺼내 작은 가게 자리를 알아보러 부동산 문을 처음 밀고 들어갔습니다.", tone: "plain", fx: { skill: 2, health: -1 }, out: [{ kind: "shop", years: 0 }], desc: "내 일이 되지만 빚과 폐업의 위험을 안습니다." },
      { label: "한 해 쉬며 기다린다", line: "이른 아침 동네 산책을 시작하고 채용 공고는 일주일에 한 번만 보기로 했습니다.", tone: "plain", fx: { health: 2, mind: -1 }, out: [{ kind: "seek", years: 1 }], desc: "몸과 마음은 쉬지만 통장이 줄고 빈 이력서 기간이 길어집니다." },
    ], [{}, {}, {}]);
  }
  const kind = (seed + age) % 3;
  if (kind === 0) {
    return card("job_notice", "나가 달라는 면담을 받았습니다", `${company}에서 인사팀 면담이 잡혔습니다. 회사는 조건을 내놓았고 어떻게 응할지 정해야 합니다.`, [
      { label: "조건을 받아들이고 조용히 나온다", line: "면담 조건을 받아들이고 책상 서랍의 물건을 종이 상자 하나에 담아 나왔습니다.", alt: ["면담실에서 서류에 서명하고 사원증을 반납한 채 로비를 걸어 나왔습니다.", "마지막 출근 날 팀원들과 어색한 인사를 나누고 짐 상자를 들고 엘리베이터를 탔습니다."], tone: "plain", fx: { mind: 2, bond: -1 }, desc: "다툼은 없지만 받는 돈은 정해진 만큼입니다." },
      { label: "위로금을 더 받으려 협상한다", line: "면담에서 위로금을 더 달라고 조건을 하나하나 따졌고 합의서가 몇 번 고쳐졌습니다.", tone: "plain", fx: { skill: 2, mind: -1 }, desc: "위로금이 조금 늘지만 이 회사로 돌아갈 길이 좁아집니다." },
      { label: "희망퇴직으로 목돈을 받고 나온다", line: "희망퇴직 신청서를 내고 위로금이 들어온 통장을 열어 보며 한동안 현관에 앉아 있었습니다.", tone: "plain", fx: { mind: 2, skill: -1 }, desc: "목돈이 들어오지만 이 회사로 돌아올 길은 닫힙니다." },
    ], [{}, { months: 3, back: 0.15 }, { months: 12, back: 0 }]);
  }
  if (kind === 1) {
    return card("job_first_year", "일자리를 잃은 첫해", `${company}를 나온 첫해입니다. 구직급여는 일한 햇수에 따라 몇 달 나오고, 그 안에 다음 자리를 찾아야 합니다.`, [
      { label: "구직급여를 받으며 차분히 찾는다", line: "구직급여가 들어오는 날을 달력에 표시하고 오전에는 이력서를, 오후에는 도서관에서 공부를 했습니다.", alt: ["구직급여 신청 창구에서 번호표를 받고 앉아 있던 의자가 유난히 딱딱했습니다.", "고용센터 교육 일정표를 냉장고에 붙이고 아침마다 같은 시간에 집을 나섰습니다."], tone: "plain", fx: { mind: 2, skill: -1 }, desc: "생활은 버티지만 빈 시간이 길어집니다." },
      { label: "눈높이를 낮춰 바로 지원한다", line: "연봉 조건을 가리지 않고 지원서를 여러 군데 내자 면접 일정이 달력에 빼곡해졌습니다.", tone: "plain", fx: { skill: 2, mind: -1 }, out: [{ kind: "income", mult: 0.95, years: 5 }], desc: "자리는 빨리 구하지만 월급이 이전보다 낮게 시작합니다." },
      { label: "배우며 한 해 더 준비한다", line: "직업 훈련 과정에 등록해 매일 아침 낯선 교실 맨 뒷자리에 앉았습니다.", tone: "plain", fx: { skill: 3, mind: -2 }, out: [{ kind: "seek", years: 1 }], desc: "더 나은 자리를 노리지만 쉬는 기간이 한 해 늘어납니다." },
    ], [{}, {}, {}]);
  }
  return card("job_old_boss", "전 직장 상사의 연락", `${company}의 예전 상사에게서 전화가 왔습니다. 사람이 필요하다며 돌아올 생각이 있느냐고 묻습니다.`, [
    { label: "고맙지만 다른 곳을 먼저 알아본다", line: "고맙다는 말과 함께 다른 곳을 먼저 알아보겠다고 답하고, 전화를 끊은 뒤 창밖에서 눈을 떼지 못했습니다.", alt: ["전화를 끊고 나서야 휴대폰을 쥔 손바닥이 땀으로 젖어 있다는 걸 알았습니다."], tone: "plain", fx: { skill: 2, bond: -1 }, desc: "새 길을 열어 두지만 확실한 자리는 사라집니다." },
    { label: "복귀 제안을 받아들인다", line: "복귀 제안을 받아들이고 한 직급 아래에서 다시 시작하는 조건에 서명했습니다.", tone: "plain", fx: { bond: 2, skill: -1 }, desc: "익숙한 일터로 바로 돌아가지만 직급과 월급은 내려갑니다." },
    { label: "조건을 들어 보고 답을 미룬다", line: "조건을 들어 보고 며칠 뒤에 답하겠다고 하자 상사가 천천히 생각해 보라고 말했습니다.", tone: "plain", fx: { mind: 2, bond: -1 }, desc: "선택지를 둘 다 쥐지만 상사의 기다림이 길지 않을 수 있습니다." },
  ], [{ back: 0 }, { back: 1 }, { back: 0.7 }]);
}
