import { describe, expect, it } from "vitest";
import { groupByAge, type UiLine } from "./LifeLog";

const L = (age: number, text: string): UiLine => ({ age, text, tone: "plain" });

describe("groupByAge", () => {
  it("같은 나이의 연속한 줄을 한 묶음으로 만든다", () => {
    const g = groupByAge([L(5, "a"), L(5, "b"), L(6, "c"), L(6, "d"), L(6, "e")]);
    expect(g.map((x) => [x.age, x.lines.length])).toEqual([[5, 2], [6, 3]]);
  });
  it("빈 기록은 빈 목록", () => {
    expect(groupByAge([])).toEqual([]);
  });
});
