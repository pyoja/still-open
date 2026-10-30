import { describe, expect, it } from "vitest";
import { createRng, PATHS, simulateCohort, simulateLife, HORIZON_YEARS } from "./index";

describe("난수", () => {
  it("같은 씨앗값이면 같은 수열이고, 다른 씨앗값이면 다르다", () => {
    const a = createRng(7), b = createRng(7), c = createRng(8);
    const sa = Array.from({ length: 5 }, () => a.next());
    expect(sa).toEqual(Array.from({ length: 5 }, () => b.next()));
    expect(sa).not.toEqual(Array.from({ length: 5 }, () => c.next()));
  });
  it("fork는 이름이 같으면 항상 같고, 부모 수열을 소비하지 않는다", () => {
    const r = createRng(1);
    const x = r.fork("a").next();
    r.next();
    expect(createRng(1).fork("a").next()).toBe(x);
    expect(createRng(1).fork("b").next()).not.toBe(x);
  });
});

describe("한 판의 인생", () => {
  it.each(PATHS)("%s: 같은 씨앗값 = 같은 인생", (path) => {
    expect(simulateLife(123, path)).toEqual(simulateLife(123, path));
  });
  it("씨앗값이 다르면 인생이 달라진다", () => {
    expect(simulateLife(1, "cafe")).not.toEqual(simulateLife(2, "cafe"));
  });
  it("출발 나이는 25~29세에서 뽑히고, 최대 20년을 넘지 않는다", () => {
    for (let s = 1; s <= 200; s++) {
      const r = simulateLife(s, "cafe");
      expect(r.start.age).toBeGreaterThanOrEqual(25);
      expect(r.start.age).toBeLessThanOrEqual(29);
      expect(r.years.length).toBeLessThanOrEqual(HORIZON_YEARS);
    }
  });
  it("폐업한 판만 '그 뒤' 한 문장이 있고, 20년을 채운 판에는 없다", () => {
    for (let s = 1; s <= 300; s++) {
      const r = simulateLife(s, "online");
      expect(r.aftermath === null).toBe(r.closedYear === null);
    }
  });
  it("1년 더 모으면(waitYears) 같은 씨앗값에서 모은 돈이 늘고 나이도 든다", () => {
    const a = simulateLife(5, "cafe"), b = simulateLife(5, "cafe", { waitYears: 2 });
    expect(b.start.savings).toBeGreaterThan(a.start.savings);
    expect(b.start.age).toBe(a.start.age + 2);
  });
  it("부업(회사 월급 유지)은 회사원일 때만 적용되고 체력이 줄어든다", () => {
    let seen = false;
    for (let s = 1; s <= 400 && !seen; s++) {
      const r = simulateLife(s, "ai", { sideJob: true });
      if (r.start.status === "임금근로자") {
        seen = true;
        expect(r.years[0].stamina).toBeLessThan(100);
      } else {
        expect(r.years[0].stamina).toBe(100);
      }
    }
    expect(seen).toBe(true);
  });
});

describe("같은 날 창업한 4명", () => {
  it("항상 4명이고, 씨앗값이 같으면 같은 4명이다", () => {
    const a = simulateCohort(99, "chicken"), b = simulateCohort(99, "chicken");
    expect(a.peers).toHaveLength(4);
    expect(a).toEqual(b);
  });
});
