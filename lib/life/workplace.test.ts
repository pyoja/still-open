// 회사 이름, 상사, 첫날 장면, 취업 뒤 이야기 줄, 돈 굴리기(2026-11-15 intent/career-money-realism.md D, E, B2)
import { describe, expect, it } from "vitest";
import { bossOf, FIRST_DAY_LINES, QUIRKS, tierOf, workplaceName } from "./workplace";
import { DONGI_HEAD, DONGI_NEWS, MIN_WAGE_LINES, RAISE_HEAD, RETIRE_PREP, SEVERANCE_HEAD } from "./content/career_lines";
import { assetStats, investGain, MIXES } from "./invest";
import { ARC_EVENTS } from "./events";

describe("일터 이름과 이야기 줄", () => {
  it("이야기 줄에는 숫자가 없고 줄마다 변형이 3개 이상이다", () => {
    const sets = [...Object.values(FIRST_DAY_LINES), QUIRKS, DONGI_HEAD, DONGI_NEWS, RAISE_HEAD, MIN_WAGE_LINES, RETIRE_PREP, SEVERANCE_HEAD];
    for (const set of sets) {
      expect(set.length).toBeGreaterThanOrEqual(3);
      for (const t of set) expect(t).not.toMatch(/[0-9]/);
    }
  });
  it("같은 씨앗이면 같은 이름이고, 규모에 따라 모양이 다르다", () => {
    expect(workplaceName(7, "제조업", "5~49인")).toBe(workplaceName(7, "제조업", "5~49인"));
    expect(workplaceName(7, "제조업", "5~49인").startsWith("(주)")).toBe(true);
    expect(workplaceName(7, "숙박 및 음식점업", "5인 미만")).not.toMatch(/^\(주\)/);
  });
  it("어떤 업종과 규모에서도 대학교가 일터 이름으로 나오지 않고, 공기업은 실제 이름 그대로다(2026-11-19 10차)", () => {
    const INDS = ["제조업", "정보통신업", "금융 및 보험업", "도매 및 소매업", "건설업", "운수 및 창고업", "숙박 및 음식점업", "전문 과학 및 기술 서비스업", "사업시설 관리", "공공 행정 국방 및 사회보장 행정", "교육 서비스업", "보건업 및 사회복지 서비스업", "예술 스포츠 및 여가관련 서비스업", "농업 임업 및 어업", "협회 및 단체 수리 및 기타 개인 서비스업"];
    const REAL_PUBLIC = ["한국전력공사", "한국수자원공사", "한국도로공사", "한국토지주택공사", "국민연금공단", "국민건강보험공단", "근로복지공단", "한국가스공사", "인천국제공항공사", "한국철도공사", "한국농어촌공사", "한국전기안전공사"];
    for (const ind of INDS) for (const size of ["300인 이상", "50~299인", "5~49인", "5인 미만"]) for (let s = 0; s < 300; s++) {
      expect(workplaceName(s, ind, size)).not.toMatch(/대학교|대하교|대학$/);
    }
    for (let s = 0; s < 300; s++) expect(REAL_PUBLIC).toContain(workplaceName(s, "공공 행정 국방 및 사회보장 행정", "300인 이상"));
    expect(tierOf("교육 서비스업", "300인 이상")).toBe("대기업");
  });
  it("일터 구분과 상사가 정해진다", () => {
    expect(tierOf("제조업", "300인 이상")).toBe("대기업");
    expect(tierOf("공공 행정 국방 및 사회보장 행정", "300인 이상")).toBe("공기업");
    expect(tierOf("숙박 및 음식점업", "5인 미만")).toBe("동네 일터");
    const b = bossOf(3, "x", "5인 미만", "숙박 및 음식점업");
    expect(b.title).toBe("사장");
    expect(b.name.length).toBeGreaterThanOrEqual(2);
  });
});

describe("첫 월급 카드의 돈 굴리기", () => {
  it("카드 선택지 수와 비중 표가 같고, 기본(예금)은 비중이 없다", () => {
    const ev = ARC_EVENTS.first_pay;
    expect(ev.options.length).toBe(MIXES.length);
    expect(Object.keys(MIXES[ev.def])).toHaveLength(0);
    for (const m of MIXES) expect(Object.values(m).reduce((s, v) => s + v, 0)).toBeLessThanOrEqual(1);
  });
  it("예금만이면 더 번 돈이 0이고, 통장이 마이너스면 굴리지 않는다", () => {
    const ret = { index: 0.2, stock: 0.2, global: 0.2, crypto: 0.2 };
    expect(investGain(1000, {}, ret, 0.03)).toBe(0);
    expect(investGain(-1000, { index: 0.5 }, ret, 0.03)).toBe(0);
    expect(investGain(1000, { index: 0.5 }, ret, 0.03)).toBe(85);
  });
  it("자산 통계가 지난 해들에서 나온다(떨어진 해가 있다)", () => {
    for (const a of ["index", "stock", "global", "crypto"] as const) {
      const t = assetStats(a);
      expect(t.n).toBeGreaterThan(10);
      expect(t.down).toBeGreaterThan(0);
      expect(t.worst).toBeLessThan(0);
    }
  });
});
