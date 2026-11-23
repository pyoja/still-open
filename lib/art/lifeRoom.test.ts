import { describe, expect, it } from "vitest";
import { LIFEROOM_W, peopleRow } from "./lifeRoom";
import { PET_BOX } from "./pets";

describe("결말 방 사람 줄", () => {
  it("반려동물 자리를 비운 채 1~8명이 모두 그 왼쪽에 선다", () => {
    for (const kind of Object.keys(PET_BOX) as (keyof typeof PET_BOX)[]) {
      const petW = PET_BOX[kind].w * 2 + 8;
      for (let n = 1; n <= 8; n++) {
        const { step, x0, avail } = peopleRow(n, petW);
        expect(avail).toBe(LIFEROOM_W - petW);
        expect(x0).toBeGreaterThanOrEqual(0);
        expect(x0 + step * n).toBeLessThanOrEqual(LIFEROOM_W - petW);
      }
    }
  });
});

import { scaledPainter } from "./lifeRoom";

describe("확대 그리기(12차 짝눈)", () => {
  it("한 칸짜리 점은 위치의 홀짝과 상관없이 같은 크기다", () => {
    for (const k of [1.25, 1.5]) {
      const seen = new Set<string>();
      const base = { width: 400, height: 200, glow: () => {}, rect: (_x: number, _y: number, w: number, h: number) => { seen.add(`${w}x${h}`); } };
      const sp = scaledPainter(base as never, k, 10, 20);
      for (let x = 0; x < 12; x++) for (let y = 0; y < 12; y++) sp.rect(x, y, 1, 1, "#000");
      expect(seen.size).toBe(1);
    }
  });
});
