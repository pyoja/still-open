import { describe, expect, it } from "vitest";
import { lifeRun } from "./simulate";

// 2026-11-17 5차: 집이 있는 사람은 연금 카드 뒤에 주택연금 카드를 받는다
describe("주택연금 카드", () => {
  it("집 가진 판에서 나오고, 가입을 고르면 끝까지 돌아간다", () => {
    let seen = 0, joined = 0;
    for (let seed = 1; seed <= 300 && joined < 3; seed++) {
      const run = lifeRun(seed, { interactive: true });
      let pick: number | undefined = undefined;
      for (;;) {
        const r = run.next(pick);
        pick = undefined;
        if (r.done) break;
        const s = r.value;
        if (s.kind === "event" && s.event.id === "housing_pension") {
          seen++;
          expect(s.age).toBeGreaterThanOrEqual(68);
          pick = 1;
          joined++;
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, 120000);
});
