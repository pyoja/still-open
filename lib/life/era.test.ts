import { describe, expect, it } from "vitest";
import { ERA_AGE } from "./content/era";
import { simulateLife } from "./simulate";

const N = process.env.DEEP_TEST ? 10_000 : 600;

describe("시대의 큰 사건 (intent/era-events.md)", () => {
  const lives = Array.from({ length: N }, (_, i) => simulateLife(i + 1));
  const count = new Map<string, number>();
  const reach = new Map<string, number>();
  const bump = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);
  const seen = { heat: 0, typhoon: 0 };
  const grownUp = lives.filter((l) => l.rows.some((r) => r.age >= 60));
  for (const l of lives) {
    const lines = l.rows.flatMap((r) => r.story.map((s) => ({ age: r.age, id: s.id ?? "", text: s.text })));
    for (const [ev, age] of Object.entries(ERA_AGE)) {
      if (!l.rows.some((r) => r.age === age)) continue;
      bump(reach, ev);
      const hit = lines.find((s) => s.id.startsWith(`era_${ev}_`));
      if (!hit) continue;
      bump(count, ev);
      if (hit.id.endsWith("_hit")) bump(count, `${ev}_hit`);
      expect(hit.age).toBe(age);
      expect(hit.text).not.toMatch(/undefined|NaN/);
    }
  }
  for (const l of grownUp) {
    const text = l.rows.flatMap((r) => r.story.map((s) => s.text)).join(" ");
    if (text.includes("폭염")) seen.heat++;
    if (text.includes("태풍")) seen.typhoon++;
  }
  const ratio = (a: string, b: string) => (count.get(a) ?? 0) / (reach.get(b) ?? 1);

  it("그 나이를 지난 인생 대부분이 사건 이야기를 듣는다", () => {
    for (const ev of Object.keys(ERA_AGE)) expect(ratio(ev, ev)).toBeGreaterThan(0.95);
    expect(seen.heat / grownUp.length).toBeGreaterThan(0.95);
    expect(seen.typhoon / grownUp.length).toBeGreaterThan(0.95);
    if (process.env.REPORT) console.log({ lives: N, reach: Object.fromEntries(reach), count: Object.fromEntries(count), over60: grownUp.length, heat: seen.heat, typhoon: seen.typhoon });
  });

  it("실직과 폐업 쪽 이야기는 실업률이 가장 크게 뛴 외환위기에 가장 많다", () => {
    expect(ratio("imf_hit", "imf")).toBeGreaterThan(ratio("gfc_hit", "gfc") + 0.1);
    expect(ratio("imf_hit", "imf")).toBeGreaterThan(ratio("covid_hit", "covid") + 0.1);
  });
});
