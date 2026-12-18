import { describe, expect, it } from "vitest";
import { simulateLife } from "./simulate";

describe("군 저축과 순자산 정합", () => {
  const lives = Array.from({ length: 300 }, (_, i) => simulateLife(i + 1));
  it("순자산은 통장+집값-대출 이상이다(전세 보증금만큼 더 크다). 19세 전은 0", () => {
    let n = 0;
    for (const l of lives) for (const r of l.rows) {
      if (r.age < 19) { expect(r.assets).toBe(0); continue; }
      n++;
      expect(r.assets, `seed ${l.seed} ${r.age}세`).toBeGreaterThanOrEqual(r.bank + r.houseValue - r.loan);
    }
    expect(n).toBeGreaterThan(10000);
  });
  it("전세가 아닌 해(집을 가졌거나 월세)는 순자산이 통장+집값-대출과 정확히 같다", () => {
    let exact = 0;
    for (const l of lives) for (const r of l.rows) {
      if (r.age < 19) continue;
      if (r.assets === r.bank + r.houseValue - r.loan) exact++;
    }
    expect(exact).toBeGreaterThan(9000);
  });
  it("전역한 해의 통장은 0 이상이고 만기 줄이 있다", () => {
    let seen = 0;
    for (const l of lives) {
      const i = l.rows.findIndex((r, k) => k > 0 && l.rows[k - 1].status === "military" && r.status !== "military");
      if (i < 0) continue;
      seen++;
      const m = l.rows[i].story.find((s) => s.id === "mil_savings");
      expect(m?.cash ?? 0, `seed ${l.seed}`).toBeGreaterThan(0);
      expect(l.rows[i - 1].bank, `seed ${l.seed} 전역 해 앞 통장`).toBeGreaterThan(0); // 복무를 마칠 때 통장은 소액 플러스
      expect(l.rows[i - 1].bank + m!.cash!).toBeGreaterThan(l.rows[i - 1].bank);
      // 집 구매 등 큰 지출이 없는 전역 해는 통장이 0 이상
      if (!l.rows[i].story.some((s) => (s.cash ?? 0) < -500)) expect(l.rows[i].bank, `seed ${l.seed}`).toBeGreaterThanOrEqual(0);
    }
    expect(seen).toBeGreaterThan(50);
  });
  // 2026-11-14 죽음의 전조로 사망 나이 줄기가 바뀌어 지문을 갱신(이전 b4f679cb). 분포는 calibration.test.ts가 지킨다
  // 2026-11-17 4차 플레이(정년과 연금, 연애 카드, 체력이 사망 위험에 주는 효과)로 다시 갱신(이전 e3ebfac7)
  // 2026-12-08 가족 깊이 M(아이 인생 기록과 이정표 줄, 꿈 카드와 아이 결혼 카드 강제, 형제 카드와 줄)로 다시 갱신(이전 adc33975)
  // 2026-12-11 사인 대조(진단 앞당김 보정)로 다시 갱신(이전 3aff0c7f)
  // 2026-12-17 이야기 흐름 고치기(전역 해 결정 창 없음, 결혼 한 해 미룸, 복학 해, 출산 겹침 비킴)로 다시 갱신(이전 8afbe7de)
  // 2026-12-18 입대 전날 이야기를 입대 바로 전 해로 옮겨(전역 해에 나오던 것 수정) 이야기 뽑기가 달라져 갱신(이전 76aa87a)
  it("사망 나이 지문이 기준과 같다(씨앗 1~1000, 기준 d55d6b2e)", () => {
    let h = 2166136261;
    for (let s = 1; s <= 1000; s++) { const l = simulateLife(s); const t = `${l.deathAge}|${l.sex}|${l.region}`; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0; }
    expect(h.toString(16)).toBe("d55d6b2e");
  });
  it("군 복무 중 소득은 0이고 봉급은 가계부에만 있다", () => {
    for (const l of lives) for (const r of l.rows) if (r.status === "military") { expect(r.income).toBe(0); expect(r.money!.earn).toBeGreaterThan(0); }
  });
});
