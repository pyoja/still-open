import { describe, expect, it } from "vitest";
import { BufferPainter } from "./painter";
import { CHIBI_FEMALE, CHIBI_H, CHIBI_HEAD, CHIBI_MALE, CHIBI_OUTLINE, CHIBI_W, drawChibi } from "./chibi";

function render(sex: "male" | "female") {
  const b = new BufferPainter(CHIBI_W, CHIBI_H);
  drawChibi(b, sex, 0, 0);
  return b;
}
const colors = (b: BufferPainter) => {
  const s = new Set<string>();
  for (let j = 0; j < CHIBI_H; j++) for (let i = 0; i < CHIBI_W; i++) if (b.data[(j * CHIBI_W + i) * 4 + 3]) s.add(b.pixel(i, j));
  return s;
};
const mask = (g: string[]) => g.map((r) => [...r].map((c) => c !== "."));

describe("꼬마 모양 청년 그림", () => {
  it("격자는 모두 24칸 폭 34칸 높이", () => {
    for (const g of [CHIBI_MALE, CHIBI_FEMALE]) {
      expect(g).toHaveLength(CHIBI_H);
      for (const r of g) expect(r).toHaveLength(CHIBI_W);
    }
  });
  it("한 사람은 6~8색이고 테두리는 검정이 아닌 짙은 갈색이다", () => {
    expect(CHIBI_OUTLINE).not.toBe("#000000");
    for (const sex of ["male", "female"] as const) {
      const c = colors(render(sex));
      expect(c.size).toBeGreaterThanOrEqual(6);
      expect(c.size).toBeLessThanOrEqual(8);
      expect(c.has(CHIBI_OUTLINE)).toBe(true);
    }
  });
  it("머리가 키의 절반에 못 미친다(2~2.5등신)", () => {
    expect(CHIBI_H / CHIBI_HEAD).toBeGreaterThan(2);
    expect(CHIBI_H / CHIBI_HEAD).toBeLessThanOrEqual(2.5);
  });
  it("눈은 2x2 점 두 개다(8, 9번 줄 같은 자리)", () => {
    for (const g of [CHIBI_MALE, CHIBI_FEMALE]) {
      const eyes = (r: string) => [...r].map((c, i) => (c === "o" ? i : -1)).filter((i) => i >= 6 && i <= 17);
      expect(eyes(g[8])).toEqual(eyes(g[9]));
      expect(eyes(g[8])).toHaveLength(4);
    }
  });
  it("윤곽만으로 남녀가 갈린다", () => {
    const a = mask(CHIBI_MALE), b = mask(CHIBI_FEMALE);
    let diff = 0;
    for (let j = 0; j < CHIBI_H; j++) for (let i = 0; i < CHIBI_W; i++) if (a[j][i] !== b[j][i]) diff++;
    expect(diff).toBeGreaterThan(50);
  });
});
