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
}
export interface LedgerOut { earn: number; tax: number; spend: number; interest: number; loanPay: number; loan: number; bank: number; saved: number }

const CONSUMPTION = dist("money.consumption.by_household").map((d) => d.value * 12);
/** 가구원 수(1~5명 이상) → 한 해 생활비(월세 빼고, 만 원) */
export const householdSpend = (n: number): number => CONSUMPTION[Math.min(Math.max(n, 1), CONSUMPTION.length) - 1] * P.spendScale - P.rent;

const dependent = (c: LedgerIn) => c.status === "military" || (c.age < 30 && c.marital === "single" && !c.owner && c.status !== "job" && c.status !== "selfemp");

export function settleYear(c: LedgerIn): LedgerOut {
  if (c.age < 19) return { earn: 0, tax: 0, spend: 0, interest: 0, loanPay: 0, loan: c.loan, bank: c.bank, saved: 0 };
  const self = c.status === "selfemp" ? c.income * 12 * P.shopDrawShare : c.income * 12;
  const spouse = c.marital === "married" && c.age < 62 ? Math.round(c.spouseMonthly * 12 * P.spouseIncomeShare) : 0;
  const pension = c.age >= 65 ? P.pensionMonthly * 12 : 0;
  const milPay = c.status === "military" ? Math.round(c.milPay ?? 0) : 0;
  const earn = Math.round(self + spouse + pension) + milPay;
  // 세금과 보험(2026-11-15 B1): 월급(본인, 배우자)은 4대 보험 근로자 몫과 근로소득세를 세율표로 계산한다(pay.ts). 가게 소득과 연금은 지금처럼 어림 비율
  const tax = Math.round((c.status === "job" ? payDeduct(self) : self * P.taxRate) + payDeduct(spouse) + pension * P.taxRate);
  let spend: number;
  if (c.status === "military") spend = Math.round(milPay * (1 - num("military.savings.game_rate") / 100)); // 숙식은 군이 대고, 봉급의 나머지는 쓴다(저축 몫만 남는다)
  else if (dependent(c)) spend = 0; // 부모 집에서 지내는 동안 생활비는 부모가 낸다
  else {
    // 생활비(2026-11-15 B3): 가구원 수별 월평균 소비지출(가계동향조사 2024, A)에서 평균 주거비 몫(P.rent)을 뺀 값. 월세는 세입자만 따로 낸다
    spend = householdSpend(1 + (c.marital === "married" ? 1 : 0) + c.kids) * c.region + (c.owner || c.jeonse ? 0 : P.rent * c.region);
    if (c.age >= 70) spend *= 0.7;
    if (c.status === "seeking") spend *= 0.85;
    // 소득이 높으면 씀씀이도 는다(생활비를 넘는 순소득의 일부)
    spend += Math.max(0, (earn - tax - spend) * P.lifestyleShare);
    // 일하는 해에는 세후 소득의 일정 몫 넘게 쓰지 않는다(월급이 적으면 방값, 씀씀이를 줄여 산다)
    if (c.status === "job" || c.status === "selfemp") spend = Math.min(spend, (earn - tax) * P.workSpendCap);
  }
  spend = Math.round(spend);
  const interest = Math.round(c.bank >= 0 ? c.bank * P.depositRate : c.bank * P.debtRate);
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
