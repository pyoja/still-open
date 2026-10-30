import { describe, expect, it } from "vitest";
import { drawHome, HOME_H, HOME_W, type HomeArt } from "./home";
import { BufferPainter } from "./painter";

describe("0세 집 장면", () => {
  it.each(["basement", "villa", "apartment", "house"] as HomeArt[])("%s: 화면을 빈틈없이 채우고 시간이 흐르면 움직인다", (kind) => {
    const a = new BufferPainter(HOME_W, HOME_H);
    const b = new BufferPainter(HOME_W, HOME_H);
    drawHome(a, kind, 0, 1);
    drawHome(b, kind, 1000, 1);
    for (let i = 3; i < a.data.length; i += 4) expect(a.data[i]).toBe(255);
    expect(Array.from(a.data)).not.toEqual(Array.from(b.data));
  });

  it("같은 시각이면 같은 그림이다", () => {
    const a = new BufferPainter(HOME_W, HOME_H);
    const b = new BufferPainter(HOME_W, HOME_H);
    drawHome(a, "villa", 4321, 2);
    drawHome(b, "villa", 4321, 2);
    expect(Array.from(a.data)).toEqual(Array.from(b.data));
  });

  it("집 종류마다 다르게 보인다", () => {
    const kinds: HomeArt[] = ["basement", "villa", "apartment", "house"];
    const imgs = kinds.map((k) => {
      const p = new BufferPainter(HOME_W, HOME_H);
      drawHome(p, k, 0, 0);
      return Array.from(p.data).join(",");
    });
    expect(new Set(imgs).size).toBe(4);
  });
});
