// 죽음의 전조(2026-11-14, intent/death-foreshadow.md): 오래 앓는 사인은 1~2년 전에 진단이 먼저 오고, 갑작스러운 사인은 예고 없이 온다
import { describe, expect, it } from "vitest";
import { CHRONIC_CAUSES } from "./cause";
import { P } from "./params";
import { simulateLife } from "./simulate";

const N = 2000;
const lives = Array.from({ length: N }, (_, i) => simulateLife(i + 1));
const dxRow = (l: (typeof lives)[number]) => l.rows.find((r) => r.story.some((s) => s.id === "terminal_dx"));

describe("죽음의 전조", () => {
  it("성인이 오래 앓는 사인으로 죽으면 1~2년 전에 진단 줄이 있고, 갑작스러운 사인에는 없다", () => {
    let chronic = 0;
    for (const l of lives) {
      const dx = dxRow(l);
      if (CHRONIC_CAUSES.has(l.cause) && l.deathAge >= P.dxMinAge + 2) {
        chronic++;
        expect(dx, `${l.seed} ${l.cause} ${l.deathAge}`).toBeDefined();
        expect([1, 2]).toContain(l.deathAge - dx!.age);
        expect(l.deathLines[0]).not.toMatch(/검사 결과를 받아/);
      }
      if (!CHRONIC_CAUSES.has(l.cause)) expect(dx, `${l.seed} ${l.cause}`).toBeUndefined();
    }
    expect(chronic / N).toBeGreaterThan(0.25); // 암, 치매 등 오래 앓는 사인은 사망의 큰 몫이다
  });
  it("진단 뒤에는 갈림길 카드가 없다", () => {
    for (const l of lives) {
      const dx = dxRow(l);
      if (!dx) continue;
      for (const r of l.rows.filter((r) => r.age > dx.age)) expect(r.story.some((s) => s.id === "terminal_care" || s.id === "terminal_dx")).toBe(true);
    }
  });
  it("오래 앓는 사인의 몫이 데이터 분포에서 크게 벗어나지 않는다(사망 나이대별)", () => {
    const old = lives.filter((l) => l.deathAge >= 60);
    const share = old.filter((l) => CHRONIC_CAUSES.has(l.cause)).length / old.length;
    expect(share).toBeGreaterThan(0.3);
    expect(share).toBeLessThan(0.6);
  });
});
