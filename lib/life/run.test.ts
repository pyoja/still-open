import { describe, expect, it } from "vitest";
import { lifeRun, peekBirth, simulateLife, type DecisionId, type Life } from "./simulate";

function drive(seed: number, answer: (id: DecisionId, def: boolean) => boolean | undefined): { life: Life; asked: DecisionId[]; years: number } {
  const run = lifeRun(seed, { interactive: true });
  const asked: DecisionId[] = [];
  let years = 0;
  let r = run.next(undefined);
  while (!r.done) {
    if (r.value.kind === "decision") {
      asked.push(r.value.id);
      r = run.next(answer(r.value.id, r.value.default));
    } else {
      years++;
      r = run.next(undefined);
    }
  }
  return { life: r.value, asked, years };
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
});
