import { describe, expect, it } from "vitest";
import { dailyPreview, dailySeed, dateKST } from "./daily";

describe("오늘의 공채", () => {
  it("한국 날짜로 바뀐다(UTC 15시가 한국의 다음 날 0시)", () => {
    expect(dateKST(Date.UTC(2026, 9, 30, 14, 59, 59))).toBe("2026-10-30");
    expect(dateKST(Date.UTC(2026, 9, 30, 15, 0, 0))).toBe("2026-10-31");
  });

  it("같은 날이면 같은 씨앗·같은 가게, 날짜가 다르면 대체로 다르다", () => {
    expect(dailySeed("2026-10-30")).toBe(dailySeed("2026-10-30"));
    expect(dailyPreview("2026-10-30")).toEqual(dailyPreview("2026-10-30"));
    const seeds = new Set(Array.from({ length: 30 }, (_, i) => dailySeed(`2026-11-${String(i + 1).padStart(2, "0")}`)));
    expect(seeds.size).toBe(30);
  });
});
