import { describe, expect, it } from "vitest";
import { lifeTitle } from "./ending";
import { simulateLife } from "./simulate";

describe("인생 제목", () => {
  const titles = Array.from({ length: 1500 }, (_, i) => lifeTitle(simulateLife(i + 1)).title);
  it("모든 인생에 제목이 붙고 이유 문장이 있다", () => {
    for (let i = 1; i <= 300; i++) {
      const t = lifeTitle(simulateLife(i));
      expect(t.title.length).toBeGreaterThan(2);
      expect(t.why.length).toBeGreaterThan(5);
    }
  });
  it("제목이 한쪽으로 쏠리지 않고 여러 가지가 나온다", () => {
    const count = new Map<string, number>();
    for (const t of titles) count.set(t, (count.get(t) ?? 0) + 1);
    expect(count.size).toBeGreaterThanOrEqual(8);
    expect(Math.max(...count.values()) / titles.length).toBeLessThan(0.5);
  });
});
