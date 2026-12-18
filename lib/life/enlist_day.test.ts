import { describe, expect, it } from "vitest";
import { simulateLife } from "./simulate";

describe("입대 전날 이야기 자리", () => {
  it("cu_enlist_day는 입대 바로 전 해에만 나오고, 군 복무 중이나 전역한 해에는 나오지 않는다", () => {
    let seen = 0;
    for (let s = 1; s <= 1000; s++) {
      const l = simulateLife(s);
      l.rows.forEach((r, k) => {
        if (!r.story.some((x) => x.id === "cu_enlist_day")) return;
        seen++;
        expect(r.status, `seed ${s} ${r.age}세`).not.toBe("military");
        expect(l.rows[k + 1]?.status, `seed ${s} ${r.age}세 다음 해`).toBe("military");
      });
    }
    expect(seen).toBeGreaterThan(20);
  });
});
