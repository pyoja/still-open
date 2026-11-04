import { describe, expect, it } from "vitest";
import { FOCUS } from "@/lib/life/events";
import { chipsFor, focusFor } from "./FocusPanel";

describe("직장 시기 태도 3버튼", () => {
  it("직장에 다니면 초점 칩 대신 태도 3개가 나온다", () => {
    expect(chipsFor(30, "job").map((c) => c.label)).toEqual(["버티기", "이직 준비", "딱 월급만큼"]);
    expect(chipsFor(30, "selfemp").map((c) => c.label)).not.toContain("버티기");
    expect(chipsFor(15, "school").map((c) => c.label)).toContain("공부");
  });
  it("회사를 그만두면 고른 태도는 자동으로 돌아간다", () => {
    expect(focusFor("w-prep", 30, "job")).toBe("prep");
    expect(focusFor("w-prep", 31, "seeking")).toBeUndefined();
  });
  it("태도 3개의 효과 합은 다른 초점과 같은 +1", () => {
    for (const f of ["endure", "prep", "coast"] as const) expect(Object.values(FOCUS[f].fx).reduce((a, b) => a + (b ?? 0), 0)).toBe(1);
  });
});
