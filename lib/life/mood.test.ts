import { describe, expect, it } from "vitest";
import { narrate } from "./narrate";
import { simulateLife } from "./simulate";
import { STORIES } from "./content";

const NV = new Map(STORIES.map((d) => [d.id, d.variants.length]));

// 색 규칙(S1) 비율: 300명 인생 기록에서 초록 굵게 10~15%, 빨강 굵게 30~40%
function measure() {
  const n = { big: 0, bad: 0, plain: 0 };
  for (let seed = 1; seed <= 300; seed++) {
    const life = simulateLife(seed);
    let hadJob = false;
    life.rows.forEach((r, i) => {
      for (const l of narrate(i > 0 ? life.rows[i - 1] : null, r, hadJob)) n[l.mood ?? "plain"]++;
      if (r.status === "job") hadJob = true;
    });
  }
  const t = n.big + n.bad + n.plain;
  return { big: n.big / t, bad: n.bad / t };
}

describe("인생 기록 글자 색 비율", () => {
  const m = measure();
  it(`초록 굵게 10~15% (지금 ${(m.big * 100).toFixed(1)}%)`, () => { expect(m.big).toBeGreaterThanOrEqual(0.1); expect(m.big).toBeLessThanOrEqual(0.15); });
  it(`빨강 굵게 30~40% (지금 ${(m.bad * 100).toFixed(1)}%)`, () => { expect(m.bad).toBeGreaterThanOrEqual(0.3); expect(m.bad).toBeLessThanOrEqual(0.4); });
});

describe("한 판 안 같은 문장 0", () => {
  it("한 인생에서 같은 이야기의 같은 변주는 변주를 다 쓰기 전엔 다시 나오지 않는다", () => {
    let dup = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const seen = new Map<string, Set<number>>();
      for (const r of simulateLife(seed).rows) for (const st of r.story) {
        if (st.id === undefined || st.variant === undefined) continue;
        const s = seen.get(st.id) ?? new Set<number>();
        if (s.has(st.variant) && s.size < (NV.get(st.id) ?? 0)) dup++;
        s.add(st.variant); seen.set(st.id, s);
      }
    }
    expect(dup).toBe(0);
  });
});
