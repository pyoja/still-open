// 연애 카드와 사람 명부(2026-11-17 C단계, intent/fourth-play-28.md)
import { describe, expect, it } from "vitest";
import { longLines } from "./content/style";
import type { LifeEvent } from "./events";
import { familyOf, parentsOf } from "./facts";
import { randomName } from "./names";
import { lifeRun, simulateLife, type Answer, type Life } from "./simulate";

type Picker = (ev: LifeEvent) => Answer;
function play(seed: number, pick: Picker): { life: Life; asked: { age: number; ev: LifeEvent }[] } {
  const run = lifeRun(seed, { interactive: true });
  const asked: { age: number; ev: LifeEvent }[] = [];
  let r = run.next(undefined);
  while (!r.done) {
    if (r.value.kind === "event") {
      asked.push({ age: r.value.age, ev: r.value.event });
      r = run.next(pick(r.value.event));
    } else r = run.next(undefined);
  }
  return { life: r.value, asked };
}
const decline: Picker = (ev) => (ev.id === "love_card" ? 1 : undefined);
const date: Picker = (ev) => (ev.id === "love_card" || ev.id === "marry_plan" ? 0 : undefined);
const N = 400;

describe("연애 카드", () => {
  it("혼자인 사람은 20~40세에 5~6장 안팎, 41~60세에 두 장 이하", () => {
    const young: number[] = [];
    let lateMax = 0;
    for (let s = 1; s <= N; s++) {
      const { life, asked } = play(s, decline);
      if (life.deathAge < 61 || life.marriages.length > 0) continue;
      const love = asked.filter((a) => a.ev.id === "love_card");
      young.push(love.filter((a) => a.age >= 20 && a.age <= 40).length);
      lateMax = Math.max(lateMax, love.filter((a) => a.age >= 41 && a.age <= 60).length);
      for (const a of love) expect(longLines([a.ev.body, ...a.ev.options.map((o) => o.line)])).toEqual([]);
    }
    const mean = young.reduce((a, b) => a + b, 0) / young.length;
    const dist = new Map<number, number>();
    for (const c of young) dist.set(c, (dist.get(c) ?? 0) + 1);
    console.log("LOVE 20~40 cards", young.length, "lives, mean", mean.toFixed(2), [...dist].sort((a, b) => a[0] - b[0]));
    expect(young.length).toBeGreaterThan(100);
    expect(mean).toBeGreaterThanOrEqual(4.5);
    expect(mean).toBeLessThanOrEqual(6.5);
    expect(lateMax).toBeLessThanOrEqual(2);
  });

  it("결혼했거나 사귀는 중이면 연애 카드가 없고, 한 해에 카드는 한 장", () => {
    for (let s = 1; s <= 150; s++) {
      for (const pick of [date, (() => undefined) as Picker]) {
        const { life, asked } = play(s, pick);
        const byAge = new Map(life.rows.map((r) => [r.age, r]));
        for (const a of asked.filter((x) => x.ev.id === "love_card")) {
          const prev = byAge.get(a.age - 1)!;
          expect(prev.marital, `seed ${s} age ${a.age}`).not.toBe("married");
          expect(prev.who?.연인, `seed ${s} age ${a.age}`).toBeUndefined();
          expect(asked.filter((x) => x.age === a.age).length, `seed ${s} age ${a.age}`).toBe(1);
        }
      }
    }
  });

  it("결혼하지 않을 운명이어도 카드에서 사귀기를 고르면 결혼까지 갈 수 있다", () => {
    let single = 0, wed = 0;
    for (let s = 1; s <= N && single < 40; s++) {
      const auto = simulateLife(s);
      if (auto.marriages.length > 0 || auto.deathAge < 50) continue;
      single++;
      if (play(s, date).life.marriages.length > 0) wed++;
    }
    console.log("LOVE never-married autos that marry when dating:", wed, "/", single);
    expect(single).toBeGreaterThan(20);
    expect(wed / single).toBeGreaterThan(0.7);
  });

  it("자동 인생의 평생 결혼 비율은 바꾸기 전(2000판 70.95%)과 비슷하다", () => {
    let ever = 0;
    const n = 1000;
    for (let s = 1; s <= n; s++) if (simulateLife(s).marriages.length > 0) ever++;
    console.log("LOVE auto ever-married", ever / n);
    expect(Math.abs(ever / n - 0.7095)).toBeLessThan(0.03);
  });
});

describe("사람 명부", () => {
  const lives = (pick: Picker) => Array.from({ length: 120 }, (_, i) => play(i + 1, pick).life);
  const all = [...lives(date), ...lives(() => undefined)];

  it("한 판 안에서 다른 사람끼리 이름(성 뺀 이름)이 겹치지 않는다", () => {
    for (const l of all) {
      const fo = familyOf(l.seed, l.sex, l.family);
      const who = new Map<string, string>(); // 이름 → 사람
      const add = (given: string, id: string) => {
        const had = who.get(given);
        expect(had === undefined || had === id, `seed ${l.seed}: ${given} = ${had} / ${id}`).toBe(true);
        who.set(given, id);
      };
      add(randomName(l.seed, l.sex).slice(1), "나");
      for (const s of fo.older) add(s.name, "형제 " + s.name);
      if (l.family.youngerName) add(l.family.youngerName, "동생");
      for (const p of parentsOf(l.seed, l.sex, fo.motherAge, fo.fatherAge)) add(p.name.slice(1), "부모 " + p.name);
      for (const c of l.cast) if (!["상사", "거래처", "반려"].includes(c.role)) add(c.name.replace(/ 선배$/, ""), "조연 " + c.role);
      for (const b of l.births) add(b.name.slice(1), "아이 " + b.order);
      const last = l.rows[l.rows.length - 1].people ?? [];
      for (const p of last) if (p.rel !== "친구" && p.rel !== "선배" && p.rel !== "동기" && p.rel !== "전우") add(p.name.slice(1), `${p.rel === "배우자" ? "연인" : p.rel} ${p.name}`);
    }
  });

  it("만난 사람의 나이와 직업은 해마다 그대로 이어진다", () => {
    let seen = 0;
    for (const l of all) {
      const first = new Map<string, { at: number; age: number; job?: string }>();
      for (const r of l.rows) for (const p of r.people ?? []) {
        const k = p.rel === "배우자" ? `연인${p.name}` : `${p.rel}${p.name}`;
        const f = first.get(k);
        if (!f) { first.set(k, { at: r.age, age: p.age, job: p.job }); continue; }
        expect(p.age - f.age, `seed ${l.seed} ${k}`).toBe(r.age - f.at);
        expect(p.job, `seed ${l.seed} ${k}`).toBe(f.job);
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(1000);
  });

  it("사귀는 사람의 이름은 사귀는 동안 바뀌지 않고, 결혼하면 그 사람이 배우자다", () => {
    for (const l of all) {
      let cur: string | undefined;
      for (const r of l.rows) {
        const lv = r.who?.연인;
        if (lv && cur) expect(lv, `seed ${l.seed} age ${r.age}`).toBe(cur);
        cur = lv;
      }
      for (const m of l.marriages.filter((x) => !x.remarriage)) {
        const p = l.rows[l.rows.length - 1].people!.find((x) => x.name === m.spouseName)!;
        expect(p.rel).toBe("배우자");
      }
    }
  });
});
