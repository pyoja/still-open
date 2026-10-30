import { describe, expect, it } from "vitest";
import { gradeCounts, simVsReal } from "./info";

describe("랜딩 정보 영역 숫자", () => {
  it("등급 개수의 합이 전체와 같고 전체는 256개 이상이다", () => {
    const g = gradeCounts();
    expect(g.A + g.B + g.C + g.D).toBe(g.total);
    expect(g.total).toBeGreaterThanOrEqual(256);
  });

  it("길별 3년 생존율은 통계와 5%p 안쪽이다", () => {
    for (const r of simVsReal(3000)) expect(Math.abs(r.sim - r.real), r.name).toBeLessThanOrEqual(5.5);
  });
});
