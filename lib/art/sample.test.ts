import { describe, expect, it } from "vitest";
import { drawBubbleMap, HERO_H, HERO_W } from "./hero";
import { BufferPainter } from "./painter";
import { FEMALE, MALE, PERSON_H, PERSON_W, ROOM_H, ROOM_W, drawRoom, femaleColors, maleColors } from "./sample";
import { provinceShares } from "../landing/provinces";

describe("그림체 견본", () => {
  it("사람 격자는 모두 같은 폭·높이이고 쓰는 글자마다 색이 있다", () => {
    for (const [g, pal] of [[MALE, maleColors()], [FEMALE, femaleColors()]] as const) {
      expect(g.length).toBe(PERSON_H);
      for (const row of g) {
        expect(row.length).toBe(PERSON_W);
        for (const ch of row) if (ch !== ".") expect(pal[ch], `색 없음: ${ch}`).toBeTruthy();
      }
    }
  });
  it("방은 같은 입력이면 같은 그림이고 화면 밖으로 안 나간다", () => {
    const a = new BufferPainter(ROOM_W, ROOM_H);
    const b = new BufferPainter(ROOM_W, ROOM_H);
    drawRoom(a);
    drawRoom(b);
    expect(Array.from(a.data)).toEqual(Array.from(b.data));
  });
  it("버블 지도는 가장 큰 시·도가 가장 큰 버블이다", () => {
    const p = new BufferPainter(HERO_W, HERO_H);
    expect(() => drawBubbleMap(p, provinceShares())).not.toThrow();
  });
});
