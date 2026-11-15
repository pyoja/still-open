// 세후 계산(2026-11-15, intent/career-money-realism.md B1). 흔히 알려진 실수령액 표와 크게 어긋나지 않는지 본다
import { describe, expect, it } from "vitest";
import { netMonthly, payYear } from "./pay";

describe("세전 → 세후", () => {
  it("연봉이 오를수록 떼는 몫이 커진다", () => {
    const share = [2400, 3000, 4000, 6000, 8000, 10000, 15000].map((g) => payYear(g).net / g);
    for (let i = 1; i < share.length; i++) expect(share[i]).toBeLessThan(share[i - 1]);
  });
  it("실수령 비율이 흔히 알려진 범위다(연 3천만 약 89%, 6천만 약 84%, 1억 약 76%)", () => {
    const r = (g: number) => payYear(g).net / g;
    expect(r(3000)).toBeGreaterThan(0.86); expect(r(3000)).toBeLessThan(0.92);
    expect(r(6000)).toBeGreaterThan(0.81); expect(r(6000)).toBeLessThan(0.87);
    expect(r(10000)).toBeGreaterThan(0.72); expect(r(10000)).toBeLessThan(0.8);
  });
  it("내역의 합이 세전과 세후의 차이와 같다", () => {
    const p = payYear(5001);
    expect(Math.abs(p.gross - p.net - (p.pension + p.health + p.care + p.job + p.incomeTax + p.localTax))).toBeLessThanOrEqual(3);
  });
  it("0원이면 0원", () => { expect(netMonthly(0)).toBe(0); });
});
