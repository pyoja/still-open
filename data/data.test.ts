import { describe, expect, it } from "vitest";
import { loadAll } from "./load";
import { REQUIRED } from "./required";

const all = loadAll();
const thisYear = new Date().getFullYear();

describe("통계 데이터 검사 (docs/M1-DATA.md 3절)", () => {
  it("숫자가 하나 이상 들어 있다", () => {
    expect(all.length).toBeGreaterThan(0);
  });

  it("id가 겹치지 않는다", () => {
    const ids = all.map((a) => a.datum.id);
    const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dup).toEqual([]);
  });

  describe.each(all)("$datum.id ($file)", ({ datum: d }) => {
    it("필수 칸이 모두 있다", () => {
      expect(d.id).toMatch(/^[a-z0-9_]+(\.[a-z0-9_]+)+$/);
      expect((d.value === undefined) !== (d.values === undefined)).toBe(true);
      if (d.value !== undefined) expect(Number.isFinite(d.value)).toBe(true);
      expect(d.unit.trim()).not.toBe("");
      expect(d.source.trim()).not.toBe("");
      expect(d.note.trim()).not.toBe("");
    });

    it("출처 링크는 https다", () => {
      expect(d.url).toMatch(/^https:\/\//);
    });

    it("연도가 올바르다 (null은 등급 C '연도 미확인'만)", () => {
      if (d.year === null) {
        expect(d.grade).toBe("C");
        expect(d.note).toContain("연도 미확인");
      } else {
        expect(d.year).toBeGreaterThanOrEqual(1990);
        expect(d.year).toBeLessThanOrEqual(thisYear);
      }
    });

    it("등급이 A~D이고, D는 대체한 이유를 적었다", () => {
      expect(["A", "B", "C", "D"]).toContain(d.grade);
      if (d.grade === "D") expect(d.note.length).toBeGreaterThanOrEqual(15);
    });

    it("분포(%)는 합이 100%에서 ±1%p 안이다", () => {
      if (d.values && d.unit === "%") {
        const sum = d.values.reduce((s, v) => s + v.value, 0);
        expect(Math.abs(sum - 100)).toBeLessThanOrEqual(1);
      }
    });
  });
});

// 필요한 숫자(★) 현황: `npm run data:status`로 본다. 모두 채워야 하는 M1 마감(R8)에서 DATA_STRICT=1로 강제한다.
describe("필요한 숫자 현황", () => {
  const have = new Set(all.map((a) => a.datum.id));
  const missing = REQUIRED.filter((r) => !have.has(r.id));

  it("라운드별 현황을 보여 준다", () => {
    const rounds = [...new Set(REQUIRED.map((r) => r.round))];
    const lines = rounds.map((round) => {
      const need = REQUIRED.filter((r) => r.round === round);
      const got = need.filter((r) => have.has(r.id)).length;
      return `${round}: ${got}/${need.length}`;
    });
    const grades = ["A", "B", "C", "D"].map(
      (g) => `${g}=${all.filter((a) => a.datum.grade === g).length}`,
    );
    console.log(
      `\n필요한 숫자 ${REQUIRED.length - missing.length}/${REQUIRED.length}\n` +
        `${lines.join("  ")}\n등급별 숫자 수: ${grades.join("  ")}\n` +
        `아직 없는 것:\n${missing.map((m) => `  [${m.round}] ${m.id}`).join("\n")}\n`,
    );
    expect(true).toBe(true);
  });

  it.skipIf(!process.env.DATA_STRICT)("필요한 숫자가 모두 있다 (R8에서 강제)", () => {
    expect(missing.map((m) => m.id)).toEqual([]);
  });
});
