// 집 갈림길(2026-11-04, intent/play-ready-expansion.md 5): 매매 · 전세 · 월세
import { describe, expect, it } from "vitest";
import { settleYear } from "./ledger";
import { lifeRun, simulateLife, type Life } from "./simulate";

function playHome(seed: number, home: number | "def"): Life {
  const run = lifeRun(seed, { interactive: true });
  let r = run.next(undefined);
  while (!r.done) {
    const v = r.value;
    if (v.kind === "event") r = run.next(v.event.id === "home" ? (home === "def" ? v.event.def : home) : undefined);
    else r = run.next(v.kind === "decision" ? v.default : undefined);
  }
  return r.value as Life;
}
const lineAt = (l: Life, id: string) => l.rows.find((r) => r.story.some((s) => s.id === id));

describe("집 갈림길: 매매 · 전세 · 월세", () => {
  it("전세에 살면 그해 월세가 나가지 않는다", () => {
    const base = { age: 35, status: "job" as const, marital: "single" as const, income: 300, spouseMonthly: 300, owner: false, kids: 0, region: 1, bank: 1000, loan: 0, loanAnnual: 0 };
    expect(settleYear({ ...base, jeonse: true }).spend).toBeLessThan(settleYear(base).spend);
  });

  it("전세를 고르면 보증금 줄이 통장에 찍히고, 월세를 고르면 찍히지 않는다", () => {
    const seed = Array.from({ length: 120 }, (_, i) => i + 1).find((s) => lineAt(playHome(s, 1), "jeonse_in"));
    expect(seed).toBeDefined();
    const j = playHome(seed!, 1);
    const m = playHome(seed!, 2);
    const row = lineAt(j, "jeonse_in")!;
    const line = row.story.find((s) => s.id === "jeonse_in")!;
    expect(line.cash).toBeLessThanOrEqual(0);
    expect(row.owner).toBe(false);
    expect(lineAt(m, "jeonse_in")).toBeUndefined();
    // 같은 해 이후 통장 흐름이 달라진다
    const at = row.age + 1;
    expect(j.rows.find((r) => r.age === at)?.bank).not.toBe(m.rows.find((r) => r.age === at)?.bank);
  });

  // 2026-11-14: 결혼 1~3년 차 "살까 말까" 카드는 살 마음이 없던 해면 기본이 지금 사는 대로라, 기본은 매매만이 아니다
  it("기본 선택으로 고르면 자동 인생과 집 가진 해가 같다", () => {
    for (const seed of [3, 17, 42]) {
      const a = playHome(seed, "def").rows.filter((r) => r.owner).length;
      const b = simulateLife(seed).rows.filter((r) => r.owner).length;
      expect(a).toBe(b);
    }
  });
});
