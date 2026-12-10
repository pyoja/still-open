// 빠진 고민 카드: 아무 선택이나 고르는 인생에서 카드가 실제로 나오고, 한 인생에 두 번 나오지 않는다.
import { describe, expect, it } from "vitest";
import { CHOICE_BY_ID } from "./content";
import { HARD_CHOICES } from "./content/hard_choices";
import { lifeRun } from "./simulate";

const N = process.env.DEEP_TEST ? 10000 : 1500;

function run(seed: number, random: boolean) {
  let r32 = (seed * 2654435761) >>> 0;
  const rnd = () => { r32 = (Math.imul(r32, 1664525) + 1013904223) >>> 0; return r32 / 2 ** 32; };
  const g = lifeRun(seed, { interactive: true });
  const seen: string[] = [];
  let r = g.next(undefined);
  while (!r.done) {
    const v = r.value;
    if (v.kind === "event" && CHOICE_BY_ID.has(v.event.id)) {
      if (v.event.id.startsWith("hc_")) seen.push(v.event.id);
      r = g.next(random ? Math.floor(rnd() * v.event.options.length) : v.event.def);
    } else r = g.next(v.kind === "decision" ? v.default : undefined);
  }
  return seen;
}

describe("빠진 고민 카드", () => {
  it("아무 선택 인생에서 모든 카드가 나오고 한 인생에 겹치지 않는다", () => {
    for (const random of [true, false]) {
      const count = new Map<string, number>();
      let dup = 0;
      for (let s = 1; s <= N; s++) {
        const seen = run(s, random);
        if (new Set(seen).size !== seen.length) dup++;
        for (const id of new Set(seen)) count.set(id, (count.get(id) ?? 0) + 1);
      }
      console.log(random ? "아무 선택" : "기본 선택", N, HARD_CHOICES.map((c) => `${c.id} ${(((count.get(c.id) ?? 0) / N) * 100).toFixed(2)}%`).join(", "));
      expect(dup).toBe(0);
      if (random) for (const c of HARD_CHOICES) expect(count.get(c.id) ?? 0, c.id).toBeGreaterThan(0);
    }
  }, 1_800_000);
});
