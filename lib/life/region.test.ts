import { describe, expect, it } from "vitest";
import { createRng } from "../engine/rng";
import { sameDay } from "./cohort";
import { drawDestination } from "./move";
import { areaOf } from "./content";
import { lifeRun, peekBirth, simulateLife, type Life } from "./simulate";

const METRO = ["서울", "경기", "인천"];

/** 이동 갈림길(move_young·move_late)에서만 고른 번호를 돌려주고, 나머지는 기본 선택으로 굴린다 */
function drive(seed: number, pick: { young?: number; late?: number }) {
  const run = lifeRun(seed, { interactive: true });
  const offered: { id: string; labels: string[]; hints: (string | undefined)[]; noteId?: string }[] = [];
  let r = run.next(undefined);
  while (!r.done) {
    let ans: number | undefined;
    if (r.value.kind === "event") {
      const e = r.value.event;
      if (e.id === "move_young" || e.id === "move_late") {
        offered.push({ id: e.id, labels: e.options.map((o) => o.label), hints: e.options.map((o) => o.hint?.id), noteId: e.note?.(r.value.ctx)?.id });
        ans = e.id === "move_young" ? pick.young : pick.late;
      }
    }
    r = run.next(ans);
  }
  return { life: r.value as Life, offered };
}

const seeds = Array.from({ length: 40 }, (_, i) => i + 1);

describe("이동 결정 — 기본 선택은 인생을 바꾸지 않는다", () => {
  it("남는다(0번)를 고르면 한 번에 굴린 인생과 같고 이동 기록이 없다", () => {
    for (const seed of seeds.slice(0, 15)) {
      const { life } = drive(seed, { young: 0, late: 0 });
      expect(life, `seed ${seed}`).toEqual(simulateLife(seed));
      expect(life.moves).toEqual([]);
      expect(life.finalRegion).toBe(life.region);
    }
  });

  it("같은 날 태어난 4명은 이동하지 않는다", () => {
    for (const p of sameDay(5)) expect(p.life.moves).toEqual([]);
  });
});

describe("이동 결정 — 상경·이사", () => {
  it("사회에 나설 때 갈림길이 나오고, 수도권 거주자에게는 수도권 선택지가 없다", () => {
    for (const seed of seeds) {
      const young = drive(seed, {}).offered.find((o) => o.id === "move_young");
      expect(young, `seed ${seed}`).toBeDefined();
      expect(young!.labels[0]).toContain("남는다");
      expect(young!.labels.some((l) => l.startsWith("수도권으로"))).toBe(!METRO.includes(peekBirth(seed).sido));
    }
  });

  it("20대 순이동 통계가 목적지 설명(hint)과 갈림길 note에 붙는다", () => {
    const seed = seeds.find((s) => !METRO.includes(peekBirth(s).sido))!;
    const young = drive(seed, {}).offered.find((o) => o.id === "move_young")!;
    expect(young.noteId).toBe("region.migration.net.age20_29.sido");
    expect(young.hints[0]).toBeUndefined();
    expect(young.hints.slice(1).every((h) => h === "region.migration.net.age20_29.sido")).toBe(true);
  });

  it("수도권을 고르면 지역이 바뀌고 이동이 기록된다(태어난 곳은 그대로)", () => {
    let moved = 0;
    for (const seed of seeds) {
      const b = peekBirth(seed);
      if (METRO.includes(b.sido)) continue;
      const { life } = drive(seed, { young: 1 });
      moved++;
      expect(life.region).toBe(b.region);
      expect(life.moves[0]).toMatchObject({ from: b.region });
      expect(life.moves[0].age).toBeGreaterThanOrEqual(22); // 2026-11-05: 19세 진로 갈림길과 겹치지 않게 22세 이후로
      expect(METRO).toContain(life.moves[0].to.split(" ")[0]);
      expect(areaOf(life.moves[0].to)).toBe("metro");
      expect(life.rows[life.moves[0].age].story.some((l) => l.id === "move_young")).toBe(true);
      if (life.deathAge >= 22) expect(life.finalRegion).toBe(life.moves.at(-1)!.to);
    }
    expect(moved).toBeGreaterThan(10);
  });

  it("이사한 뒤의 이야기가 달라진다(시골 → 수도권)", () => {
    let diff = 0, n = 0;
    const ids = (l: Life) => l.rows.filter((r) => r.age >= 20).flatMap((r) => r.story.map((s) => s.id)).join(",");
    for (let seed = 1; seed <= 200 && n < 12; seed++) {
      if (areaOf(peekBirth(seed).region) !== "rural") continue;
      n++;
      if (ids(drive(seed, { young: 0 }).life) !== ids(drive(seed, { young: 1 }).life)) diff++;
    }
    expect(n).toBeGreaterThan(5);
    expect(diff).toBeGreaterThanOrEqual(n - 1); // 20세 전에 죽은 사람은 비교할 이야기가 없다
  });

  it("소득이 낮은 시·도에서 수도권으로 가면 평균 소득이 오른다", () => {
    let a = 0, b = 0;
    for (let seed = 1; seed <= 300; seed++) {
      if (!["경북", "경남", "전북", "전남", "강원", "충남"].includes(peekBirth(seed).sido)) continue;
      a += drive(seed, { young: 0 }).life.rows.reduce((s, r) => s + r.income, 0);
      b += drive(seed, { young: 1 }).life.rows.reduce((s, r) => s + r.income, 0);
    }
    expect(b).toBeGreaterThan(a);
  });

  it("순이동이 큰 시·도가 더 자주 뽑힌다(서울은 20대 순이동 +35,937명)", () => {
    const N = 4000;
    const share = (phase: "young" | "late") => {
      const rng = createRng(11);
      let seoul = 0;
      for (let i = 0; i < N; i++) if (drawDestination(rng, "metro", "경북 포항시", phase).startsWith("서울")) seoul++;
      return seoul / N;
    };
    // 청년기는 순이동으로 가중하고, 그렇지 않은 시기는 인구만 비례한다
    expect(share("young")).toBeGreaterThan(share("late"));
    expect(drawDestination(createRng(1), "rural", "경북 포항시", "late").endsWith("군")).toBe(true);
  });
});

describe("이동 결정 — 귀향·귀촌", () => {
  it("상경한 사람은 58세에 고향으로 돌아갈 수 있다", () => {
    let tested = 0;
    for (const seed of seeds) {
      const b = peekBirth(seed);
      if (METRO.includes(b.sido)) continue;
      const { life, offered } = drive(seed, { young: 1, late: 1 });
      if (life.deathAge <= 58) continue;
      expect(offered.find((o) => o.id === "move_late")!.labels[1]).toContain("고향으로");
      expect(life.moves.at(-1)).toMatchObject({ age: 58, to: b.region });
      expect(life.finalRegion).toBe(b.region);
      tested++;
    }
    expect(tested).toBeGreaterThan(5);
  });

  it("농촌을 고르면 군 지역으로 간다", () => {
    let tested = 0;
    for (const seed of seeds) {
      const { life, offered } = drive(seed, { late: 1 });
      const late = offered.find((o) => o.id === "move_late");
      if (!late || !late.labels[1].startsWith("농촌")) continue;
      expect(areaOf(life.moves.at(-1)!.to)).toBe("rural");
      tested++;
    }
    expect(tested).toBeGreaterThan(5);
  });
});
