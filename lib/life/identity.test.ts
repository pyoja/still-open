import { describe, expect, it } from "vitest";
import { birthFacts, parentJobOf, religionOf } from "./facts";

describe("신원 카드와 부모 직업(화면 표시용)", () => {
  it("종교는 같은 씨앗이면 같고, 통계 비중대로 퍼진다(종교 없음이 가장 많다)", () => {
    expect(religionOf(7)).toBe(religionOf(7));
    const n = new Map<string, number>();
    for (let s = 1; s <= 2000; s++) n.set(religionOf(s), (n.get(religionOf(s)) ?? 0) + 1);
    const none = (n.get("종교 없음") ?? 0) / 2000;
    expect(none).toBeGreaterThan(0.5);
    expect(none).toBeLessThan(0.62);
    expect(n.has("개신교") && n.has("불교") && n.has("천주교")).toBe(true);
  });
  it("부모 직업은 집안 설정에서 나오고 65세부터 은퇴다", () => {
    const kinds = new Set<string>();
    for (let s = 1; s <= 300; s++) {
      const f = birthFacts(s).family;
      const a = parentJobOf(s, f, "아버지", 40), m = parentJobOf(s, f, "어머니", 40);
      kinds.add(f.parent);
      expect(a.length).toBeGreaterThan(0); expect(m.length).toBeGreaterThan(0);
      if (f.parent === "single") expect([a, m].sort()).toEqual(["전업 가사", "직장인"]);
      if (f.parent === "farm") expect(a).toBe("농사");
      expect(parentJobOf(s, f, "어머니", 65)).toBe("은퇴");
    }
    expect(kinds.size).toBeGreaterThanOrEqual(4);
  });
});
