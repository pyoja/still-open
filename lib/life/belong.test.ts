import { describe, expect, it } from "vitest";
import { belongOf } from "./belong";
import { simulateLife } from "./simulate";

describe("가족과 삶(belong)", () => {
  it("시드 1~1000: 결혼 중 연인 없음, 떠난 반려동물은 떠난 기록, 취미 3개 이하", () => {
    let marriedLover = 0, goneLive = 0, over3 = 0, withPet = 0, withHobby = 0, withLover = 0;
    for (let seed = 1; seed <= 1000; seed++) {
      const life = simulateLife(seed);
      for (let n = 1; n <= life.rows.length; n += 3) {
        const rows = life.rows.slice(0, n);
        const b = belongOf(rows, life.cast, seed);
        if (rows[n - 1].marital === "married" && b.lover) marriedLover++;
        if (b.pet && b.pet.goneAt !== undefined && b.pet.goneAt > rows[n - 1].age) goneLive++;
        if (b.hobbies.length > 3) over3++;
        if (n === life.rows.length) { if (b.pet) withPet++; if (b.hobbies.length) withHobby++; }
        if (b.lover) withLover++;
      }
    }
    expect(marriedLover).toBe(0);
    expect(goneLive).toBe(0);
    expect(over3).toBe(0);
    expect(withPet).toBeGreaterThan(0);
    expect(withHobby).toBeGreaterThan(0);
    expect(withLover).toBeGreaterThan(0);
  });
});
