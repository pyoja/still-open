import { describe, expect, it } from "vitest";
import { placesOf } from "./lifeMap";

describe("인생 지도 placesOf", () => {
  it("이사가 없으면 태어난 곳에서 사망 나이만큼 산다", () => {
    expect(placesOf({ sido: "경기", deathAge: 76, moves: [] })).toEqual([{ sido: "경기", years: 76 }]);
  });
  it("이사를 따라 곳별 햇수를 세고 합은 사망 나이와 같다", () => {
    const p = placesOf({ sido: "전남", deathAge: 80, moves: [{ age: 19, from: "전남 목포시", to: "서울 관악구" }, { age: 35, from: "서울 관악구", to: "경기 수원시" }] });
    expect(p).toEqual([{ sido: "전남", years: 19 }, { sido: "서울", years: 16 }, { sido: "경기", years: 45 }]);
    expect(p.reduce((a, x) => a + x.years, 0)).toBe(80);
  });
  it("같은 시·도로 옮기면 합친다", () => {
    expect(placesOf({ sido: "서울", deathAge: 50, moves: [{ age: 20, from: "서울 중구", to: "서울 강남구" }] })).toEqual([{ sido: "서울", years: 50 }]);
  });
});
