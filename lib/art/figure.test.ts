import { describe, expect, it } from "vitest";
import { BufferPainter } from "./painter";
import { drawYoung, FIG_H, FIG_W, YOUNG_FEMALE, YOUNG_MALE } from "./figure";
import { paletteColors } from "./pal";

function render(sex: "male" | "female") {
  const b = new BufferPainter(FIG_W, FIG_H);
  drawYoung(b, sex, 0, 0);
  return b;
}
function colors(b: BufferPainter): Set<string> {
  const s = new Set<string>();
  for (let j = 0; j < FIG_H; j++) for (let i = 0; i < FIG_W; i++) if (b.data[(j * FIG_W + i) * 4 + 3]) s.add(b.pixel(i, j));
  return s;
}
const mask = (g: string[]) => g.map((r) => [...r].map((c) => c !== "."));

describe("손으로 찍은 청년 그림", () => {
  it("격자는 모두 20칸 폭 40칸 높이", () => {
    for (const g of [YOUNG_MALE, YOUNG_FEMALE]) {
      expect(g).toHaveLength(FIG_H);
      for (const r of g) expect(r).toHaveLength(FIG_W);
    }
  });
  it("한 사람은 8색 이하이고 모두 고정 팔레트 색이다", () => {
    const pal = new Set(paletteColors());
    expect(pal.size).toBeLessThanOrEqual(32);
    for (const sex of ["male", "female"] as const) {
      const c = colors(render(sex));
      expect(c.size).toBeLessThanOrEqual(8);
      for (const x of c) expect(pal.has(x)).toBe(true);
    }
  });
  it("그림자(윤곽)만으로 남녀가 갈린다: 윤곽이 서로 꽤 다르다", () => {
    const a = mask(YOUNG_MALE), b = mask(YOUNG_FEMALE);
    let diff = 0;
    for (let j = 0; j < FIG_H; j++) for (let i = 0; i < FIG_W; i++) if (a[j][i] !== b[j][i]) diff++;
    expect(diff).toBeGreaterThan(90);
  });
  it("한 줄이 통째로 한 색인 가로줄무늬는 없다(윗옷 줄을 이어 붙이지 않는다)", () => {
    for (const g of [YOUNG_MALE, YOUNG_FEMALE]) {
      let run = 1;
      for (let j = 1; j < g.length; j++) {
        run = g[j] === g[j - 1] ? run + 1 : 1;
        expect(run).toBeLessThanOrEqual(14); // 다리·팔 같은 세로 구조는 반복하지만, 몸 전체 줄이 반복되진 않는다
      }
    }
  });
});
