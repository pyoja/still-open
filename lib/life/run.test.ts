import { describe, expect, it } from "vitest";
import { lifeRun, peekBirth, simulateLife, type DecisionId, type Life } from "./simulate";

function drive(seed: number, answer: (id: DecisionId, def: boolean) => boolean | undefined, eventPick?: (id: string, def: number) => number): { life: Life; asked: DecisionId[]; years: number; events: string[]; notices: number } {
  const run = lifeRun(seed, { interactive: true });
  const asked: DecisionId[] = [];
  let years = 0;
  let notices = 0;
  const events: string[] = [];
  let r = run.next(undefined);
  while (!r.done) {
    if (r.value.kind === "decision") {
      asked.push(r.value.id);
      r = run.next(answer(r.value.id, r.value.default));
    } else if (r.value.kind === "event") {
      events.push(r.value.event.id);
      r = run.next(eventPick ? eventPick(r.value.event.id, r.value.event.def) : undefined);
    } else if (r.value.kind === "notice") {
      notices++;
      r = run.next(undefined);
    } else {
      years++;
      r = run.next(undefined);
    }
  }
  return { life: r.value, asked, years, events, notices };
}

describe("한 해씩 굴리는 인생", () => {
  it("소득·자산에 NaN이나 음수가 없다(모든 나이 구간)", () => {
    for (let seed = 1; seed <= 400; seed++)
      for (const r of simulateLife(seed).rows) {
        expect(Number.isFinite(r.income) && r.income >= 0, `seed ${seed} age ${r.age} income ${r.income}`).toBe(true);
        expect(Number.isFinite(r.assets) && r.assets >= 0, `seed ${seed} age ${r.age} assets ${r.assets}`).toBe(true);
      }
  });

  it("기본 선택으로 한 해씩 굴려도 한 번에 굴린 인생과 같다", () => {
    for (const seed of [3, 11, 42, 99]) {
      const stepped = drive(seed, (_, d) => d);
      expect(stepped.life).toEqual(simulateLife(seed));
      expect(stepped.years).toBe(stepped.life.rows.length);
    }
  });

  it("룰렛이 보여 줄 출생이 실제 인생의 출생과 같다", () => {
    for (const seed of [1, 2, 3]) {
      const b = peekBirth(seed);
      const l = simulateLife(seed);
      expect([b.region, b.sex, b.quintile]).toEqual([l.region, l.sex, l.quintile]);
    }
  });

  it("대학에 안 가겠다고 하면 대학 학년이 없고 더 일찍 일터로 간다", () => {
    const seed = Array.from({ length: 60 }, (_, i) => i + 1).find((s) => simulateLife(s).rows.some((r) => r.status === "college") && simulateLife(s).deathAge > 40)!;
    const no = drive(seed, (id, d) => (id === "college" ? false : d)).life;
    expect(no.rows.some((r) => r.status === "college")).toBe(false);
    const yes = simulateLife(seed);
    const firstWork = (l: Life) => l.rows.find((r) => r.status === "job" || r.status === "selfemp")?.age ?? 99;
    expect(firstWork(no)).toBeLessThan(firstWork(yes));
  });

  it("결혼하지 않겠다고 하면 평생 혼자이고 아이가 없다", () => {
    const seed = Array.from({ length: 200 }, (_, i) => i + 1).find((s) => simulateLife(s).marriages.length > 0 && simulateLife(s).deathAge > 50)!;
    const l = drive(seed, (id, d) => (id === "marry" ? false : d)).life;
    expect(l.marriages).toHaveLength(0);
    expect(l.rows.every((r) => r.marital === "single" && r.children === 0)).toBe(true);
  });

  it("사건은 해마다 한 번쯤 오고, 선택은 상태에만 영향을 준다(소득·결혼·집은 그대로)", () => {
    const seed = 21;
    const base = drive(seed, (_, d) => d);
    expect(base.events.length).toBeGreaterThan(5);
    const flipped = drive(seed, (_, d) => d, (_, def) => (def === 0 ? 1 : 0));
    expect(flipped.life.rows.map((r) => [r.age, r.status, r.marital, r.children, r.owner, r.income, r.assets])).toEqual(
      base.life.rows.map((r) => [r.age, r.status, r.marital, r.children, r.owner, r.income, r.assets]),
    );
    expect(flipped.life.finalState).not.toEqual(base.life.finalState);
  });

  it("상태 4개는 항상 0~100이고 사건 문장이 쌓인다", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const l = simulateLife(seed);
      for (const r of l.rows) for (const v of Object.values(r.state)) expect(v >= 0 && v <= 100).toBe(true);
    }
    const stories = Array.from({ length: 50 }, (_, i) => simulateLife(i + 1)).flatMap((l) => l.rows.flatMap((r) => r.story));
    expect(stories.length).toBeGreaterThan(300);
    expect(stories.every((x) => x.text.length > 3)).toBe(true);
  });

  it("첫 일자리 통지서는 한 인생에 한 번이고, 업종·규모 분포가 통계와 ±5%p다", () => {
    const seed = Array.from({ length: 80 }, (_, i) => i + 1).find((s) => simulateLife(s).job)!;
    expect(drive(seed, (_, d) => d).notices).toBe(1);
    const jobs = Array.from({ length: 4000 }, (_, i) => simulateLife(i + 1)).map((l) => l.job).filter((j) => j !== null);
    expect(jobs.length).toBeGreaterThan(2500);
    const mfg = (100 * jobs.filter((j) => j.industry === "제조업").length) / jobs.length;
    expect(Math.abs(mfg - 14.5)).toBeLessThan(5);
    const big = (100 * jobs.filter((j) => j.size === "300인 이상").length) / jobs.length;
    expect(Math.abs(big - 18.7)).toBeLessThan(5);
  });
});
