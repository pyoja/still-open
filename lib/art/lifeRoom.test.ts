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
