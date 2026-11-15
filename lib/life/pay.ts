// 세전 월급 → 세후(2026-11-15, intent/career-money-realism.md 제안 B1). 단위는 만 원.
// 4대 보험 근로자 몫과 근로소득세(간이 계산)를 뺀다. 요율과 세율 구간은 data/money.json(법령, 공식 고시)에서 읽는다.
// 간이 계산의 가정(D): 본인 1명 기본공제, 보험료 공제와 표준세액공제만, 비과세 소득과 그 밖의 공제는 없다.
import { dist, num } from "../engine/data";

const R = {
  pension: () => num("pay.rate.pension") / 100,
  pensionCap: () => num("pay.cap.pension_monthly"),
  health: () => num("pay.rate.health") / 100,
  care: () => num("pay.rate.care") / 100,
  job: () => num("pay.rate.employment") / 100,
};

/** 구간표(라벨 = 구간 상한 만 원, "이상"은 끝) → 누진 계산 */
function progressive(x: number, id: string): number {
  let lo = 0;
  let sum = 0;
  for (const b of dist(id)) {
    const hi = b.label === "이상" ? Infinity : Number(b.label);
    if (x > lo) sum += (Math.min(x, hi) - lo) * (b.value / 100);
    lo = hi;
  }
  return sum;
}

export interface PayYear { gross: number; pension: number; health: number; care: number; job: number; incomeTax: number; localTax: number; net: number }

/** 연봉(세전, 만 원) → 한 해 공제 내역과 세후 */
export function payYear(gross: number): PayYear {
  if (gross <= 0) return { gross: 0, pension: 0, health: 0, care: 0, job: 0, incomeTax: 0, localTax: 0, net: 0 };
  const m = gross / 12;
  const pension = Math.min(m, R.pensionCap()) * R.pension() * 12;
  const health = gross * R.health();
  const care = gross * R.care();
  const job = gross * R.job();
  const earnedDed = Math.min(num("tax.earned.deduction_cap"), progressive(gross, "tax.earned.deduction"));
  const base = Math.max(0, gross - earnedDed - num("tax.basic_deduction") - pension - health - care - job);
  const calc = progressive(base, "tax.income.brackets");
  // 근로소득세액공제: 산출세액 일정액까지 55%, 넘는 몫 30%. 한도는 총급여에 따라 준다
  const cut = num("tax.earned_credit.threshold");
  const credit0 = calc <= cut ? calc * 0.55 : cut * 0.55 + (calc - cut) * 0.3;
  const lim = dist("tax.earned_credit.limit");
  const limit = gross <= Number(lim[0].label) ? lim[0].value : gross <= Number(lim[1].label) ? Math.max(lim[1].value, lim[0].value - (gross - Number(lim[0].label)) * 0.008) : Math.max(lim[2].value, lim[1].value - (gross - Number(lim[1].label)) * 0.5);
  const incomeTax = Math.max(0, calc - Math.min(credit0, limit) - num("tax.standard_credit"));
  const localTax = incomeTax * (num("tax.local_share") / 100);
  const net = gross - pension - health - care - job - incomeTax - localTax;
  const r = (v: number) => Math.round(v);
  return { gross: r(gross), pension: r(pension), health: r(health), care: r(care), job: r(job), incomeTax: r(incomeTax), localTax: r(localTax), net: r(net) };
}

/** 월급(세전) → 세후 월급(만 원, 반올림) */
export const netMonthly = (grossMonthly: number): number => Math.round(payYear(grossMonthly * 12).net / 12);

/** 한 해 세금과 보험 합계(만 원) */
export const payDeduct = (gross: number): number => { const p = payYear(gross); return p.gross - p.net; };
