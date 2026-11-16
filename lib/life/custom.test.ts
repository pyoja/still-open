// 커스텀 모드(2026-11-17 F): 정한 값이 출생에 들어가고, 안 쓴 판은 그대로이며, 커스텀 판은 훈장이 없고, 링크로 같은 인생이 나온다
import { describe, expect, it } from "vitest";
import { cleanCustom, cleanName, customKey, pickInSido, sigunguOf, SIDO_LIST } from "./custom";
import { birthFacts } from "./facts";
import { lifeBook } from "./badges";
import { encodeShare, parseShareQuery } from "./share";
import { peekBirth, simulateLife, type Life } from "./simulate";
import { lifeStats, parseLives, saveLife, toFinishedLife, LIVES_KEY } from "../records/life-store";
import type { StorageLike } from "../records/store";

const sum = (l: Life) => l.rows.reduce((a, r) => a + r.income, 0);
const memStore = (): StorageLike => { const m = new Map<string, string>(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) }; };

describe("커스텀 값이 출생에 들어간다", () => {
  it("성별, 시군구, 형편, 이름이 그대로 쓰인다", () => {
    const c = { name: "김하늘", sex: "female" as const, region: "전남 신안군", quintile: 5 };
    for (const seed of [1, 42, 9999]) {
      const l = simulateLife(seed, { custom: c });
      expect([l.sex, l.region, l.sido, l.quintile]).toEqual(["female", "전남 신안군", "전남", 5]);
      expect(l.custom).toEqual(c);
      expect(l.rows[0].story[0].text).toContain("이름은 하늘입니다");
      const f = birthFacts(seed, "births", c);
      expect([f.sex, f.region, f.quintile, f.sigungu]).toEqual(["female", "전남 신안군", 5, "신안군"]);
      expect(f.family).toEqual(l.family); // 출생 신고서와 엔진이 같은 집안
    }
  });

  it("정하지 않은 칸은 씨앗값 그대로", () => {
    const b = peekBirth(77);
    const l = simulateLife(77, { custom: { quintile: b.quintile === 1 ? 2 : 1 } });
    expect([l.sex, l.region]).toEqual([b.sex, b.region]);
  });

  it("커스텀 이름의 성이 아이와 아버지에게 이어진다(남자일 때)", () => {
    for (let seed = 1; seed <= 60; seed++) {
      const l = simulateLife(seed, { custom: { name: "남궁별", sex: "male" } });
      for (const b of l.births) expect(b.name[0]).toBe("남");
    }
  });
});

describe("커스텀을 쓰지 않은 판은 그대로", () => {
  it("custom 없음과 undefined는 같은 인생, Life에 custom 칸이 없다", () => {
    for (const seed of [3, 300, 123456]) {
      const a = simulateLife(seed);
      const b = simulateLife(seed, { custom: undefined });
      expect(JSON.stringify(b)).toBe(JSON.stringify(a));
      expect("custom" in a).toBe(false);
    }
  });

  it("이름만 바꾸면 숫자(사망 나이, 소득, 결혼)는 같다", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const a = simulateLife(seed);
      const b = simulateLife(seed, { custom: { name: "박보람" } });
      expect([b.deathAge, b.cause, sum(b), b.marriages.length, b.births.length]).toEqual([a.deathAge, a.cause, sum(a), a.marriages.length, a.births.length]);
    }
  });
});

describe("커스텀 판은 훈장, 도감, 통계에 들어가지 않는다", () => {
  it("기록에 커스텀 표시, 같은 씨앗의 평소 판과 따로 저장, 훈장 0", () => {
    const s = memStore();
    const plain = toFinishedLife(simulateLife(5));
    const custom = toFinishedLife(simulateLife(5, { custom: { name: "이도윤", quintile: 1 } }));
    expect(plain.custom).toBeUndefined();
    expect(custom.custom).toBe(customKey({ quintile: 1 }));
    expect(custom.name).toBe("이도윤");
    expect(saveLife(custom, s)).toBe(true);
    expect(saveLife(plain, s)).toBe(true);
    const lives = parseLives(s.getItem(LIVES_KEY));
    expect(lives).toHaveLength(2);
    const onlyCustom = lives.filter((l) => l.custom);
    expect(lifeBook(onlyCustom, 0).earned).toEqual([]);
    expect(lifeStats(onlyCustom).count).toBe(0);
    expect(lifeBook(lives, 0).earned).toEqual(lifeBook(lives.filter((l) => !l.custom), 0).earned);
  });
});

describe("공유 링크로 커스텀 판을 다시 본다", () => {
  it("링크에 이름은 없고, 연 사람도 같은 인생(숫자)을 본다", () => {
    const c = { name: "최가람", sex: "male" as const, region: "서울 종로구", quintile: 2 };
    const url = encodeShare({ seed: 31337, basis: "births", custom: c });
    expect(decodeURIComponent(url)).not.toContain("가람");
    const p = parseShareQuery(url.slice("/life".length))!;
    expect(p.custom).toEqual({ sex: "male", region: "서울 종로구", quintile: 2 });
    const a = simulateLife(31337, { custom: c });
    const b = simulateLife(p.seed, { basis: p.basis, custom: p.custom });
    expect([b.sex, b.region, b.quintile, b.deathAge, b.cause, sum(b), b.marriages.length]).toEqual([a.sex, a.region, a.quintile, a.deathAge, a.cause, sum(a), a.marriages.length]);
    expect(b.custom).toBeDefined(); // 연 사람에게도 커스텀 판
  });

  it("이름만 정한 판도 링크에서 커스텀 판으로 열린다", () => {
    const p = parseShareQuery(encodeShare({ seed: 8, basis: "births", custom: { name: "정하나" } }).slice(5))!;
    expect(p.custom).toEqual({});
  });

  it("평소 판 링크는 예전 모양 그대로, 잘못된 커스텀 값은 버린다", () => {
    expect(encodeShare({ seed: 8, basis: "births" })).toBe("/life?seed=8&b=births");
    expect(parseShareQuery("?seed=8&c=1&cs=x&cr=서울 없는구&cq=9")!.custom).toEqual({});
  });
});

describe("이름 다듬기와 값 고르기", () => {
  it("한글 2~5자만, 빈칸 지움, 금칙어 막음", () => {
    expect(cleanName("")).toEqual({ ok: true, name: "" });
    expect(cleanName(" 김 하늘 ")).toEqual({ ok: true, name: "김하늘" });
    expect(cleanName("남궁하늘별").ok).toBe(true);
    expect(cleanName("김").ok).toBe(false);
    expect(cleanName("김하늘하늘별").ok).toBe(false);
    expect(cleanName("kim").ok).toBe(false);
    expect(cleanName("김ㅎ").ok).toBe(false);
    expect(cleanName("김<b>").ok).toBe(false);
    expect(cleanName("김병신").ok).toBe(false);
    expect(cleanName("운영자").ok).toBe(false);
  });

  it("cleanCustom은 잘못된 값을 버리고, 아무것도 없으면 undefined", () => {
    expect(cleanCustom({})).toBeUndefined();
    expect(cleanCustom({ name: "", sex: "x", region: "없는 곳", quintile: 0 })).toBeUndefined();
    expect(cleanCustom({ name: "김하늘", quintile: 3.5 })).toEqual({ name: "김하늘" });
  });

  it("17개 시도, 시군구 252곳, 시도 안 무작위는 그 시도의 시군구", () => {
    expect(SIDO_LIST).toHaveLength(17);
    expect(SIDO_LIST.reduce((n, s) => n + sigunguOf(s).length, 0)).toBe(252);
    for (const u of [0, 0.3, 0.999]) expect(sigunguOf("경북")).toContain(pickInSido("경북", u));
  });
});
