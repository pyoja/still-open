// 통장 가계부(2026-11-02 재미 개편 4단계): 0원에서 시작해 번 돈·쓴 돈이 해마다 쌓인다. 단위는 만 원.
// 숫자(세금·생활비·월세·대출 금리)는 현실감을 위한 가정이다. 월 소득·집값 지역차·보유율만 통계(simulate.ts)에서 온다.
import { dist, num } from "../engine/data";
import { payDeduct } from "./pay";
import { P } from "./params";
import type { Marital, Status } from "./simulate";

export interface LedgerIn {
  age: number;
  status: Status;
  marital: Marital;
  /** 월 소득(만 원). 일하지 않으면 0 */
  income: number;
  /** 같은 나이 임금근로자 월 중위소득 × 지역 보정(배우자 소득 추정용) */
  spouseMonthly: number;
  owner: boolean;
  /** 전세에 사는가(월세가 나가지 않는다) */
  jeonse?: boolean;
  /** 키우는 중인 미성년 자녀 수 */
  kids: number;
  /** 지역 물가 보정(소득 지역차의 제곱근) */
  region: number;
  bank: number;
  loan: number;
  loanAnnual: number;
  /** 군 복무 중 올해 받은 병 봉급 합계(만 원). 소득(income)이 아니라 가계부에만 들어가고, 소득세는 계산하지 않는다 */
  milPay?: number;
  /** 65세부터 받는 노령연금(월, 만 원). 가입 기간(일한 햇수)으로 정한다(simulate.ts) */
  pension?: number;
  /** 학생 수입(연, 만 원): 대학생 아르바이트, 대학원생 연구생활장려금. 세금은 매기지 않는다 */
  side?: number;
  /** 그해 소비자물가 상승률(소수). 예금 이자와 빚 이자를 오늘 돈 가치로 바꾼다 */
  cpi?: number;
  /** 순자산(만 원). 60세부터 재산이 많을수록 더 쓴다 */
  wealth?: number;
}
export interface LedgerOut { earn: number; tax: number; spend: number; interest: number; loanPay: number; loan: number; bank: number; saved: number }

const CONSUMPTION = dist("money.consumption.by_household").map((d) => d.value * 12);
/** 가구원 수(1~5명 이상) → 한 해 생활비(월세 빼고, 만 원) */
export const householdSpend = (n: number): number => CONSUMPTION[Math.min(Math.max(n, 1), CONSUMPTION.length) - 1] * P.spendScale - P.rent;

// 노후 생활비(2026-11-16 15차): 70세 이상 가구는 60~69세 가구 소비의 이 비율(가계동향조사 2025, A). 예전 일괄 0.7배 대신
const BY_AGE = dist("money.consumption.by_head_age");
const OLD70 = BY_AGE.find((d) => d.label === "70세 이상")!.value / BY_AGE.find((d) => d.label === "60~69세")!.value;
// 순자산 분위별 소비(가계금융복지조사 2025, A)를 분위 평균 순자산(start.household.networth_dist, 원)에 이어, 재산에 따른 씀씀이 배율을 만든다(분위 사이는 직선)
const Q_SPEND = dist("money.consumption.by_networth_quintile").map((d) => d.value);
const Q_WORTH = dist("start.household.networth_dist").map((d) => d.value / 10000);
const Q_MEAN = Q_SPEND.reduce((a, b) => a + b, 0) / Q_SPEND.length;
/** 순자산(만 원) → 생활비 배율(다섯 분위 평균 소비 = 1) */
export function wealthSpendMult(w: number): number {
  if (w <= Q_WORTH[0]) return Q_SPEND[0] / Q_MEAN;
  for (let i = 1; i < Q_WORTH.length; i++) if (w <= Q_WORTH[i]) return (Q_SPEND[i - 1] + ((Q_SPEND[i] - Q_SPEND[i - 1]) * (w - Q_WORTH[i - 1])) / (Q_WORTH[i] - Q_WORTH[i - 1])) / Q_MEAN;
  return Q_SPEND[Q_SPEND.length - 1] / Q_MEAN;
}

const dependent = (c: LedgerIn) => c.status === "military" || (c.age < 30 && c.marital === "single" && !c.owner && c.status !== "job" && c.status !== "selfemp");

export function settleYear(c: LedgerIn): LedgerOut {
  if (c.age < 20) return { earn: 0, tax: 0, spend: 0, interest: 0, loanPay: 0, loan: c.loan, bank: c.bank, saved: 0 };
  const self = c.status === "selfemp" ? c.income * 12 * P.shopDrawShare : c.income * 12;
  const spouse = c.marital === "married" && c.age < 62 ? Math.round(c.spouseMonthly * 12 * P.spouseIncomeShare) : 0;
  const pension = c.age >= 65 ? (c.pension ?? 0) * 12 : 0;
  const milPay = c.status === "military" ? Math.round(c.milPay ?? 0) : 0;
  const side = Math.round(c.side ?? 0);
  const earn = Math.round(self + spouse + pension) + milPay + side;
  // 세금과 보험(2026-11-15 B1): 월급(본인, 배우자)은 4대 보험 근로자 몫과 근로소득세를 세율표로 계산한다(pay.ts). 가게 소득과 연금은 지금처럼 어림 비율
  const tax = Math.round((c.status === "job" ? payDeduct(self) : self * P.taxRate) + payDeduct(spouse) + pension * P.taxRate);
  let spend: number;
  if (c.status === "military") spend = Math.round(milPay * (1 - num("military.savings.game_rate") / 100)); // 숙식은 군이 대고, 봉급의 나머지는 쓴다(저축 몫만 남는다)
  else if (dependent(c)) spend = side * P.studentSpendShare; // 부모 집에서 지내는 동안 생활비는 부모가 낸다. 학생 수입의 일부는 용돈처럼 쓴다
  else {
    // 생활비(2026-11-15 B3): 가구원 수별 월평균 소비지출(가계동향조사 2024, A)에서 평균 주거비 몫(P.rent)을 뺀 값. 월세는 세입자만 따로 낸다
    spend = householdSpend(1 + (c.marital === "married" ? 1 : 0) + c.kids) * c.region + (c.owner || c.jeonse ? 0 : P.rent * c.region);
    if (c.age >= 70) spend *= OLD70;
    if (c.age >= 60) {
      // 재산이 많을수록 더 쓴다. 더 쓰는 몫은 통장(양수)의 일부 안에서만: 집만 있고 현금이 없는 사람이 빚을 지지 않게(P.richSpendBankCap, D)
      const m = wealthSpendMult(c.wealth ?? 0);
      spend = m <= 1 ? spend * m : spend + Math.min(spend * (m - 1), Math.max(0, c.bank) * P.richSpendBankCap);
    }
    if (c.status === "seeking") spend *= 0.85;
    // 소득이 높으면 씀씀이도 는다(생활비를 넘는 순소득의 일부)
    spend += Math.max(0, (earn - tax - spend) * P.lifestyleShare);
    // 일하는 해에는 세후 소득의 일정 몫 넘게 쓰지 않는다(월급이 적으면 방값, 씀씀이를 줄여 산다)
    if (c.status === "job" || c.status === "selfemp") spend = Math.min(spend, (earn - tax) * P.workSpendCap);
  }
  spend = Math.round(spend);
  // 이자는 오늘 돈 가치로: 명목 금리에서 그해 물가 상승률을 뺀다(2026-11-16 15차 D1)
  const interest = Math.round(c.bank >= 0 ? c.bank * (P.depositRate - (c.cpi ?? 0)) : c.bank * (P.debtRate - (c.cpi ?? 0)));
  const loanInterest = c.loan * P.loanRate;
  const loanPay = Math.min(c.loan + loanInterest, c.loanAnnual);
  const loan = Math.max(0, Math.round(c.loan - (loanPay - loanInterest)));
  // 빚이 있으면 번 돈 안에서만 쓴다(최소 생활비는 지킨다)
  if (c.bank < 0 && !dependent(c)) spend = Math.max(Math.round(P.livingBase * c.region * 0.6), Math.min(spend, earn - tax + interest - Math.round(loanPay)));
  const saved = earn - tax - spend + interest - Math.round(loanPay);
  return { earn, tax, spend, interest, loanPay: Math.round(loanPay), loan, bank: Math.round(c.bank + saved), saved };
}

/** 집을 살 때: 모은 돈(최대 절반)과 대출로 사되, 대출은 연 가구 소득의 몇 배까지만. 못 미치면 더 싼 집을 산다 */
export function buyHome(bank: number, fullPrice: number, annualHouseholdGross: number, help: number): { price: number; down: number; loan: number } {
  const down = Math.min(Math.max(bank, 0), fullPrice * P.maxDownShare) + help;
  const loanCap = Math.min(fullPrice * P.maxLtv, annualHouseholdGross * P.loanIncomeMult);
  const price = Math.round(Math.min(fullPrice, down + loanCap));
  const useBank = Math.min(Math.max(bank, 0), fullPrice * P.maxDownShare);
  const loan = Math.max(0, Math.round(price - useBank - help));
  return { price, down: Math.round(useBank), loan };
}
