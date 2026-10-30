// 엔진을 고칠 때 "원래 인생이 그대로인지" 지키는 지문. 일부러 바꿨다면 새 값으로 갱신한다.
import { describe, expect, it } from "vitest";
import { simulateLife } from "./simulate";

function fingerprint(): string {
  let h = 2166136261;
  for (let seed = 1; seed <= 300; seed++) {
    const l = simulateLife(seed);
    const s = [l.region, l.sex, l.quintile, l.deathAge, l.cause, l.marriages.length, l.divorces.length, l.births.length, l.rows.reduce((a, r) => a + r.income, 0), l.rows.filter((r) => r.owner).length].join("|");
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  }
  return h.toString(16);
}

describe("인생 엔진 기준 지문", () => {
  it("씨앗 1~300의 인생이 이전과 같다", () => {
    expect(fingerprint()).toBe("5cbaa9d0");
  });
});
