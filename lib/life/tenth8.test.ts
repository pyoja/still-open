// 10차 8순위(2026-11-19, intent/tenth-play-8-balance.md): 투자에 정답이 없다, 가장 흔한 결말 15% 이하, 어린 시절 아이 시점 선택 3개 이상
import { describe, expect, it } from "vitest";
import { lifeRun, simulateLife, type Answer, type Life } from "./simulate";

function play(seed: number, firstPay: number): Life {
  const run = lifeRun(seed, { interactive: true });
  let ans: Answer = undefined;
  for (;;) {
    const r = run.next(ans);
    ans = undefined;
    if (r.done) return r.value as Life;
    const s = r.value;
    if (s.kind === "event" && s.event.id === "first_pay") ans = firstPay;
  }
}

const N = process.env.DEEP_TEST ? 300 : 120;
const median = (v: number[]) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
const pct = (v: number[], p: number) => [...v].sort((a, b) => a - b)[Math.floor(v.length * p)];

describe("투자 선택에 정답이 없다", () => {
  it("해외 주식과 예금의 60세 순자산 중앙값 격차가 2배 안쪽이고, 두 분포의 25~75% 구간이 겹친다", () => {
    const worth = (pick: number) => Array.from({ length: N }, (_, i) => play(i + 1, pick)).filter((l) => l.deathAge >= 60 && l.rows[60]).map((l) => l.rows[60].assets);
    const dep = worth(0), glob = worth(3);
    const ratio = median(glob) / median(dep);
    expect(ratio).toBeLessThan(1.8); // 변경 전 1.6~2배, 변경 뒤 1.5배 안팎(200명 실측 1.46)
    expect(ratio).toBeGreaterThan(0.7); // 세금과 변동이 지나쳐 해외 주식이 크게 불리해지지 않는다
    expect(pct(glob, 0.25)).toBeLessThanOrEqual(pct(dep, 0.75));
  }, 300000);
});

describe("어린 시절 아이 시점 선택(3A)", () => {
  it("0~14세에 아이가 직접 고르는 카드가 3개 이상이고, 선택지마다 메아리가 있다", async () => {
    const { CHOICE_BY_ID } = await import("./content");
    const { EARLY_ECHO } = await import("./content/early_pool");
    const ids = ["early_scolded", "early_field_day", "early_snack_friend"];
    for (const id of ids) {
      const c = CHOICE_BY_ID.get(id);
      expect(c, id).toBeTruthy();
      expect(c!.ages[1]).toBeLessThanOrEqual(14);
      expect(Object.keys(EARLY_ECHO[id]).length).toBe(c!.options.length);
    }
  });
});

describe("새 아이 시점 카드가 실제로 나온다", () => {
  it("300판 실측: 과자 28%, 운동회 49%, 혼난 저녁 100%. 각각 15% 이상의 인생에 나온다", () => {
    const ids = ["early_scolded", "early_field_day", "early_snack_friend"];
    const cnt = new Map<string, number>();
    for (let sd = 1; sd <= 200; sd++) {
      const seen = new Set(simulateLife(sd).rows.flatMap((r) => r.story.map((x) => x.id)));
      for (const id of ids) if (seen.has(id)) cnt.set(id, (cnt.get(id) ?? 0) + 1);
    }
    for (const id of ids) expect((cnt.get(id) ?? 0) / 200, id).toBeGreaterThanOrEqual(0.15);
  }, 300000);
});
