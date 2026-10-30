import { describe, expect, it } from "vitest";
import { sameDay } from "./cohort";
import { birthFacts } from "./facts";
import { randomName } from "./names";
import { decodeShare, encodeShare, friendSeed, parseShareQuery, shareUrl, startSeed } from "./share";
import { peekBirth, simulateLife } from "./simulate";

describe("공유 링크 규칙", () => {
  it("만들고 다시 읽으면 같은 값", () => {
    expect(encodeShare({ seed: 123456, basis: "births" })).toBe("/life?seed=123456&b=births");
    expect(encodeShare({ seed: 9, basis: "pop", friend: 2 })).toBe("/life?seed=9&b=pop&friend=2");
    for (const p of [{ seed: 1, basis: "births" as const }, { seed: 2_000_000_000, basis: "pop" as const, friend: 4 }]) {
      expect(parseShareQuery(encodeShare(p).slice("/life".length))).toEqual(p);
      expect(decodeShare("https://example.com" + encodeShare(p))).toEqual(p);
    }
    expect(shareUrl("https://x.kr/", { seed: 5, basis: "births" })).toBe("https://x.kr/life?seed=5&b=births");
  });
  it("잘못된 값은 막는다", () => {
    for (const s of ["", "?", "?seed=", "?seed=abc", "?seed=-5", "?seed=0", "?seed=1.5", "?seed=2000000001", "?seed=99999999999999", "?seed=1e5", "?b=pop"]) {
      expect(parseShareQuery(s), s).toBeNull();
    }
    expect(parseShareQuery("?seed=7&b=zzz")).toEqual({ seed: 7, basis: "births" });
    expect(parseShareQuery("?seed=7&friend=0")).toEqual({ seed: 7, basis: "births" });
    expect(parseShareQuery("?seed=7&friend=5")).toEqual({ seed: 7, basis: "births" });
    expect(parseShareQuery("?seed=7&friend=x")).toEqual({ seed: 7, basis: "births" });
    expect(decodeShare("/life")).toBeNull();
    expect(encodeShare({ seed: NaN, basis: "births" })).toBe("/life?seed=1&b=births");
    expect(encodeShare({ seed: 9, basis: "births", friend: 9 })).toBe("/life?seed=9&b=births");
  });
  it("주소에는 씨앗값·기준·friend 외에 아무것도 없다(이름·연락처 없음)", () => {
    const q = new URLSearchParams(encodeShare({ seed: 42, basis: "pop", friend: 1 }).split("?")[1]);
    expect([...q.keys()].sort()).toEqual(["b", "friend", "seed"]);
  });
  it("씨앗값만으로 같은 출생·이름·기본 인생이 다시 나온다", () => {
    const p = parseShareQuery(encodeShare({ seed: 777_001, basis: "births" }).split("?")[1])!;
    expect(peekBirth(p.seed, p.basis)).toEqual(peekBirth(777_001, "births"));
    const f1 = birthFacts(p.seed, p.basis), f2 = birthFacts(777_001, "births");
    expect(f1).toEqual(f2);
    expect(randomName(p.seed, f1.sex)).toBe(randomName(777_001, f2.sex));
    const a = simulateLife(p.seed, { basis: p.basis }), b = simulateLife(777_001, { basis: "births" });
    expect(a.deathAge).toBe(b.deathAge);
    expect(a.rows.map((r) => r.status)).toEqual(b.rows.map((r) => r.status));
  });
  it("friend=n 은 같은 날 태어난 n번째 사람으로 시작한다", () => {
    const seed = 31337;
    const peers = sameDay(seed, { basis: "births" });
    peers.forEach((peer, i) => {
      expect(friendSeed(seed, i)).toBe(peer.life.seed);
      expect(startSeed({ seed, basis: "births", friend: i + 1 })).toBe(peer.life.seed);
    });
    expect(startSeed({ seed, basis: "births" })).toBe(seed);
  });
});
