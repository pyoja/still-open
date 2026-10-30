import { describe, expect, it } from "vitest";
import { simulateLife } from "../life/simulate";
import { clearLives, lifeStats, listLives, saveLife, toFinishedLife, LIVES_KEY, MAX_LIVES, type FinishedLife } from "./life-store";
import type { StorageLike } from "./store";

const mem = (): StorageLike => {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
};
const fin = (seed: number) => toFinishedLife(simulateLife(seed), { basis: "births" });

describe("일생 기록 저장소", () => {
  it("저장·불러오기(최신순)·지우기", () => {
    const s = mem();
    expect(listLives(s)).toEqual([]);
    expect(saveLife(fin(1), s, 100)).toBe(true);
    expect(saveLife(fin(2), s, 200)).toBe(true);
    expect(listLives(s).map((l) => l.seed)).toEqual([2, 1]);
    clearLives(s);
    expect(listLives(s)).toEqual([]);
  });

  it("같은 seed·basis 는 중복 저장하지 않고, basis 가 다르면 따로 저장한다", () => {
    const s = mem();
    expect(saveLife(fin(3), s)).toBe(true);
    expect(saveLife(fin(3), s)).toBe(false);
    expect(saveLife({ ...fin(3), basis: "pop" }, s)).toBe(true);
    expect(listLives(s)).toHaveLength(2);
  });

  it("최대 200개만 남기고, ☆ 줄은 6개까지", () => {
    const s = mem();
    const base = fin(4);
    const star = { age: 1, text: "줄", tone: "plain" as const };
    for (let i = 1; i <= MAX_LIVES + 5; i++) saveLife({ ...base, seed: i, stars: Array(9).fill(star) }, s, i);
    const l = listLives(s);
    expect(l).toHaveLength(MAX_LIVES);
    expect(l[0].seed).toBe(MAX_LIVES + 5);
    expect(l[0].stars).toHaveLength(6);
  });

  it("깨진 값·막힌 저장소·용량 초과에도 죽지 않는다", () => {
    const s = mem();
    s.setItem(LIVES_KEY, "{깨짐");
    expect(listLives(s)).toEqual([]);
    expect(saveLife(fin(5), null)).toBe(false);
    const full: StorageLike = { getItem: () => null, setItem: () => { throw new Error("quota"); }, removeItem: () => { throw new Error("x"); } };
    expect(saveLife(fin(5), full)).toBe(false);
    expect(() => clearLives(full)).not.toThrow();
    expect(listLives(full)).toEqual([]);
  });

  it("용량이 모자라면 오래된 것을 덜어 내고 저장한다", () => {
    const m = new Map<string, string>();
    const small: StorageLike = {
      getItem: (k) => m.get(k) ?? null,
      setItem: (k, v) => { if (v.length > 6000) throw new Error("quota"); m.set(k, v); },
      removeItem: (k) => void m.delete(k),
    };
    for (let i = 1; i <= 30; i++) saveLife(fin(i), small, i);
    const l = listLives(small);
    expect(l.length).toBeGreaterThan(0);
    expect(l[0].seed).toBe(30);
  });

  it("요약에는 개인정보·자유 입력이 없고 값이 채워진다", () => {
    const f = fin(7) as FinishedLife;
    expect(f.name.length).toBeGreaterThanOrEqual(2);
    expect(f.birthYear).toBe(2026);
    expect(f.title.length).toBeGreaterThan(2);
    expect(f.workedYears).toBeGreaterThanOrEqual(0);
  });

  it("통계 집계", () => {
    const lives = [1, 2, 3].map((i) => ({ ...fin(i), id: `b:${i}`, at: i }));
    const st = lifeStats(lives);
    expect(st.count).toBe(3);
    expect(st.avgAge).toBeCloseTo(lives.reduce((a, l) => a + l.deathAge, 0) / 3, 0);
    expect(Object.values(st.titles).reduce((a, b) => a + b, 0)).toBe(3);
    expect(st.longest!.deathAge).toBe(Math.max(...lives.map((l) => l.deathAge)));
    expect(lifeStats([]).longest).toBeNull();
  });
});
