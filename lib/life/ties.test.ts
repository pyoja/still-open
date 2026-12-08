// 가족 깊이 M4: 사이는 그 사람을 부른 줄만 움직인다.
import { describe, expect, it } from "vitest";
import { moveTies, tieLabel, tieTargets } from "./ties";
import { simulateLife } from "./simulate";

const people = [
  { key: "엄마", name: "" }, { key: "아빠", name: "" }, { key: "배우자", name: "서연" },
  { key: "kid:하늘", name: "하늘" }, { key: "kid:도윤", name: "도윤" }, { key: "sib:민준", name: "민준" },
];

describe("사람마다 사이(ties)", () => {
  it("이름이나 호칭을 부른 사람만 움직인다", () => {
    expect(tieTargets("하늘(이)가 웃었습니다", people)).toEqual(["kid:하늘"]);
    expect(tieTargets("부모님 댁에 갔습니다", people)).toEqual(["엄마", "아빠"]);
    expect(tieTargets("어머니가 전화했습니다", people)).toEqual(["엄마"]);
    expect(tieTargets("회사 회식이 길었습니다", people)).toEqual([]);
    const t = moveTies({}, [{ text: "도윤과 공을 찼습니다", fx: { bond: 2 } }, { text: "회식", fx: { bond: 5 } }], people);
    expect(t["kid:도윤"]).toBe(56);
    expect(t["kid:하늘"]).toBe(50);
    expect(t["배우자"]).toBe(50);
    expect(tieLabel(t["kid:도윤"])).toBe("무난한 사이");
  });

  it("엔진의 사이 값은 0~100이고 아이마다 다르게 갈라진다", () => {
    let split = 0;
    for (let s = 1; s <= 120; s++) {
      const l = simulateLife(s);
      const last = l.rows[l.rows.length - 1];
      for (const v of Object.values(last.ties ?? {})) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(100); }
      const kids = Object.entries(last.ties ?? {}).filter(([k]) => k.startsWith("kid:")).map(([, v]) => tieLabel(v));
      if (new Set(kids).size > 1) split++;
    }
    expect(split).toBeGreaterThan(0);
  });
});
