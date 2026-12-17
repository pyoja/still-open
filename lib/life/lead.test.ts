// 결정 창 앞에 먼저 보일 이야기 줄(lead): 그해 줄의 일부이고, 한 해에 같은 줄이 두 번 나오지 않는다.
import { describe, expect, it } from "vitest";
import { lifeRun } from "./simulate";

describe("결정 앞 이야기 줄(lead)", () => {
  it("lead 줄은 그해 줄 안에 있고 중복이 없다", () => {
    let total = 0;
    for (const seed of [1, 7, 42, 101, 2024, 31337]) {
      const run = lifeRun(seed, { interactive: true });
      let r = run.next(undefined);
      let led: string[] = [];
      while (!r.done) {
        const v = r.value;
        if (v.kind === "event") {
          if (v.lead) { expect(v.lead.length).toBeGreaterThan(0); led.push(...v.lead.map((l) => l.text)); }
          r = run.next(v.event.def);
        } else {
          if (v.kind === "year") {
            const texts = v.row.story.map((l) => l.text);
            for (const t of led) expect(texts).toContain(t);
            expect(new Set(led).size).toBe(led.length);
            total += led.length;
            led = [];
          }
          r = run.next(v.kind === "decision" ? v.default : undefined);
        }
      }
    }
    expect(total).toBeGreaterThan(0);
  }, 120000);
});
