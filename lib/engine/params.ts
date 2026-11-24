// 갈림길별 숫자. 통계에서 온 값은 data/ id로 읽고, 통계가 없어 가정한 값은 아래 ASSUMED에 이유와 함께 모은다.
// "보정"으로 정한 4개 값(drag, sigmaRev, sigmaMargin, liquidity)은 1만 판 시험으로 맞춘 값이다(docs/M2-CALIBRATION.md).
import { dist, num, share } from "./data";

export type Path = "cafe" | "chicken" | "online" | "ai" | "bunsik" | "academy";
/** 자동으로 굴릴 때 뽑는 네 길. 분식집과 학원은 직접 플레이 업종 카드에서만 고른다(2026-11-24 13차, 자동 인생과 지문은 그대로) */
export const PATHS: readonly Path[] = ["cafe", "chicken", "online", "ai"];
export const PATH_NAME: Record<Path, string> = { cafe: "카페", chicken: "치킨집", online: "스마트스토어", ai: "AI 앱", bunsik: "분식집", academy: "동네 학원" };

export interface PathParams {
  rev0: number; // 월 매출 평균(원)
  margin: number; // 정상 상태 영업이익률(0~1)
  startupCost: number; // 창업 비용 평균(원)
  ownRatio: number; // 창업 비용 중 본인 돈 비율(0~1)
  tauYears: number; // 초기 부담이 줄어드는 시간(년)
  drag: number; // 보정: 첫해 이익률 깎임
  sigmaRev: number; // 보정: 가게마다 매출이 다른 정도(로그 표준편차)
  sigmaMargin: number; // 보정: 해마다 이익률이 흔들리는 정도
  liquidity: number; // 보정: 창업 비용의 몇 배까지 적자를 버티나(빚 여력)
  pEarly?: number; // 보정: 첫해에 추가로 접을 확률. 첫해 폐업이 통계보다 적게 나오는 길만 쓴다(없으면 0)
}

/** 통계가 없어 가정한 값. 보정 시험은 이 값들을 고정해 두고 4개 보정 값만 맞춘다. */
export const ASSUMED = {
  savingsSigma: 0.9, // 20대 저축액의 흩어짐(중앙값만 통계에 있음)
  costSigma: 0.5, // 창업 비용의 흩어짐(평균·구간 3칸만 있음)
  growthMu: 0.02, // 해마다 매출 증가율 평균
  growthSigma: 0.06, // 해마다 매출 증가율의 흩어짐
  recessionRevShock: -0.08, // 경기 침체 해의 매출 변화(침체 빈도는 통계, 크기는 가정)
  academyStartupCost: num("store.startup_cost.cafe"), // 학원 창업 비용: 통계를 못 찾아 카페 값을 빌린다(D, 임차한 교습소 시설비가 비슷하다는 가정)
  aiStartupCost: 5_000_000, // AI 앱 창업 비용: 돈보다 시간이 드는 길이라 통계가 없다
  saveRate: 0.2, // 기다리는 해마다 20대 월급 중 저축하는 비율(통계 없음)
  sideJobRevFactor: 0.5, // 회사 다니며 부업할 때 매출이 줄어드는 정도(통계 없음)
  sideJobStaminaLoss: 25, // 부업 한 해마다 깎이는 체력(100에서 시작)
  staminaRecovery: 4, // 카드를 켠 판에서 해마다 저절로 돌아오는 체력(통계 없음)
  lowStaminaLine: 50, // 체력이 이 밑이면 건강 때문에 접을 위험이 커진다(통계 없음). 0이면 위험이 3배
  saleRecovery: 1.0, // 가게·스토어·앱을 넘길 때 창업 비용 중 돌려받는 비율(권리금·양도가·인수가, 통계 없음)
} as const;

/**
 * 모든 갈림길에 같은 두 값(보정): 폐업한 판 중 '빚이 남은' 비율이 통계 68.5%(survival.closure.had_debt_share)에 맞도록 정했다.
 * recovery: 폐업할 때 창업 비용 중 돌려받는 비율(보증금·시설 처분 등, 통계 없음)
 * pQuit: 영업 적자(이익 < 0)인 해에 자금이 바닥나기 전에 스스로 접을 확률(통계 없음)
 */
export const GLOBAL_TUNED = { recovery: 0.9, pQuit: 0.4 };

const NEGATIVE_YEARS = dist("events.economy.negative_growth_years");
const SPAN_YEARS = 2025 - Math.min(...NEGATIVE_YEARS.map((v) => Number(v.label))) + 1; // 침체 해를 센 기간(1980~2025)

export const COMMON = {
  /** 해마다 경기 침체가 올 확률 = 마이너스 성장 해 수 ÷ 기간 */
  pRecession: NEGATIVE_YEARS.length / SPAN_YEARS,
  /** 해마다 건강·개인 사정으로 문을 닫을 확률 = 폐업률 × 폐업 계획 이유 중 건강악화 비중 */
  pPersonalClosure: (num("survival.closure.rate_all") / 100) * (share("survival.closure.plan_reasons", "건강악화 등 개인적인 사정으로") / 100),
  /** 사장님 한 해 최소 생활비 = 최저임금 × 월 209시간 × 12 */
  livingCost: num("events.wage.minimum") * 209 * 12,
  loanRate: num("store.loan.interest_rate") / 100,
  savingsMedian: num("start.youth.savings_20s_median"),
  salaryYear2529: num("events.compare.median_wage_25_29") * 12,
};

/** 갈림길별 보정 시험의 정답(3년 생존율, %). PLAN.md M2. */
export const TARGET_3Y: Record<Path, { value: number; id: string }> = {
  cafe: { value: num("survival.cafe.3y"), id: "survival.cafe.3y" },
  chicken: { value: num("survival.chicken.3y"), id: "survival.chicken.3y" },
  online: { value: num("survival.online_seller.3y"), id: "survival.online_seller.3y" },
  ai: { value: num("survival.ict.3y"), id: "survival.ict.3y" },
  bunsik: { value: num("survival.snackbar.3y"), id: "survival.snackbar.3y" },
  academy: { value: num("survival.academy.3y"), id: "survival.academy.3y" },
};

// 보정으로 정한 값 (docs/M2-CALIBRATION.md)
// 탐색: `TUNE=1 GR=0.9 GQ=0.4 npx vitest run lib/engine/tune.test.ts --silent=false` (씨앗값 1~3000, 무작위 400회). 시험은 다른 씨앗값 10만~으로 한다.
const TUNED: Record<Path, Pick<PathParams, "drag" | "sigmaRev" | "sigmaMargin" | "liquidity" | "pEarly">> = {
  cafe: { drag: 0.0481, sigmaRev: 0.4626, sigmaMargin: 0.0387, liquidity: 0.9308 },
  chicken: { drag: 0.0527, sigmaRev: 0.9079, sigmaMargin: 0.0769, liquidity: 1.2437 },
  online: { drag: 0.0079, sigmaRev: 0.4144, sigmaMargin: 0.036, liquidity: 1.1921, pEarly: 0.3244 },
  ai: { drag: 0.0391, sigmaRev: 0.6675, sigmaMargin: 0.0313, liquidity: 0.2547 },
  // 분식집과 학원: TUNE 탐색 400회(GR=0.9 GQ=0.4, 2026-11-24). 3년 생존 모의 45.8%와 69.9%, 정답 46.6%와 70.1%
  bunsik: { drag: 0.0077, sigmaRev: 0.5699, sigmaMargin: 0.0224, liquidity: 0.8621 },
  academy: { drag: 0.0172, sigmaRev: 0.545, sigmaMargin: 0.1302, liquidity: 0.7925 },
};

const fromData: Record<Path, Omit<PathParams, "drag" | "sigmaRev" | "sigmaMargin" | "liquidity" | "pEarly">> = {
  cafe: {
    rev0: num("store.cafe.monthly_revenue"),
    margin: num("store.cafe.operating_profit_rate") / 100,
    startupCost: num("store.startup_cost.cafe"),
    ownRatio: num("store.sbiz.restaurant.own_funds") / num("store.sbiz.restaurant.startup_cost"),
    tauYears: 1,
  },
  chicken: {
    rev0: num("store.chicken.monthly_revenue"),
    margin: num("store.chicken.operating_profit_rate") / 100,
    startupCost: num("store.startup_cost.chicken"),
    ownRatio: num("store.sbiz.restaurant.own_funds") / num("store.sbiz.restaurant.startup_cost"),
    tauYears: 1,
  },
  online: {
    rev0: num("online.sales.avg_annual") / 12,
    margin: num("online.sales.net_margin") / 100,
    startupCost: num("start.funds.total_avg.online"),
    ownRatio: share("start.funds.dist.online", "자기자본") / 100,
    tauYears: num("online.breakeven.avg_months") / 12,
  },
  bunsik: {
    rev0: num("store.bunsik.monthly_revenue"),
    margin: num("store.bunsik.operating_profit_rate") / 100,
    startupCost: num("store.startup_cost.bunsik"),
    ownRatio: num("store.sbiz.restaurant.own_funds") / num("store.sbiz.restaurant.startup_cost"),
    tauYears: 1,
  },
  academy: {
    rev0: num("store.academy.monthly_revenue"),
    margin: num("store.academy.operating_profit_rate") / 100,
    startupCost: ASSUMED.academyStartupCost,
    ownRatio: num("store.sbiz.restaurant.own_funds") / num("store.sbiz.restaurant.startup_cost"),
    tauYears: 1,
  },
  ai: {
    rev0: num("ai.app.sales.avg_annual") / 12,
    margin: num("ai.app.sales.net_margin") / 100,
    startupCost: ASSUMED.aiStartupCost,
    ownRatio: share("start.funds.dist", "자기자본") / 100,
    tauYears: num("ai.app.breakeven.avg_months") / 12,
  },
};

export function pathParams(path: Path, override?: Partial<PathParams>): PathParams {
  return { ...fromData[path], ...TUNED[path], ...override };
}
