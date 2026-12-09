// 가족 깊이 M4: 사이는 그 사람을 부른 줄만 움직인다.
import { describe, expect, it } from "vitest";
import { moveTies, tieLabel, tieTargets } from "./ties";
import { peekFamily, simulateLife } from "./simulate";
import { familyOf, parentsOf } from "./facts";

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
    // 아이는 관계 능력치(50)와 62의 가운데(56)서 시작한다
    expect(t["kid:도윤"]).toBe(62);
    expect(t["kid:하늘"]).toBe(56);
    expect(t["배우자"]).toBe(50);
    expect(tieLabel(t["kid:도윤"])).toBe("가까운 사이");
    // 아이 곁 한 줄(kd_)은 움직이지 않고, 줄이 정한 사이 변화(tie)가 장면의 결보다 먼저다
    const u = moveTies(t, [{ text: "하늘이 잠들었습니다", id: "kd_baby", tone: "good" }, { text: "도윤과 크게 다퉜습니다", tone: "good", tie: -12 }], people);
    expect(u["kid:하늘"]).toBe(56);
    expect(u["kid:도윤"]).toBe(50);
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

describe("기질 이정표(가족 깊이 L 1부)", () => {
  it("nine, teen, call은 기질마다 두 줄씩 여섯 줄이고 tie 배열과 길이가 같다", async () => {
    const { KID_MILE_LINES, KID_TEMPER_MILE } = await import("./content/kid_milestones");
    for (const m of ["nine", "teen", "call"] as const) {
      expect(KID_MILE_LINES[m]).toHaveLength(6);
      expect(KID_TEMPER_MILE[m]).toHaveLength(6);
    }
  });

  it("부모님 한 분만 계신 해에는 '부모님' 나중 줄이 나오지 않는다(부모님 집은 예외)", () => {
    for (let s = 1; s <= 120; s++) {
      const life = simulateLife(s);
      const f = peekFamily(s);
      const fo = familyOf(s, life.sex, f);
      const leave = parentsOf(s, life.sex, fo.motherAge, fo.fatherAge).map((p) => p.deathAge - p.ageAtBirth);
      for (const r of life.rows) {
        if (leave.filter((d) => r.age < d).length !== 1) continue;
        for (const l of r.story) if (l.id?.endsWith("_later")) expect(l.text).not.toMatch(/(?<!시)부모님(?! 집)/);
      }
    }
  });
});
