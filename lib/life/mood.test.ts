import { describe, expect, it } from "vitest";
import { narrate } from "./narrate";
import { simulateLife } from "./simulate";
import { STORIES } from "./content";

// 부모 말이 든 변주는 부모님이 안 계신 해에, 조연 이름({상사} 등)이 든 변주는 그 사람을 만나기 전에 걸러지므로(2026-11-13 조연 이름 게이트), 그 변주를 뺀 개수가 "다 쓰기 전"의 기준이다
// 손주 말이 든 변주는 아이 기록이 손주 단계에 와야 쓰인다(가족 깊이 M, 2026-12-08) — 부모 호칭 변주처럼 걸러질 수 있는 변주로 센다
const PAR = /(?<![할시])(어머니|어머님|아버지|아버님)|엄마|아빠|부모님|양가|손주|손녀|손자|\{(친구|상사|동기|거래처|선배|전우|반려)\}/;
const NV = new Map(STORIES.map((d) => [d.id, d.variants.some((v) => PAR.test(v)) ? d.variants.filter((v) => !PAR.test(v)).length : d.variants.length]));

// 색 규칙 비율(2026-11-05 사용자: "빨강, 초록 도배하지 마"): 이정표와 큰 사건만 칠해 초록 굵게 6% 이하, 빨강 굵게 8% 이하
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
  it(`초록 굵게 6% 이하 (지금 ${(m.big * 100).toFixed(1)}%)`, () => { expect(m.big).toBeGreaterThan(0); expect(m.big).toBeLessThanOrEqual(0.06); });
  it(`빨강 굵게 8% 이하 (지금 ${(m.bad * 100).toFixed(1)}%)`, () => { expect(m.bad).toBeGreaterThan(0); expect(m.bad).toBeLessThanOrEqual(0.08); });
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
