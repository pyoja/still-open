import { describe, expect, it } from "vitest";
import type { YearRow } from "@/lib/life/simulate";
import { AUTO_PICK_MS, autoAllowed, digitAction, SPEEDS, fxChips, fxChipText, isInstantReveal, linesAtProgress, mapCells, rankOf, SCHOOL_START, schoolName, standingLong, standingShort, visibleCount, MILESTONE_AGES, isMilestone, milestoneRecap } from "./pure";

describe("직위", () => {
  it("일한 햇수로 직위가 정해진다", () => {
    expect([0, 2, 3, 6, 7, 11, 12, 17, 18, 30].map(rankOf)).toEqual(["사원", "사원", "대리", "대리", "과장", "과장", "차장", "차장", "부장", "부장"]);
  });
});

describe("처지 한 줄", () => {
  it("직장인은 직위 · 업종 · 연차", () => {
    expect(standingLong({ status: "job", age: 25, workYears: 1, industry: "제조업" })).toBe("사원 · 제조업 · 1년 차");
    expect(standingLong({ status: "job", age: 32, workYears: 8, industry: "제조업" })).toBe("과장 · 제조업 · 8년 차");
    expect(standingLong({ status: "job", age: 25, workYears: 1 })).toBe("사원 · 1년 차");
  });
  it("자영업·학생·아기는 처지 이름만", () => {
    expect(standingLong({ status: "selfemp", age: 40, workYears: 0 })).toBe("자영업 사장님");
    expect(standingLong({ status: "school", age: 14, workYears: 0 })).toBe("중학생");
    expect(standingLong({ status: "baby", age: 1, workYears: 0 })).toBe("아기");
  });
  it("사람 카드용은 짧게", () => {
    expect(standingShort({ status: "job", age: 25, workYears: 1, industry: "제조업" })).toBe("사원 · 제조업");
    expect(standingShort({ status: "military", age: 21, workYears: 0 })).toBe("군 복무");
  });
});

describe("효과 칩", () => {
  it("0은 빼고 체력·행복·역량·관계 순서", () => {
    const c = fxChips({ bond: 2, health: -5, mind: 0 });
    expect(c.map(fxChipText)).toEqual(["체력 −5", "관계 +2"]);
    expect(fxChips(undefined)).toEqual([]);
  });
});

describe("이야기 줄 순차 표시", () => {
  it("줄은 이번 해 게이지가 찬 만큼만 나온다", () => {
    expect(linesAtProgress(0, 4)).toBe(0);
    expect(linesAtProgress(0.1, 4)).toBe(0);
    expect(linesAtProgress(0.2, 4)).toBe(1);
    expect(linesAtProgress(0.5, 4)).toBe(2);
    expect(linesAtProgress(0.99, 4)).toBe(4);
    expect(linesAtProgress(0.5, 0)).toBe(0);
  });
  it("달리기·움직임 줄이기는 한꺼번에", () => {
    expect(isInstantReveal(true, false)).toBe(true);
    expect(isInstantReveal(false, true)).toBe(true);
    expect(isInstantReveal(false, false)).toBe(false);
  });
  it("보여 줄 줄 수는 0~전체 사이", () => {
    expect(visibleCount(2, 5, false)).toBe(2);
    expect(visibleCount(9, 5, false)).toBe(5);
    expect(visibleCount(0, 5, true)).toBe(5);
  });
});

describe("자동 결정", () => {
  it("큰 갈림길·합격 통지서는 어떤 경우에도 자동으로 정하지 않는다", () => {
    expect(autoAllowed(true, true)).toBe(false);
    expect(autoAllowed(true, false)).toBe(true);
    expect(autoAllowed(false, false)).toBe(false);
  });
  it("일반 사건은 12초", () => {
    expect(AUTO_PICK_MS).toBe(5000);
  });
});

const row = (age: number, o: Partial<YearRow> = {}): YearRow => ({ age, status: "school", marital: "single", children: 0, owner: false, income: 0, assets: 0, bank: 0, houseValue: 0, loan: 0, events: [], state: { health: 50, mind: 50, skill: 50, bond: 50 }, story: [], ...o });

describe("인생 지도 칸", () => {
  it("학교 단계 경계는 6·13·16세", () => {
    expect([SCHOOL_START.elementary, SCHOOL_START.middle, SCHOOL_START.high]).toEqual([6, 13, 16]);
    expect([12, 13, 15, 16].map(schoolName)).toEqual(["초등학생", "중학생", "중학생", "고등학생"]);
  });
  it("6·13·16세에 초·중·고 글자가 나오고 칸 색 단계가 나뉜다", () => {
    const rows = Array.from({ length: 13 }, (_, i) => row(6 + i));
    const c = mapCells(rows);
    expect(c[0].char).toBe("초");
    expect(c[7].char).toBe("중");
    expect(c[10].char).toBe("고");
    expect(c[1].char).toBeUndefined();
    expect([c[0].school, c[7].school, c[10].school]).toEqual([0, 1, 2]);
  });
  it("회사가 바뀐 해에 직, 같은 회사면 글자 없음", () => {
    const rows = [row(25, { status: "job", company: "가" }), row(26, { status: "job", company: "가" }), row(27, { status: "job", company: "나" })];
    const c = mapCells(rows);
    expect([c[0].char, c[1].char, c[2].char]).toEqual(["직", undefined, "직"]);
  });
  it("결혼·아이·내 집 사건 점", () => {
    const rows = [row(29, { status: "job" }), row(30, { status: "job", marital: "married" }), row(31, { status: "job", marital: "married", kid: { name: "가", sex: "male", order: 1 } }), row(32, { status: "job", marital: "married", owner: true })];
    const c = mapCells(rows);
    expect(c.map((x) => x.marks)).toEqual([[], ["혼"], ["아"], ["집"]]);
  });
});

describe("숫자키", () => {
  it("배속은 1x 2x 4x 8x 12x 16x 여섯 칸", () => {
    expect([...SPEEDS]).toEqual([1, 2, 4, 8, 12, 16]);
  });
  it("창이 없으면 1~6은 배속, 그 밖의 키는 무시", () => {
    const st = { modal: false, folded: false, optionCount: 0 };
    expect(["1", "2", "3", "4", "5", "6"].map((k) => (digitAction(k, st) as { speed: number }).speed)).toEqual([1, 2, 4, 8, 12, 16]);
    expect(digitAction("7", st)).toBeNull();
    expect(digitAction("a", st)).toBeNull();
  });
  it("창이 떠 있으면 선택지 번호이고, 선택지 수를 넘는 번호는 무시", () => {
    expect(digitAction("2", { modal: true, folded: false, optionCount: 4 })).toEqual({ kind: "pick", index: 1 });
    expect(digitAction("6", { modal: true, folded: false, optionCount: 6 })).toEqual({ kind: "pick", index: 5 });
    expect(digitAction("5", { modal: true, folded: false, optionCount: 4 })).toBeNull();
  });
  it("접힌 창에서는 배속도 선택도 바뀌지 않는다", () => {
    expect(digitAction("3", { modal: true, folded: true, optionCount: 4 })).toBeNull();
  });
});

describe("잠시 멈춤 이정표", () => {
  it("정해진 나이에만, 한 번씩만 멈춘다", () => {
    expect([...MILESTONE_AGES]).toEqual([19, 30, 40, 65, 80]);
    const seen = new Set<number>();
    expect(isMilestone(18, seen)).toBe(false);
    expect(isMilestone(30, seen)).toBe(true);
    seen.add(30);
    expect(isMilestone(30, seen)).toBe(false);
  });
  it("돌아보기 카드는 나이, 하는 일, 가족을 담는다", () => {
    const row = { age: 40, status: "job", company: "한빛전자", rank: "과장", income: 400, marital: "married", children: 2 } as unknown as YearRow;
    const r = milestoneRecap(row);
    expect(r.age).toBe(40);
    expect(r.job).toContain("한빛전자");
    expect(r.family).toBe("결혼, 아이 2명");
    expect(milestoneRecap({ age: 19, status: "school", income: 0, marital: "single", children: 0 } as unknown as YearRow).family).toBe("미혼");
  });
});
