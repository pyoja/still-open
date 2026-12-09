// 남은 사람들 열과 공유 카드 제외 줄: 먼저 떠난 아이는 빠지고, 손주는 나오고, 사별 줄은 공유에 실리지 않는다.
import { describe, expect, it } from "vitest";
import { simulateLife } from "./simulate";
import { remaining } from "./remaining";
import { pickHighlights } from "./shareCards";

const lives = Array.from({ length: 600 }, (_, i) => simulateLife(i + 1));

describe("남은 사람들", () => {
  it("먼저 떠난 아이는 열에 나오지 않고, 같은 씨앗은 같은 열을 낸다", () => {
    for (const l of lives) {
      const r = remaining(l);
      const keys = new Set(r.map((x) => x.key));
      l.births.forEach((b, i) => { if (b.diedAt !== undefined) expect(keys.has(`kid${i}`), `seed ${l.seed}`).toBe(false); });
      expect(remaining(l)).toEqual(r);
    }
  });
  it("손주가 있는 인생은 열에 손주가 나온다", () => {
    const withGrand = lives.filter((l) => (l.grands ?? []).length > 0);
    expect(withGrand.length).toBeGreaterThan(0);
    for (const l of withGrand) expect(remaining(l).some((x) => x.key.startsWith("grand:")), `seed ${l.seed}`).toBe(true);
  });
});

describe("공유 카드 제외", () => {
  it("아이를 먼저 보낸 줄은 중요한 줄로 뽑히지 않는다", () => {
    const log = [
      { age: 40, text: "아이를 먼저 보냈습니다.", tone: "bad" as const, id: "kid_gone" },
      { age: 41, text: "그 이듬해 한 줄.", tone: "bad" as const, id: "kid_gone_after" },
      { age: 42, text: "다른 줄.", tone: "good" as const, id: "x" },
    ];
    const out = pickHighlights(log as never, 5);
    expect(out.map((l) => l.id)).toEqual(["x"]);
  });
});
