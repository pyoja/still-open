// 10차 플레이 지적(2026-11-19): 수능 안 본 판의 수능 장면, 같은 충격 문장 반복, 조사 오류, 대학교 일터
import { describe, expect, it } from "vitest";
import { simulateLife } from "./simulate";

const DEEP = !!process.env.DEEP_TEST;
const N = DEEP ? 3000 : 400;
const CSAT_IDS = new Set(["s18_suneung", "cu_suneung_day", "cu_suneung_after", "cu_retake_suneung", "y_college_apply", "y_after_suneung"]);

describe("10차 플레이 지적", () => {
  const lives = Array.from({ length: N }, (_, i) => simulateLife(i + 1));
  it("대학에 가지 않은 판에는 수능 장면이 나오지 않는다", () => {
    const bad: string[] = [];
    lives.forEach((l, i) => {
      if (l.rows.some((r) => r.status === "college")) return;
      for (const r of l.rows) for (const x of r.story) if (x.id && CSAT_IDS.has(x.id)) bad.push(`${i + 1}번 ${r.age}세 ${x.id}`);
    });
    expect(bad.slice(0, 10)).toEqual([]);
  });
  it("같은 충격 사건 문장은 한 인생에서 두 번 나오지 않는다", () => {
    const bad: string[] = [];
    lives.forEach((l, i) => {
      const seen = new Set<string>();
      for (const r of l.rows) for (const x of r.story) if (x.id?.startsWith("shock_")) { if (seen.has(x.text)) bad.push(`${i + 1}번 ${r.age}세`); seen.add(x.text); }
    });
    expect(bad.slice(0, 10)).toEqual([]);
  });
  it("조사가 어긋난 글자(을(를), 이(가))가 이야기에 남지 않는다", () => {
    const bad: string[] = [];
    lives.forEach((l, i) => { for (const r of l.rows) for (const x of r.story) if (/을\(를\)|이\(가\)|은\(는\)/.test(x.text)) bad.push(`${i + 1}번 ${r.age}세 ${x.text.slice(0, 30)}`); });
    expect(bad.slice(0, 10)).toEqual([]);
  });
  it("일터로 대학교가 나오지 않는다", () => {
    const bad: string[] = [];
    lives.forEach((l, i) => { for (const r of l.rows) if (r.status === "job" && /대학교|대하교/.test(r.company ?? "")) bad.push(`${i + 1}번 ${r.age}세 ${r.company}`); });
    expect(bad).toEqual([]);
  });
  it("공기업과 공공기관에서는 구조조정과 해고 줄이 나오지 않는다(2026-11-19 사용자 결정. 스스로 공공을 떠나 옮긴 해는 새 일터 기준이라 뺀다)", () => {
    const bad: string[] = [];
    let pub = 0;
    const isPub = (c?: string) => /공사$|공단$/.test(c ?? "");
    lives.forEach((l, i) => {
      l.rows.forEach((r, k) => {
        if (r.status === "job" && isPub(r.company)) pub++;
        const prev = l.rows[k - 1];
        if (!r.story.some((x) => x.id === "job_move") && (isPub(r.company) || isPub(prev?.company)) && r.story.some((x) => x.id === "job_loss" || x.id === "shock_layoff" || x.id === "wk_pm_restruct" || x.id === "job_rumor" || x.id === "pay_cut")) bad.push(`${i + 1}번 ${r.age}세 ${r.company ?? prev?.company}`);
      });
    });
    expect(pub).toBeGreaterThan(0);
    expect(bad.slice(0, 10)).toEqual([]);
  });
});
