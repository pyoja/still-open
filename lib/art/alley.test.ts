import { describe, expect, it } from "vitest";
import { ALLEY_H, ALLEY_W, CYCLE_MS, drawAlley, shopPhase } from "./alley";
import { BufferPainter } from "./painter";

const frame = (t: number, night: boolean) => {
  const p = new BufferPainter(ALLEY_W, ALLEY_H);
  drawAlley(p, t, night);
  return Buffer.from(p.data).toString("base64");
};

describe("골목의 하루", () => {
  it("같은 시각이면 같은 그림이고, 시간이 지나면 움직인다", () => {
    expect(frame(5000, false)).toBe(frame(5000, false));
    expect(frame(5000, false)).not.toBe(frame(5600, false));
    expect(frame(5000, true)).not.toBe(frame(5000, false));
  });

  it("빈 화면이 없다(모든 칸이 칠해진다)", () => {
    const p = new BufferPainter(ALLEY_W, ALLEY_H);
    drawAlley(p, 12345, true);
    for (let i = 3; i < p.data.length; i += 4) expect(p.data[i]).toBe(255);
  });

  it("한 순환에 닫힘 → 어둠 → 공사 → 새 가게가 차례로 나온다", () => {
    const states: string[] = [];
    for (let s = 0; s < 28; s++) states.push(shopPhase(s * 1000).state);
    const order = states.filter((v, i) => i === 0 || v !== states[i - 1]);
    expect(order).toEqual(["open", "half", "closed", "dark", "works", "grand", "open"]);
  });

  it("아홉 번 중 여덟 번만 닫고 가게는 네 곳을 돈다(폐업:개업 ≈ 1250:1407)", () => {
    let closes = 0;
    const seen = new Set<number>();
    for (let c = 0; c < 900; c++) {
      const ph = shopPhase(c * CYCLE_MS);
      if (ph.closes) closes++;
      seen.add(ph.idx);
    }
    expect(closes / 900).toBeCloseTo(8 / 9, 5);
    expect(seen.size).toBe(4);
  });
});
