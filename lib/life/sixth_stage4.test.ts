import { describe, expect, it } from "vitest";
import { num } from "@/lib/engine/data";
import { simulateLife } from "./simulate";

describe("6차 4단계 엔진", () => {
  const lives = Array.from({ length: 300 }, (_, i) => simulateLife(i + 1));
  it("일하는 해 월급은 2027년 최저임금 환산(월 약 223.6만) 밑으로 내려가지 않는다(임시직 포함, C1·C2)", () => {
    const floor = Math.floor((num("events.wage.minimum_2027") * 209) / 10000);
    let jobs = 0;
    for (const l of lives) for (const r of l.rows) if (r.status === "job") { jobs++; expect(r.income, `seed ${l.seed} age ${r.age}`).toBeGreaterThanOrEqual(floor); }
    expect(jobs).toBeGreaterThan(1000);
  });
  it("집을 산 줄에는 지역과 유형이 붙는다(C5)", () => {
    let n = 0;
    for (const l of lives) for (const row of l.rows) for (const x of row.story ?? []) if (x.id === "house_buy") { n++; expect(x.text).toMatch(/(아파트|연립·다세대|오피스텔의 작은 집)(를| 집을)? /); }
    expect(n).toBeGreaterThan(0);
  });
});
