// 사건 카드 40장. 상황 → 통계 띠(숫자는 data id로 출처·연도를 따라온다) → 선택지.
// effect는 엔진이 연결될 때 쓰는 숫자(올해 매출 변화율, 통장 증감 원, 체력 증감, close=그 자리에서 접기).
// chips는 화면에 보일 ▲▼ 글자. 회사·가게 이름은 지어내고 실제 브랜드를 쓰지 않는다.
import type { Path } from "../engine/params";

const 만 = 10_000;

export interface CardEffect {
  rev?: number;
  cash?: number;
  stamina?: number;
  close?: boolean;
  sell?: boolean; // 가게를 넘기고 떠난다(폐업이 아니라 양도)
}

export interface CardChoice {
  label: string;
  chips: string[];
  effect: CardEffect;
}

export interface Card {
  id: string;
  paths: Path[];
  title: string;
  stat: string; // 통계 띠 문장. 출처·연도는 ids의 데이터에서 붙는다
  ids: string[];
  situation: string;
  note?: string; // 기사 인용·2차 자료 같은 단서
  minYear?: number; // 이 해 이후에만 나온다(넘기자는 제안은 자리 잡은 뒤에)
  choices: CardChoice[];
}

const SHOP: Path[] = ["cafe", "chicken"];
const ALL: Path[] = ["cafe", "chicken", "online", "ai"];

export const CARDS: Card[] = [
  // ───── 공통 (12) ─────
  {
    id: "common-recession",
    paths: ALL,
    title: "경기가 얼어붙었다는 뉴스가 이어집니다",
    stat: "1980년 이후 46년 중 경제가 뒷걸음질한 해는 3번(1980·1998·2020)입니다",
    ids: ["events.economy.negative_growth_years"],
    situation: "손님이 눈에 띄게 줄었습니다. 이런 해가 언제 끝날지는 아무도 모릅니다.",
    choices: [
      { label: "비용을 줄이고 버틴다", chips: ["통장 지킴", "평판 ▼"], effect: { rev: -0.05, cash: 150 * 만 } },
      { label: "할인 행사로 손님을 부른다", chips: ["매출 ▲", "마진 ▼"], effect: { rev: 0.04, cash: -200 * 만 } },
      { label: "메뉴(상품)를 줄여 단순하게 운영한다", chips: ["비용 ▼", "매출 ▼"], effect: { rev: -0.08, cash: 250 * 만 } },
    ],
  },
  {
    id: "common-health",
    paths: ALL,
    title: "몇 달째 잠을 못 자고 무릎이 아픕니다",
    stat: "폐업을 생각하는 소상공인의 34.4%가 건강 악화 등 개인 사정을 이유로 듭니다",
    ids: ["survival.closure.plan_reasons"],
    situation: "병원에서는 한동안 쉬는 게 좋겠다고 합니다. 가게는 사장님 없이 돌아가기 어려워요.",
    choices: [
      { label: "일주일 쉬고, 그동안 아르바이트생에게 맡긴다", chips: ["비용 ▲", "체력 ▲"], effect: { cash: -120 * 만, stamina: 15 } },
      { label: "아파도 계속 일한다", chips: ["체력 ▼▼", "쓰러질 위험 ▲"], effect: { stamina: -25 } },
      { label: "가게를 잠시 닫고 치료에 집중한다", chips: ["매출 ▼▼(몇 달)", "체력 ▲▲", "평판 ▼"], effect: { rev: -0.2, stamina: 30 } },
    ],
  },
  {
    id: "common-loan-rate",
    paths: ALL,
    title: "대출 이자 고지서가 눈에 들어옵니다",
    stat: "자영업자 대출 평균 금리는 연 4.63%이고, 정책자금은 3.11%입니다",
    ids: ["store.loan.interest_rate", "store.loan.interest_rate_policy_fund"],
    situation: "매달 나가는 이자가 생각보다 큽니다. 갈아탈 수 있는 낮은 금리 상품이 있다고 들었어요.",
    note: "정책자금은 심사가 있고 모두에게 열려 있지 않습니다.",
    choices: [
      { label: "정책자금으로 갈아타 본다(서류가 많다)", chips: ["이자 ▼", "체력 ▼"], effect: { cash: 90 * 만, stamina: -8 } },
      { label: "남는 돈으로 빚을 조금 갚는다", chips: ["빚 ▼", "통장 ▼"], effect: { cash: -100 * 만 } },
      { label: "지금 그대로 둔다", chips: ["변화 없음"], effect: {} },
    ],
  },
  {
    id: "common-insurance",
    paths: ALL,
    title: "자영업자도 고용보험에 들 수 있다고 합니다",
    stat: "자영업자 고용보험 실업급여는 가입 때 고른 기준보수의 60%입니다",
    ids: ["support.selfemployed_insurance"],
    situation: "가게가 어려워져도 일정 기간 급여를 받을 수 있다는 이야기를 들었습니다. 매달 보험료가 나가는 건 부담이에요.",
    note: "(기사 인용) 임의 가입이고 폐업 뒤에는 가입할 수 없어요. 조건은 해마다 바뀔 수 있습니다.",
    choices: [
      { label: "가입한다", chips: ["비용 조금 ▲", "마음 놓임"], effect: { cash: -40 * 만, stamina: 5 } },
      { label: "알아보고 다음에 한다", chips: ["변화 없음"], effect: {} },
    ],
  },
  {
    id: "common-friend-wage",
    paths: ALL,
    title: "친구가 첫 월급 이야기를 합니다",
    stat: "25~29세 임금근로자의 월 중위 임금은 약 284만 원입니다",
    ids: ["events.compare.median_wage_25_29"],
    situation: "친구들 단톡방에 월급날 인증이 올라옵니다. 이번 달 내 통장은 그만큼이 안 됩니다.",
    choices: [
      { label: "남과 비교하지 않고 내 장부를 다시 본다", chips: ["체력 ▲"], effect: { stamina: 5 } },
      { label: "주말 아르바이트를 시작한다", chips: ["통장 ▲", "체력 ▼"], effect: { cash: 120 * 만, stamina: -12 } },
      { label: "접고 취업하는 쪽을 알아본다", chips: ["선택지 열림"], effect: { stamina: 3 } },
    ],
  },
  {
    id: "common-care",
    paths: ALL,
    title: "부모님이 쓰러지셨습니다",
    stat: "노인장기요양 인정자는 약 123만 명입니다",
    ids: ["events.care.longterm"],
    situation: "한동안 병원에 모셔야 합니다. 형제와 나눠 맡기로 했지만 내 몫이 적지 않아요.",
    choices: [
      { label: "일을 줄여 직접 돌본다", chips: ["매출 ▼", "마음 ▲"], effect: { rev: -0.1, stamina: -10 } },
      { label: "요양 서비스를 신청해 도움을 받는다", chips: ["비용 ▲", "체력 유지"], effect: { cash: -150 * 만 } },
      { label: "형제와 비용을 나누고 가게에 집중한다", chips: ["관계 ▼", "통장 지킴"], effect: { cash: -60 * 만, stamina: -5 } },
    ],
  },
  {
    id: "common-genai",
    paths: ALL,
    title: "20대 손님 두 명 중 한 명이 AI를 쓴다고 합니다",
    stat: "20대의 51.9%가 생성형 AI를 사용한 경험이 있습니다",
    ids: ["ai.genai.usage_rate_20s"],
    situation: "홍보 문구와 메뉴(상품) 설명을 AI로 쓰면 시간이 절반으로 준다는 이야기를 들었습니다.",
    choices: [
      { label: "써 보고 쓸 만한 것만 쓴다", chips: ["여유 ▲", "비용 거의 없음"], effect: { rev: 0.02, stamina: 5 } },
      { label: "유료 도구를 결제한다", chips: ["통장 ▼", "여유 ▲▲"], effect: { rev: 0.03, cash: -30 * 만, stamina: 8 } },
      { label: "하던 대로 한다", chips: ["변화 없음"], effect: {} },
    ],
  },
  {
    id: "common-debt-or-cash",
    paths: ALL,
    title: "이번 달 통장에 숨통이 트였습니다",
    stat: "폐업한 소상공인(노란우산 수급자 조사)의 평균 부채는 약 1억 236만 원입니다",
    ids: ["survival.closure.debt_avg"],
    situation: "모처럼 돈이 남았습니다. 빚을 갚을지, 운영 자금으로 남겨 둘지 고민이 됩니다.",
    note: "(기사 인용) 수급자 820명 대상 조사예요.",
    choices: [
      { label: "빚부터 갚는다", chips: ["빚 ▼", "여유 ▼"], effect: { cash: -200 * 만 } },
      { label: "여유 자금으로 남겨 둔다", chips: ["여유 ▲"], effect: {} },
      { label: "가게에 투자한다(간판·장비)", chips: ["매출 ▲(불확실)", "통장 ▼"], effect: { rev: 0.04, cash: -250 * 만 } },
    ],
  },
  {
    id: "common-min-wage",
    paths: SHOP,
    title: "내년 최저임금이 발표됐습니다",
    stat: "2026년 최저임금은 시간당 10,320원입니다",
    ids: ["events.wage.minimum"],
    situation: "아르바이트생 인건비가 또 오릅니다. 시간을 줄일지, 내가 더 설지 따져 봐야 합니다.",
    choices: [
      { label: "아르바이트 시간을 줄이고 내가 더 선다", chips: ["비용 ▼", "체력 ▼"], effect: { cash: 160 * 만, stamina: -15 } },
      { label: "그대로 두고 가격을 조금 올린다", chips: ["마진 ▲", "단골 ▼"], effect: { rev: -0.02, cash: 80 * 만 } },
      { label: "그대로 둔다", chips: ["비용 ▲"], effect: { cash: -120 * 만 } },
    ],
  },
  {
    id: "common-rent-up",
    paths: SHOP,
    title: "건물주가 월세를 올리자고 합니다",
    stat: "상가 임대차법상 월세·보증금 증액 청구는 한 번에 5%까지입니다",
    ids: ["events.rent.increase_cap"],
    situation: "재계약을 앞두고 월세를 크게 올려 달라는 연락이 왔습니다.",
    note: "보증금이 일정 금액(서울 9억 원 등)을 넘으면 이 상한이 적용되지 않을 수 있어요(2차 자료).",
    choices: [
      { label: "받아들인다", chips: ["비용 ▲", "안정"], effect: { cash: -180 * 만 } },
      { label: "\"법에 정한 5%까지만 가능하다\"고 협의한다", chips: ["성공 확률 ▲", "관계 ▼"], effect: { cash: -60 * 만, stamina: -6 } },
      { label: "근처 다른 자리로 옮긴다", chips: ["이전 비용 ▲", "단골 ▼"], effect: { rev: -0.1, cash: -400 * 만 } },
    ],
  },
  {
    id: "common-renewal",
    paths: SHOP,
    title: "재계약 시기가 다가옵니다",
    stat: "상가 임차인은 최초 임차 기간을 포함해 최대 10년까지 계약 갱신을 요구할 수 있습니다",
    ids: ["events.rent.renewal_years"],
    situation: "자리가 마음에 들지만 월세는 부담이고, 다른 자리는 불안합니다. 갱신 요구는 정해진 기간 안에 해야 합니다.",
    choices: [
      { label: "갱신을 요구해 그 자리에서 계속한다", chips: ["안정", "단골 유지"], effect: { rev: 0.01 } },
      { label: "다른 자리를 알아본다", chips: ["이전 비용 ▲", "단골 ▼"], effect: { rev: -0.08, cash: -300 * 만 } },
    ],
  },
  {
    id: "common-think-closing",
    paths: ALL,
    title: "문득 접는 게 낫지 않을까 생각이 듭니다",
    stat: "폐업 뒤 재창업하지 않은 소상공인의 59.3%는 같은 소득이면 취업을 선호한다고 답했습니다",
    ids: ["survival.closure.prefer_job_share"],
    situation: "장부를 보고 또 봐도 그림이 나오지 않습니다. 이 마음이 지나가는 날도 있고, 아닌 날도 있어요.",
    note: "(기사 인용) 노란우산 폐업공제금 수급자 820명 대상 조사예요.",
    choices: [
      { label: "한 해만 더 해 본다", chips: ["변화 없음"], effect: {} },
      { label: "지금 정리한다", chips: ["여기서 마무리"], effect: { close: true } },
      { label: "숨을 고르며 지출부터 줄인다", chips: ["비용 ▼", "매출 ▼"], effect: { rev: -0.03, cash: 100 * 만, stamina: 5 } },
    ],
  },

  // ───── 카페 (7) ─────
  {
    id: "cafe-competitor",
    paths: ["cafe"],
    title: "골목에 새 카페가 문을 열었습니다",
    stat: "2025년 커피 음료점은 17,477곳이 새로 열고 18,579곳이 문을 닫았습니다",
    ids: ["survival.cafe.openings", "survival.cafe.closures"],
    situation: "걸어서 3분 거리에 인테리어가 근사한 가게가 생겼습니다. 단골 몇 분이 궁금해서 가 봤다고 합니다.",
    choices: [
      { label: "내 가게만의 메뉴를 하나 더 만든다", chips: ["비용 ▲", "단골 ▲(불확실)"], effect: { rev: 0.03, cash: -80 * 만 } },
      { label: "가격으로 맞선다", chips: ["매출 ▲", "마진 ▼"], effect: { rev: 0.02, cash: -100 * 만 } },
      { label: "신경 쓰지 않고 하던 대로 한다", chips: ["단골 ▼(조금)"], effect: { rev: -0.04 } },
    ],
  },
  {
    id: "cafe-staff-quit",
    paths: ["cafe"],
    title: "아르바이트생이 갑자기 그만뒀습니다",
    stat: "카페 한 곳의 종사자는 평균 2.74명입니다",
    ids: ["store.cafe.employees_per_shop"],
    situation: "내일부터 나오기 어렵다는 문자 한 통이 왔습니다. 주말이 코앞이에요.",
    choices: [
      { label: "새로 사람을 구한다", chips: ["수고 ▲", "비용 ▲"], effect: { cash: -60 * 만, stamina: -6 } },
      { label: "한동안 혼자 감당한다", chips: ["체력 ▼▼", "비용 ▼"], effect: { cash: 50 * 만, stamina: -20 } },
      { label: "영업시간을 줄인다", chips: ["매출 ▼", "체력 ▲"], effect: { rev: -0.06, stamina: 5 } },
    ],
  },
  {
    id: "cafe-delivery",
    paths: ["cafe"],
    title: "배달 주문을 받아 보자는 제안을 받습니다",
    stat: "카페의 28.9%가 배달(택배) 판매를 합니다",
    ids: ["store.cafe.delivery_adoption"],
    situation: "가게에 앉을 손님이 줄어드는 시간대에 배달 주문이 들어오면 매출이 늘 수 있다고 합니다. 포장과 수수료는 각오해야 해요.",
    choices: [
      { label: "배달을 시작한다", chips: ["매출 ▲", "마진 ▼"], effect: { rev: 0.06, cash: -50 * 만 } },
      { label: "포장 주문만 받는다", chips: ["매출 조금 ▲", "비용 ▼"], effect: { rev: 0.02 } },
      { label: "지금처럼 매장에만 집중한다", chips: ["변화 없음"], effect: {} },
    ],
  },
  {
    id: "cafe-price",
    paths: ["cafe"],
    title: "원두와 우유값이 또 올랐습니다",
    stat: "카페의 영업이익률은 평균 8.3%입니다",
    ids: ["store.cafe.operating_profit_rate"],
    situation: "한 잔을 팔아 남는 돈이 얇습니다. 아메리카노 가격을 올릴지 고민이 됩니다.",
    choices: [
      { label: "가격을 올린다", chips: ["마진 ▲", "손님 ▼(조금)"], effect: { rev: -0.03, cash: 130 * 만 } },
      { label: "양이나 재료를 줄인다", chips: ["마진 ▲", "평판 ▼"], effect: { cash: 90 * 만, rev: -0.04 } },
      { label: "그대로 버틴다", chips: ["마진 ▼"], effect: { cash: -90 * 만 } },
    ],
  },
  {
    id: "cafe-five-years",
    paths: ["cafe"],
    title: "가게가 자리를 잡았다고들 합니다",
    stat: "카페 5년 생존율은 34.6%입니다",
    ids: ["survival.cafe.5y"],
    situation: "단골도 늘고 한숨 돌렸지만, 의자는 낡고 조명은 어둡습니다. 손볼지 말지 정해야 해요.",
    choices: [
      { label: "리모델링한다", chips: ["통장 ▼▼", "단골 ▲"], effect: { rev: 0.07, cash: -500 * 만 } },
      { label: "필요한 곳만 고친다", chips: ["통장 ▼", "단골 조금 ▲"], effect: { rev: 0.02, cash: -120 * 만 } },
      { label: "그대로 둔다", chips: ["변화 없음", "낡음 ▲"], effect: { rev: -0.02 } },
    ],
  },
  {
    id: "cafe-rent-burden",
    paths: ["cafe"],
    title: "월세가 매출의 큰 몫을 차지합니다",
    stat: "카페의 한 달 평균 임차료는 약 85만 원입니다",
    ids: ["store.cafe.rent_monthly"],
    situation: "장부를 정리하다 보니 월세와 인건비를 빼면 남는 돈이 많지 않다는 게 눈에 들어옵니다.",
    note: "지역과 층에 따라 크게 다릅니다.",
    choices: [
      { label: "인건비를 줄이려 직접 더 선다", chips: ["비용 ▼", "체력 ▼"], effect: { cash: 100 * 만, stamina: -12 } },
      { label: "빈 시간대에 대관·클래스를 해 본다", chips: ["매출 ▲(불확실)", "체력 ▼"], effect: { rev: 0.03, stamina: -8 } },
      { label: "일단 지켜본다", chips: ["변화 없음"], effect: {} },
    ],
  },
  {
    id: "cafe-labor",
    paths: ["cafe"],
    title: "사람을 한 명 더 쓸까 고민입니다",
    stat: "카페는 매출의 15.9%를 인건비로 씁니다",
    ids: ["store.cafe.labor_ratio"],
    situation: "점심 피크에 줄이 길어져 돌아서는 손님이 보입니다. 직원을 늘리면 인건비가 늘어요.",
    choices: [
      { label: "한 명 더 쓴다", chips: ["매출 ▲", "비용 ▲"], effect: { rev: 0.05, cash: -150 * 만, stamina: 8 } },
      { label: "피크 시간만 단기로 쓴다", chips: ["매출 조금 ▲", "비용 조금 ▲"], effect: { rev: 0.03, cash: -60 * 만 } },
      { label: "지금 인원으로 한다", chips: ["체력 ▼"], effect: { stamina: -10 } },
    ],
  },

  // ───── 치킨집 (7) ─────
  {
    id: "chicken-delivery-fee",
    paths: ["chicken"],
    title: "배달앱이 중개수수료 구간을 새로 알렸습니다",
    stat: "치킨 전문점의 74.5%가 배달앱을 씁니다",
    ids: ["store.delivery.app_use.chicken", "store.delivery.fee_rate_before", "store.delivery.fee_rate_low"],
    situation: "주문의 많은 부분이 배달앱에서 들어옵니다. 앱에서는 매출 순위에 따라 수수료를 나눠 적용한다고 공지했어요.",
    note: "(기사 인용) 기존 9.8% → 구간별 2.0~7.8%, 2025년 시행",
    choices: [
      { label: "배달 메뉴 가격을 올린다", chips: ["매출 ▼", "마진 유지", "평판 ▼"], effect: { rev: -0.04, cash: 60 * 만 } },
      { label: "그대로 버틴다", chips: ["마진 ▼"], effect: { cash: -140 * 만 } },
      { label: "배달을 줄이고 홀·포장에 집중한다", chips: ["매출 ▼▼", "평판 ▲", "단골 확률 40%"], effect: { rev: -0.1, cash: 80 * 만 } },
    ],
  },
  {
    id: "chicken-agency",
    paths: ["chicken"],
    title: "배달 대행 비용이 만만치 않습니다",
    stat: "치킨 전문점의 69.8%가 배달 대행을 쓰고, 이용 업체의 평균 이용 금액은 약 86만 원입니다",
    ids: ["store.delivery.agency_use.chicken", "store.delivery.agency_cost.chicken"],
    situation: "주문이 많은 날은 대행비가 눈덩이처럼 불어납니다. 직접 배달하는 방법도 있습니다.",
    note: "금액의 기간 단위(월 평균 추정)는 확인 중이에요.",
    choices: [
      { label: "직접 배달 기사를 구한다", chips: ["비용 ▼(장기)", "관리 ▲"], effect: { cash: 40 * 만, stamina: -10 } },
      { label: "배달 반경을 줄인다", chips: ["비용 ▼", "매출 ▼"], effect: { rev: -0.05, cash: 90 * 만 } },
      { label: "그대로 쓴다", chips: ["비용 ▲"], effect: { cash: -60 * 만 } },
    ],
  },
  {
    id: "chicken-cost",
    paths: ["chicken"],
    title: "닭고기와 식용유 값이 올랐습니다",
    stat: "치킨 전문점 비용의 70.8%는 재료비와 인건비입니다",
    ids: ["store.chicken.food_labor_ratio"],
    situation: "매일 쓰는 재료 값이 올라 한 마리당 남는 돈이 줄었습니다. 가격을 올리면 단골이 눈치를 볼 거예요.",
    choices: [
      { label: "가격을 올린다", chips: ["마진 ▲", "손님 ▼(조금)"], effect: { rev: -0.03, cash: 140 * 만 } },
      { label: "크기나 구성을 조정한다", chips: ["마진 ▲", "평판 ▼"], effect: { rev: -0.04, cash: 100 * 만 } },
      { label: "참고 버틴다", chips: ["마진 ▼"], effect: { cash: -110 * 만 } },
    ],
  },
  {
    id: "chicken-neighbor-closed",
    paths: ["chicken"],
    title: "근처 치킨집이 문을 닫았습니다",
    stat: "2025년 서울에서 문을 닫은 치킨집은 1,031곳입니다",
    ids: ["survival.seoul.closures.chicken"],
    situation: "건너편 가게가 하루아침에 불이 꺼졌습니다. 그 가게 단골이 우리 가게로 올지도 모릅니다. 남 일 같지 않기도 하고요.",
    note: "(기사 인용) 서울시 상권분석 자료예요.",
    choices: [
      { label: "손님이 올 때를 대비해 재고를 늘린다", chips: ["매출 ▲(불확실)", "통장 ▼"], effect: { rev: 0.04, cash: -80 * 만 } },
      { label: "내 장부부터 다시 점검한다", chips: ["체력 ▼", "대비 ▲"], effect: { cash: 40 * 만, stamina: -4 } },
      { label: "하던 대로 한다", chips: ["변화 없음"], effect: {} },
    ],
  },
  {
    id: "chicken-night",
    paths: ["chicken"],
    title: "금요일 밤 주문이 몰립니다",
    stat: "치킨 전문점 한 곳의 종사자는 평균 2.01명입니다",
    ids: ["store.chicken.employees_per_shop"],
    situation: "두 명이 주방과 포장을 나눠 맡는데 자정이 가까워도 주문이 끊기지 않습니다.",
    choices: [
      { label: "임시로 사람을 부른다", chips: ["비용 ▲", "매출 ▲"], effect: { rev: 0.04, cash: -50 * 만 } },
      { label: "주문을 끊고 문을 닫는다", chips: ["매출 ▼", "체력 ▲"], effect: { rev: -0.03, stamina: 6 } },
      { label: "혼자 끝까지 버틴다", chips: ["매출 ▲", "체력 ▼▼"], effect: { rev: 0.03, stamina: -22 } },
    ],
  },
  {
    id: "chicken-review",
    paths: ["chicken"],
    title: "별점 하나가 마음에 걸립니다",
    stat: "치킨 전문점의 83%가 배달 주문을 받습니다",
    ids: ["store.chicken.delivery_adoption"],
    situation: "배달 주문 가게는 별점과 후기로 비교됩니다. 오늘 달린 별 하나짜리 후기에 속이 상합니다.",
    choices: [
      { label: "정중하게 답글을 남긴다", chips: ["평판 ▲(조금)", "마음 ▼"], effect: { rev: 0.01, stamina: -3 } },
      { label: "서비스를 넣어 달라 부탁한다", chips: ["비용 ▲", "평판 ▲"], effect: { rev: 0.02, cash: -20 * 만 } },
      { label: "신경 쓰지 않는다", chips: ["변화 없음"], effect: {} },
    ],
  },
  {
    id: "chicken-profit",
    paths: ["chicken"],
    title: "한 마리 팔아 남는 돈을 계산해 봅니다",
    stat: "치킨 전문점의 영업이익률은 평균 8.4%입니다",
    ids: ["store.chicken.operating_profit_rate"],
    situation: "하루 종일 튀겨도 손에 남는 건 생각보다 적습니다. 메뉴 구성을 바꿔 볼 만할지 고민입니다.",
    choices: [
      { label: "사이드·음료 세트를 새로 만든다", chips: ["객단가 ▲", "준비 ▲"], effect: { rev: 0.04, cash: -40 * 만, stamina: -4 } },
      { label: "인기 없는 메뉴를 정리한다", chips: ["비용 ▼", "다양성 ▼"], effect: { rev: -0.02, cash: 70 * 만 } },
      { label: "지금처럼 간다", chips: ["변화 없음"], effect: {} },
    ],
  },

  // ───── 스마트스토어 (7) ─────
  {
    id: "online-hype",
    paths: ["online"],
    title: "'월 1,000만 원 인증' 글이 타임라인에 가득합니다",
    stat: "1인 온라인 판매업의 13.6%는 손익분기점에 이르지 못했고, 손익분기점까지 평균 소요 기간은 21.8개월입니다",
    ids: ["online.breakeven.dist", "online.breakeven.avg_months"],
    situation: "다들 잘 되는 것 같은데 내 통장은 조용합니다. 광고비를 더 쓰라는 강의 광고도 계속 옵니다.",
    choices: [
      { label: "강의를 결제한다", chips: ["통장 ▼", "성공 확률 그대로"], effect: { cash: -90 * 만 } },
      { label: "광고비를 늘려 본다", chips: ["통장 ▼", "매출 ▲(불확실)"], effect: { rev: 0.05, cash: -120 * 만 } },
      { label: "지금 방식에서 한 가지만 바꾼다", chips: ["비용 거의 없음", "개선 확률 ▲(작게)"], effect: { rev: 0.02 } },
    ],
  },
  {
    id: "online-first-order",
    paths: ["online"],
    title: "상품을 올렸는데 주문이 없습니다",
    stat: "1인 온라인 판매업이 첫 매출을 올리기까지 평균 2.4개월이 걸립니다",
    ids: ["online.first_sale.avg_months"],
    situation: "며칠째 조회수만 쌓이고 결제는 없습니다. 상세 페이지를 다시 만들어야 할지 고민입니다.",
    choices: [
      { label: "사진과 문구를 다시 만든다", chips: ["수고 ▲", "전환 ▲(불확실)"], effect: { rev: 0.04, stamina: -8 } },
      { label: "가격을 낮춰 본다", chips: ["매출 ▲", "마진 ▼"], effect: { rev: 0.05, cash: -50 * 만 } },
      { label: "한 달을 더 기다려 본다", chips: ["변화 없음"], effect: {} },
    ],
  },
  {
    id: "online-fee",
    paths: ["online"],
    title: "정산서를 열어 보니 수수료가 꽤 큽니다",
    stat: "영세 구간 판매자가 검색으로 팔 때 수수료는 결제 1.77% + 판매 2.73%, 합쳐서 약 4.5%입니다",
    ids: ["online.fee.total_small_search"],
    situation: "매출은 올랐는데 통장에 남는 돈은 기대에 못 미칩니다. 광고 링크로 들어온 주문은 수수료 구조가 다르다고 해요.",
    note: "(기사 인용) 부가세 별도이고, 구간과 이름은 해마다 바뀔 수 있어요.",
    choices: [
      { label: "광고 없이 단골 위주로 간다", chips: ["수수료 ▼", "매출 ▼"], effect: { rev: -0.05, cash: 70 * 만 } },
      { label: "가격에 수수료를 반영해 올린다", chips: ["마진 ▲", "전환 ▼"], effect: { rev: -0.03, cash: 60 * 만 } },
      { label: "그대로 둔다", chips: ["마진 ▼"], effect: { cash: -50 * 만 } },
    ],
  },
  {
    id: "online-margin",
    paths: ["online"],
    title: "같은 물건을 더 싸게 파는 사람이 나타났습니다",
    stat: "1인 온라인 판매업의 순이익률은 평균 10.2%입니다",
    ids: ["online.sales.net_margin"],
    situation: "검색 결과에서 내 상품 바로 위에 비슷한 상품이 더 싸게 올라와 있습니다.",
    choices: [
      { label: "가격을 맞춘다", chips: ["매출 ▲", "마진 ▼▼"], effect: { rev: 0.03, cash: -110 * 만 } },
      { label: "차별점을 만들어 가격을 지킨다", chips: ["수고 ▲", "마진 유지"], effect: { rev: 0.01, stamina: -8 } },
      { label: "다른 상품으로 갈아탄다", chips: ["재고 부담 ▲", "새 시작"], effect: { rev: -0.02, cash: -90 * 만 } },
    ],
  },
  {
    id: "online-competition",
    paths: ["online"],
    title: "스토어를 연 사람은 많고, 접는 사람도 많습니다",
    stat: "2025년 온라인 판매업은 202,480명이 새로 열고 152,688명이 문을 닫았습니다",
    ids: ["survival.online_seller.openings", "survival.online_seller.closures"],
    situation: "같은 카테고리에 매달 새 가게가 올라옵니다. 따라가는 게 맞을지, 나만의 길을 찾을지 고민이에요.",
    choices: [
      { label: "한 가지 상품에 집중해 전문 스토어가 된다", chips: ["단골 ▲(느리게)", "매출 ▼(단기)"], effect: { rev: -0.02, stamina: -4 } },
      { label: "여러 상품으로 넓힌다", chips: ["재고 부담 ▲", "매출 ▲(불확실)"], effect: { rev: 0.04, cash: -100 * 만 } },
      { label: "지금 상품 그대로 간다", chips: ["변화 없음"], effect: {} },
    ],
  },
  {
    id: "online-night-pack",
    paths: ["online"],
    title: "퇴근하고 밤마다 포장을 합니다",
    stat: "온라인 판매를 부업으로 하는 사람이 약 54만 명입니다",
    ids: ["online.sidejob.count"],
    situation: "낮에는 일하고 밤에는 택배를 쌉니다. 주문이 늘수록 잠이 줄어요.",
    note: "기사 인용 수치로, 정의에 따라 달라질 수 있습니다.",
    choices: [
      { label: "포장 대행을 맡긴다", chips: ["비용 ▲", "체력 ▲"], effect: { cash: -80 * 만, stamina: 12 } },
      { label: "주문을 하루 한 번만 처리한다", chips: ["배송 느림", "체력 ▲"], effect: { rev: -0.03, stamina: 8 } },
      { label: "그대로 한다", chips: ["체력 ▼▼"], effect: { stamina: -18 } },
    ],
  },
  {
    id: "online-mobile",
    paths: ["online"],
    title: "상세 페이지가 휴대폰에서 어색하게 보입니다",
    stat: "온라인 쇼핑 거래의 77.5%가 모바일로 이루어집니다",
    ids: ["online.market.mobile_share"],
    situation: "손님 대부분이 휴대폰 화면으로 봅니다. 긴 이미지에 작은 글씨가 읽기 불편하다는 문의가 왔어요.",
    choices: [
      { label: "상세 페이지를 모바일에 맞게 다시 만든다", chips: ["수고 ▲", "전환 ▲"], effect: { rev: 0.05, stamina: -8 } },
      { label: "핵심 문구만 크게 고친다", chips: ["수고 조금 ▲", "전환 조금 ▲"], effect: { rev: 0.02, stamina: -3 } },
      { label: "그대로 둔다", chips: ["변화 없음"], effect: {} },
    ],
  },

  // ───── AI 앱 (7) ─────
  {
    id: "ai-first-pay",
    paths: ["ai"],
    title: "앱을 냈는데 첫 결제가 오지 않습니다",
    stat: "AI 앱 개발사가 첫 매출을 내기까지 평균 4.5개월이 걸립니다",
    ids: ["ai.app.first_sale.avg_months"],
    situation: "다운로드는 조금씩 늘지만 결제 알림은 조용합니다. 가격 모델이 맞는지 의심이 들기 시작합니다.",
    choices: [
      { label: "무료 기능을 줄이고 유료 구간을 앞당긴다", chips: ["전환 ▲(불확실)", "이용자 ▼"], effect: { rev: 0.04 } },
      { label: "사용자 인터뷰를 5명 해 본다", chips: ["수고 ▲", "방향 ▲"], effect: { rev: 0.03, stamina: -6 } },
      { label: "광고를 붙인다", chips: ["매출 조금 ▲", "경험 ▼"], effect: { rev: 0.02 } },
    ],
  },
  {
    id: "ai-revenue",
    paths: ["ai"],
    title: "월 매출 그래프가 얌전합니다",
    stat: "AI 서비스(SaaS) 70%는 월 매출이 1,000달러에 못 미치고, 중앙값은 월 500달러 안팎입니다",
    ids: ["ai.saas.under_1000_share", "ai.saas.median_revenue"],
    situation: "올해 목표를 정하는 날, 다른 개발자들의 화려한 그래프와 비교하게 됩니다.",
    note: "(기사 인용) 해외 업체의 2차 정리글이라 참고용이에요.",
    choices: [
      { label: "목표를 작게 쪼갠다", chips: ["마음 ▲", "속도 ▼"], effect: { stamina: 6 } },
      { label: "새 기능을 서둘러 낸다", chips: ["매출 ▲(불확실)", "체력 ▼"], effect: { rev: 0.04, stamina: -12 } },
      { label: "지금 하던 것에 집중한다", chips: ["변화 없음"], effect: {} },
    ],
  },
  {
    id: "ai-breakeven",
    paths: ["ai"],
    title: "손익분기점은 언제쯤일까요",
    stat: "AI 앱 개발사가 손익분기점에 이르기까지 평균 37.3개월이 걸립니다",
    ids: ["ai.app.breakeven.avg_months"],
    situation: "생활비는 계속 나가는데 서비스는 아직 돈이 되지 않습니다. 부업을 시작하면 시간이 줄어요.",
    choices: [
      { label: "외주 개발 일을 받는다", chips: ["통장 ▲", "개발 시간 ▼"], effect: { rev: -0.03, cash: 200 * 만, stamina: -8 } },
      { label: "생활비를 줄이고 계속 만든다", chips: ["통장 ▲(조금)", "체력 ▼(조금)"], effect: { cash: 60 * 만, stamina: -4 } },
      { label: "지금처럼 간다", chips: ["변화 없음"], effect: {} },
    ],
  },
  {
    id: "ai-paid",
    paths: ["ai"],
    title: "무료로 쓰는 사람이 대부분입니다",
    stat: "생성형 AI 사용자 가운데 유료로 쓰는 비율은 7.9%입니다",
    ids: ["ai.genai.paid_rate"],
    situation: "사용자는 늘었는데 결제하는 사람은 한 줌입니다. 가격표를 바꿔야 할 시점인 것 같아요.",
    note: "(기사 인용) 조사별로 정의가 달라요.",
    choices: [
      { label: "구독 가격을 낮추고 연 결제 할인을 준다", chips: ["전환 ▲", "단가 ▼"], effect: { rev: 0.04 } },
      { label: "무료 이용 횟수를 줄인다", chips: ["전환 ▲", "이용자 ▼"], effect: { rev: 0.02 } },
      { label: "그대로 둔다", chips: ["변화 없음"], effect: {} },
    ],
  },
  {
    id: "ai-nobody",
    paths: ["ai"],
    title: "아무도 쓰지 않는 한 달이 지났습니다",
    stat: "출시 첫해 하위 25% 앱의 월평균 매출은 19달러입니다",
    ids: ["ai.app.year1_bottom25_revenue"],
    situation: "열심히 만든 기능을 아무도 안 씁니다. 방향을 틀지, 더 밀어붙일지 정해야 합니다.",
    note: "(기사 인용) 한 분석 보고서의 수치입니다.",
    choices: [
      { label: "방향을 틀어 다른 문제를 푼다", chips: ["쌓은 시간 ▼▼", "가능성 ▲"], effect: { rev: -0.05, stamina: -10 } },
      { label: "홍보에 더 쓴다", chips: ["통장 ▼", "이용자 ▲(불확실)"], effect: { rev: 0.03, cash: -100 * 만 } },
      { label: "기능을 줄이고 한 가지만 다듬는다", chips: ["비용 ▼", "품질 ▲"], effect: { rev: 0.02 } },
    ],
  },
  {
    id: "ai-debt",
    paths: ["ai"],
    title: "개발자를 한 명 더 쓰자는 제안을 받습니다",
    stat: "AI 앱 개발사의 평균 부채는 약 7,756만 원입니다",
    ids: ["ai.app.debt.avg"],
    situation: "혼자서는 속도가 안 납니다. 대출을 받아 사람을 쓰면 개발은 빨라지지만 이자가 붙습니다.",
    choices: [
      { label: "대출을 받아 한 명을 쓴다", chips: ["속도 ▲▲", "빚 ▲"], effect: { rev: 0.07, cash: -400 * 만 } },
      { label: "외주를 단기로 쓴다", chips: ["속도 ▲", "비용 ▲"], effect: { rev: 0.03, cash: -150 * 만 } },
      { label: "혼자 계속한다", chips: ["체력 ▼", "빚 유지"], effect: { stamina: -8 } },
    ],
  },
  {
    id: "ai-new-model",
    paths: ["ai"],
    title: "새 AI 모델이 나와 내 기능을 포함해 버렸습니다",
    stat: "만 18세 이상의 38.9%가 생성형 AI를 써 본 경험이 있습니다",
    ids: ["ai.genai.usage_rate"],
    situation: "월요일 아침, 대형 서비스가 내 앱이 하던 일을 공짜 기능으로 넣었습니다. 사용자 문의가 줄었어요.",
    choices: [
      { label: "틈새 분야에 더 깊게 들어간다", chips: ["이용자 ▼", "단골 ▲"], effect: { rev: -0.04, stamina: -6 } },
      { label: "새 모델을 붙여 내 서비스를 업그레이드한다", chips: ["비용 ▲", "경쟁력 ▲"], effect: { rev: 0.03, cash: -120 * 만 } },
      { label: "시간을 두고 지켜본다", chips: ["변화 없음"], effect: { rev: -0.06 } },
    ],
  },

  // ───── 가게를 넘기자는 제안 (3) ─────
  {
    id: "shop-offer",
    paths: SHOP,
    minYear: 4,
    title: "가게를 넘기자는 제안이 들어왔습니다",
    stat: "폐업한 소상공인의 평균 영업 기간은 6.5년입니다",
    ids: ["survival.closure.avg_years"],
    situation: "새로 시작하려는 분이 권리금을 줄 테니 이 가게를 넘겨 달라고 합니다. 힘들었던 해들이 스치고, 아직 하고 싶은 일도 남아 있습니다.",
    note: "(기사 인용) 평균 영업 기간은 폐업한 가게 기준이라, 문을 닫지 않은 가게는 포함되지 않아요.",
    choices: [
      { label: "넘기고 다른 일을 찾는다", chips: ["빚 정리", "가게와 이별"], effect: { sell: true } },
      { label: "더 높은 값을 요구하며 버틴다", chips: ["통장 ▲(불확실)", "수고 ▲"], effect: { cash: 30 * 만, stamina: -4 } },
      { label: "거절하고 계속한다", chips: ["변화 없음"], effect: {} },
    ],
  },
  {
    id: "store-offer",
    paths: ["online"],
    minYear: 3,
    title: "스토어를 사겠다는 사람이 나타났습니다",
    stat: "온라인 판매업의 평균 생존 기간은 31개월입니다",
    ids: ["survival.online_seller.lifespan"],
    situation: "쌓아 둔 후기와 판매 기록을 보고 계정째 인수하고 싶다는 연락이 왔습니다. 값은 나쁘지 않습니다.",
    note: "(기사 인용) 생존 기간은 통계청 기업생멸행정통계 기준의 정리 기사 수치예요.",
    choices: [
      { label: "넘기고 정리한다", chips: ["빚 정리", "스토어와 이별"], effect: { sell: true } },
      { label: "더 올려 달라고 협상한다", chips: ["통장 ▲(불확실)", "수고 ▲"], effect: { cash: 30 * 만, stamina: -4 } },
      { label: "거절하고 계속한다", chips: ["변화 없음"], effect: {} },
    ],
  },
  {
    id: "app-offer",
    paths: ["ai"],
    minYear: 3,
    title: "앱을 인수하고 싶다는 연락이 왔습니다",
    stat: "AI 앱을 만드는 사업체는 약 8만 3천 곳입니다",
    ids: ["ai.app.firms.count"],
    situation: "사용자는 많지 않지만 쓰는 사람은 꾸준히 쓰는 앱입니다. 한 회사가 코드와 사용자를 함께 사겠다고 합니다.",
    choices: [
      { label: "팔고 새 일을 시작한다", chips: ["빚 정리", "앱과 이별"], effect: { sell: true } },
      { label: "조건을 더 요구한다", chips: ["통장 ▲(불확실)", "수고 ▲"], effect: { cash: 30 * 만, stamina: -4 } },
      { label: "거절하고 계속 만든다", chips: ["변화 없음"], effect: {} },
    ],
  },
];

export const CARDS_BY_ID: Record<string, Card> = Object.fromEntries(CARDS.map((c) => [c.id, c]));
