// 보정 테스트(PLAN.md M2 끝의 기준): 엔진을 1만 번 돌려 3년 생존율이 실제 통계와 ±5%p 안.
// 보정 값은 씨앗값 1~3000으로 찾았고, 이 시험은 겹치지 않는 씨앗값 100001~110000을 쓴다(과적합 방지).
import { describe, expect, it } from "vitest";
import { num } from "./data";
import { PATHS, PATH_NAME, TARGET_3Y, simulateLife, survivedThrough, type Path } from "./index";

const RUNS = 10_000;
const FIRST_SEED = 100_001;
const TOLERANCE_PP = 5;

function survivalRate(path: Path, years: number): number {
  let alive = 0;
  for (let i = 0; i < RUNS; i++) if (survivedThrough(simulateLife(FIRST_SEED + i, path), years)) alive++;
  return (alive / RUNS) * 100;
}

describe("보정 테스트: 1만 판의 3년 생존율이 정답 ±5%p", () => {
  it.each<Path>([...PATHS, "bunsik", "academy"])("%s", (path) => {
    const got = survivalRate(path, 3);
    const want = TARGET_3Y[path].value;
    console.log(`${PATH_NAME[path]}: 3년 생존율 ${got.toFixed(1)}% (정답 ${want}%, ${TARGET_3Y[path].id})`);
    expect(Math.abs(got - want)).toBeLessThanOrEqual(TOLERANCE_PP);
  });
});

// 3년을 맞추는 것이 기준이다. 1년·5년은 모델이 완벽히 따라가지 못해(스마트스토어 1년이 통계보다 높게 나옴) 큰 이탈만 잡는다.
describe("곁가지 확인: 1년·5년 생존율이 통계와 크게 어긋나지 않는다(±20%p)", () => {
  const side: [Path, number, number][] = [
    ["cafe", num("survival.cafe.1y"), num("survival.cafe.5y")],
    ["online", num("survival.online_seller.1y"), num("survival.online_seller.5y")],
    ["ai", num("survival.ict.1y"), num("survival.ict.5y")],
  ];
  it.each(side)("%s", (path, y1, y5) => {
    expect(Math.abs(survivalRate(path, 1) - y1)).toBeLessThanOrEqual(20);
    expect(Math.abs(survivalRate(path, 5) - y5)).toBeLessThanOrEqual(20);
  });
});

describe("폐업 뒤 모양 확인", () => {
  it("폐업한 판 중 빚이 남은 비율이 통계(68.5%)와 ±15%p 안(4개 길 평균)", () => {
    let closed = 0, debt = 0;
    for (const path of PATHS) {
      for (let i = 0; i < 3000; i++) {
        const r = simulateLife(FIRST_SEED + i, path);
        if (r.closedYear === null) continue;
        closed++;
        if (r.netWorthAtEnd < 0) debt++;
      }
    }
    const share = (debt / closed) * 100;
    console.log(`빚이 남은 폐업 ${share.toFixed(1)}% (통계 ${num("survival.closure.had_debt_share")}%, 희망리턴패키지 참여자 대상이라 치우쳤을 수 있음)`);
    expect(Math.abs(share - num("survival.closure.had_debt_share"))).toBeLessThanOrEqual(15);
  });
  it("결말이 한쪽으로만 쏠리지 않는다: 빚 없이 정리한 폐업이 폐업의 5% 이상", () => {
    let closed = 0, quiet = 0;
    for (const path of PATHS) {
      for (let i = 0; i < 3000; i++) {
        const r = simulateLife(FIRST_SEED + i, path);
        if (r.closedYear === null) continue;
        closed++;
        if (r.netWorthAtEnd >= 0) quiet++; // 결말 이름은 햇수로 나뉘므로 돈이 남았는지로 센다
      }
    }
    expect(quiet / closed).toBeGreaterThanOrEqual(0.05);
  });
});
