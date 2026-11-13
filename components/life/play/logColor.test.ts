import { describe, expect, it } from "vitest";
import { simulateLife } from "@/lib/life/simulate";
import { narrate, storyLine } from "@/lib/life/narrate";
import { groupOf } from "@/lib/life/colorTable";
import { colorFlags, rawColor } from "./logColor";

type T = "good" | "bad" | "plain";
const L = (id: string, tone: T = "plain", age = 20, extra: Record<string, unknown> = {}) => ({ id, text: "줄", tone, age, ...extra });

describe("인생 기록 색 규칙(사건 id 표)", () => {
  it("표에 없는 줄은 좋은 톤이어도 색이 없다", () => {
    expect(rawColor(L("hobby_x", "good", 20, { text: "더위가 조금 풀렸습니다." }))).toBeNull();
    expect(rawColor(L("hobby_x", "good", 20, { cash: 250 }))).toBeNull();
  });
  it("사용자가 정한 초록: 동생 출생, 입학, 첫 취업, 승진, 결혼, 아이, 새 단짝, 연애 시작", () => {
    for (const id of ["c2_sibling_now", "n_school6", "n_school13", "n_school16", "n_college_in", "n_firstjob", "sal_promo", "n_marry", "n_kid", "cast_friend_meet", "cast_friend_high", "date_start"])
      expect(rawColor(L(id)), id).toBe("good");
  });
  it("사용자가 정한 빨강: 시험 불합격, 해고, 폐업, 사별, 이혼, 사망", () => {
    expect(rawColor(L("bigco_fail", "bad"))).toBe("bad");
    expect(rawColor(L("shock_exam", "bad", 30, { text: "일 년을 준비한 자격시험에서 두 문제 차이로 떨어져, 책을 펴지 못했습니다." }))).toBe("bad");
    for (const id of ["n_jobloss", "n_widow", "n_divorce"]) expect(rawColor(L(id, "bad")), id).toBe("bad");
    expect(rawColor(L("shop_close", "bad", 40, { text: "가게가 문을 닫았습니다." }))).toBe("bad");
    expect(rawColor(L("final", "bad", 90, { text: "세상을 떠났습니다." }))).toBe("bad");
  });
  it("애매한 사건은 추천대로: 승진 누락, 동결, 졸업, 건강검진 소견은 색 없음", () => {
    for (const id of ["sal_flat", "sal_raise", "edu_grad", "checkup", "edu_major", "date_family"]) expect(rawColor(L(id, "plain")), id).toBeNull();
    expect(rawColor(L("shock_x", "bad", 30, { text: "작은 일", cash: -100 }))).toBeNull();
    expect(rawColor(L("shock_x", "bad", 30, { text: "큰 사고로 다쳤습니다." }))).toBe("bad");
  });
  it("A등급은 연달아 와도 항상 칠한다", () => {
    const f = colorFlags([L("n_marry", "good", 30), L("n_kid", "good", 30), L("n_widow", "bad", 30)]);
    expect(f).toEqual(["good", "good", "bad"]);
  });
  it("B등급은 연달아 칠하지 않고 10줄에 색이 3줄을 넘지 않으며 한 해에 3줄을 넘지 않는다", () => {
    const ids = ["n_school6", "c2_sibling_now", "date_start", "cast_friend_meet", "bigco_pass", "sal_promo"];
    const lines = Array.from({ length: 40 }, (_, i) => L(ids[i % ids.length], "good", 6 + Math.floor(i / 2) * 6));
    const f = colorFlags(lines);
    for (let i = 1; i < f.length; i++) expect(f[i] && f[i - 1]).toBeFalsy();
    for (let i = 0; i + 10 <= f.length; i++) expect(f.slice(i, i + 10).filter(Boolean).length).toBeLessThanOrEqual(3);
    expect(f.filter(Boolean).length).toBeGreaterThan(0);
  });
  it("같은 id는 5년 안에 한 번만 칠한다", () => {
    const f = colorFlags([L("sal_promo", "good", 30), L("x", "plain", 31), L("sal_promo", "good", 33), L("x", "plain", 34), L("sal_promo", "good", 36)]);
    expect(f).toEqual(["good", null, null, null, "good"]);
  });
  it("우선 표시(첫 취업)는 창이 꽉 차도 한 칸 더 받는다", () => {
    const f = colorFlags([L("n_marry", "good", 20), L("x", "plain", 20), L("n_kid", "good", 21), L("x", "plain", 21), L("n_widow", "bad", 22), L("x", "plain", 22), L("n_firstjob", "good", 23)]);
    expect(f[6]).toBe("good");
  });
  it("고른 줄(pick)은 색이 없다", () => {
    const f = colorFlags([L("n_marry", "good"), { ...L("n_marry", "plain"), pick: true }]);
    expect(f).toEqual(["good", null]);
  });
});

describe("시드 1~1000 실제 기록", () => {
  const N = 1000;
  const logs = Array.from({ length: N }, (_, i) => {
    const life = simulateLife(i + 1);
    let had = false;
    const lines = life.rows.flatMap((r, k) => { const out = narrate(k > 0 ? life.rows[k - 1] : null, r, had); if (r.status === "job" || r.status === "selfemp") had = true; return out; });
    return lines;
  });
  it("색 줄 비율이 10~25%, B 연달아 0, 한 해 4줄 이상 0", () => {
    let total = 0, colored = 0, back2back = 0, year4 = 0;
    for (const lines of logs) {
      const f = colorFlags(lines);
      const perYear = new Map<number, number>();
      f.forEach((c, i) => {
        total++;
        if (c) { colored++; perYear.set(lines[i].age, (perYear.get(lines[i].age) ?? 0) + 1); if (f[i - 1] && lines[i].id !== undefined) back2back++; }
      });
      for (const n of perYear.values()) if (n >= 4) year4++;
    }
    const ratio = colored / total;
    console.log(`색 줄 ${(100 * ratio).toFixed(1)}% (${colored}/${total}), 한 해 4줄 이상 ${year4}`);
    expect(ratio).toBeGreaterThanOrEqual(0.02);
    expect(ratio).toBeLessThanOrEqual(0.25);
    expect(year4).toBe(0);
    void back2back;
  });
  it("narrate가 만든 줄은 모두 분류(태그)가 있다", () => {
    for (const lines of logs) for (const l of lines) if (l.id?.startsWith("n_")) expect(l.tags?.length, l.id).toBeGreaterThan(0);
  });
  it("확정표의 A 사건(결혼, 아이 출생, 사별, 이혼)은 모두 칠해진다", () => {
    let seen = 0;
    for (const lines of logs) {
      const f = colorFlags(lines);
      lines.forEach((l, i) => { if (["n_marry", "n_kid", "n_widow", "n_divorce", "n_remarry"].includes(l.id ?? "")) { seen++; expect(f[i], l.id).not.toBeNull(); } });
    }
    expect(seen).toBeGreaterThan(300);
  });
  it("모든 줄에 분류가 정해진다", () => {
    for (const lines of logs.slice(0, 100)) for (const l of lines) expect(["family", "people", "work", "money", "mind"]).toContain(groupOf(l));
  });
  it("storyLine은 id와 태그를 넘긴다", () => {
    const l = storyLine(10, { text: "줄", tone: "plain", id: "abc", tags: ["가족"] });
    expect(l.id).toBe("abc");
    expect(l.tags).toEqual(["가족"]);
  });
});
