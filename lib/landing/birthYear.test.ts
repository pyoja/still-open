import { describe, expect, it } from "vitest";
import { cite, dist } from "../engine/data";
import { BIRTH_YEARLY_ID, birthYearInfo, birthYearRange } from "./birthYear";

describe("출생 연도 계산기", () => {
  it("데이터는 1970년부터 해마다 빠짐없이 있고 출처와 등급이 있다", () => {
    const d = dist(BIRTH_YEARLY_ID);
    const { first, last } = birthYearRange();
    expect(first).toBe(1970);
    expect(d).toHaveLength(last - first + 1);
    d.forEach((r, i) => expect(Number(r.label)).toBe(first + i));
    expect(cite(BIRTH_YEARLY_ID).grade).toBe("A");
    expect(cite(BIRTH_YEARLY_ID).year).toBe(last);
  });
  it("가장 최근 해는 지역 합계(region.births.total)와 같다", () => {
    const { last } = birthYearRange();
    const r = birthYearInfo(last);
    expect(r.ok && r.compare).toBe("same");
    expect(r.ok && r.count).toBe(254341);
  });
  it("많이 태어난 해는 몇 배, 비슷한 해는 몇 명 차이", () => {
    const a = birthYearInfo(1971);
    expect(a).toMatchObject({ ok: true, count: 1024773, compare: "times", times: 4 });
    const b = birthYearInfo(2023);
    expect(b).toMatchObject({ ok: true, compare: "fewer", diff: 254341 - 230028 });
    const c = birthYearInfo(2021);
    expect(c).toMatchObject({ ok: true, compare: "more", diff: 260562 - 254341 });
  });
  it("범위 밖은 범위만 돌려준다", () => {
    expect(birthYearInfo(1969)).toEqual({ ok: false, first: 1970, last: 2025 });
    expect(birthYearInfo(2030).ok).toBe(false);
  });
});
