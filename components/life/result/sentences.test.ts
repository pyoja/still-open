import { describe, expect, it } from "vitest";
import { funeralLine, lastYearLine } from "@/lib/life/result";
import { simulateLife } from "@/lib/life/simulate";
import { splitSentences } from "./sentences";

describe("결말 문장 나누기", () => {
  it("마침표 뒤 공백에서 문장마다 자른다", () => {
    expect(splitSentences("90세. 일에서 물러난 채 마지막 해를 맞았습니다.")).toEqual(["90세.", "일에서 물러난 채 마지막 해를 맞았습니다."]);
    expect(splitSentences("자녀 2명이 마지막 길을 배웅했습니다. 3일 동안 빈소가 열렸습니다.")).toHaveLength(2);
  });
  it("소수점과 숫자 안의 점은 자르지 않는다", () => {
    expect(splitSentences("합계출산율 0.799명은 낮습니다.")).toEqual(["합계출산율 0.799명은 낮습니다."]);
  });
  it("빈 문자열은 빈 배열이고, 마침표가 없으면 한 문장이다", () => {
    expect(splitSentences("")).toEqual([]);
    expect(splitSentences("단 한 번뿐인 인생")).toEqual(["단 한 번뿐인 인생"]);
  });
  it("실제 결말 문장이 빈 조각 없이 나뉜다", () => {
    for (const seed of [1, 7, 42, 123]) {
      const l = simulateLife(seed);
      for (const t of [lastYearLine(l), funeralLine(l)]) {
        const parts = splitSentences(t);
        expect(parts.length).toBeGreaterThan(0);
        expect(parts.join(" ")).toBe(t.replace(/\s+/g, " ").trim());
      }
    }
  });
});
