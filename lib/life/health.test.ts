import { describe, expect, it } from "vitest";
import { createRng } from "../engine/rng";
import { CHECKUP_IDS, causeOf, drawFinding, excessHazard, onCheckup, yearStep, type Dz, type Finding } from "./health";
import { lifeRun, simulateLife } from "./simulate";

describe("건강검진 병 모델(health.ts)", () => {
  const draws: Finding[] = Array.from({ length: 4000 }, (_, i) => drawFinding(createRng(i + 1), 40 + (i % 45), i % 2 ? "male" : "female"));

  it("병이 나오는 비중이 있고 암과 심혈관도 나온다", () => {
    const kinds = new Set(draws.map((f) => f.kind));
    expect(kinds).toEqual(new Set(["none", "chronic", "cancer", "heart"]));
    const none = draws.filter((f) => f.kind === "none").length / draws.length;
    expect(none).toBeGreaterThan(0.45);
    expect(none).toBeLessThan(0.65);
  });

  it("드러나는 줄에는 숫자가 없고 병 이름과 치료 길이 들어 있다", () => {
    for (const f of draws) {
      const r = onCheckup(null, f, true, false, 55, 300);
      for (const l of r.lines) {
        expect(l.text).not.toMatch(/\d/);
        if (f.kind !== "none") expect(l.text).toContain(f.name);
        if (f.kind === "cancer") expect(l.text).toMatch(/수술|항암|치료/);
      }
      expect(r.cash).toBeLessThanOrEqual(0);
    }
  });

  it("제때 받으면 위험을 얹지 않고, 미루면 숨은 병이 자라 위험이 커진다", () => {
    const cancer: Finding = { kind: "cancer", name: "위암", stage: 0 };
    const got = onCheckup(null, cancer, true, false, 50, 300);
    expect(excessHazard(got.dz, 52)).toBe(0);
    const late = onCheckup(null, cancer, false, false, 50, 300);
    expect(late.dz?.dx).toBeNull();
    const h0 = excessHazard(late.dz, 51);
    expect(h0).toBeGreaterThan(0);
    const later: Dz = { ...late.dz!, stage: 2 };
    expect(excessHazard(later, 55)).toBeGreaterThan(h0);
    expect(causeOf(later)).toBe("암");
  });

  it("미룬 병은 해마다 병기가 오르다 몸의 신호로 진단받고, 진단 뒤에는 5년만 위험이 얹힌다", () => {
    let dz: Dz | null = { kind: "cancer", name: "대장암", stage: 0, dx: null, late: false, folk: false };
    let dxAge = -1;
    for (let age = 51; age < 90 && dxAge < 0; age++) {
      const r = yearStep(dz, age, 300, createRng(age));
      dz = r.dz;
      if (dz && dz.dx !== null) {
        dxAge = age;
        expect(r.lines[0].text).not.toMatch(/\d/);
        expect(r.cash).toBeLessThan(0);
      }
    }
    expect(dxAge).toBeGreaterThan(0);
    expect(excessHazard(dz, dxAge + 4)).toBeGreaterThan(0);
    expect(excessHazard(dz, dxAge + 5)).toBe(0);
  });

  it("비용은 소득이 낮으면 덜, 많으면 더 들고 70대 이후에는 덜 든다", () => {
    const cancer: Finding = { kind: "cancer", name: "폐암", stage: 1 };
    const cost = (income: number, age: number) => -onCheckup(null, cancer, true, false, age, income).cash;
    expect(cost(150, 55)).toBeLessThan(cost(300, 55));
    expect(cost(300, 55)).toBeLessThan(cost(500, 55));
    expect(cost(300, 75)).toBeLessThan(cost(300, 55));
  });
});

type Policy = "receive" | "postpone";
/** 건강검진 갈림길에서만 정책대로 고르고 나머지는 기본 선택으로 한 인생을 끝까지 굴린다. 처음 검진 안내를 받은 나이도 돌려준다 */
function play(seed: number, policy: Policy) {
  const run = lifeRun(seed, { interactive: true });
  let first = -1;
  let seen = 0;
  const college = () => simulateLife(seed).rows.some((x) => x.status === "college");
  let r = run.next(undefined);
  while (!r.done) {
    const v = r.value;
    if (v.kind === "event") {
      let pick: number | undefined;
      if (CHECKUP_IDS.has(v.event.id)) {
        seen++;
        if (first < 0) first = v.age;
        pick = policy === "receive" ? 0 : v.event.options.length - 1;
      } else if (v.event.id === "track") pick = college() ? 1 : 0;
      r = run.next(pick);
    } else r = run.next(undefined);
  }
  return { life: r.value, first, seen };
}

describe("미룬 정밀검사 사망 위험(시드 1~3000, 선택만 바꾼 같은 인생 쌍)", () => {
  it("이상 소견을 미룬 쪽이 받은 쪽보다 15년 안에 더 많이 죽고 더 늦게 죽는 인생은 거의 없다", () => {
    const N = Number(process.env.HEALTH_SEEDS ?? (process.env.DEEP_TEST ? 3000 : 800)); // 2026-11-17 평소엔 800쌍, 깊은 시험은 3000쌍
    let pairs = 0, diedRecv = 0, diedPost = 0, earlier = 0, later = 0, sumDiff = 0, cancerCause = 0, cancerCauseRecv = 0, sumRecv = 0, sumPost = 0;
    for (let seed = 1; seed <= N; seed++) {
      const a = play(seed, "receive");
      if (a.first < 0) continue;
      const b = play(seed, "postpone");
      pairs++;
      const da = a.life.deathAge, db = b.life.deathAge;
      if (da <= a.first + 15) diedRecv++;
      if (db <= a.first + 15) diedPost++;
      if (db < da) earlier++;
      if (db > da) later++;
      sumDiff += da - db; sumRecv += da; sumPost += db;
      if (b.life.cause === "암") cancerCause++;
      if (a.life.cause === "암") cancerCauseRecv++;
    }
    console.log(`[건강 모델] 쌍 ${pairs} / 15년 안 사망 받음 ${diedRecv} 미룸 ${diedPost} / 더 일찍 ${earlier} 더 늦게 ${later} / 평균 사망나이 받음 ${(sumRecv / pairs).toFixed(2)} 미룸 ${(sumPost / pairs).toFixed(2)} 차 ${(sumDiff / pairs).toFixed(2)} / 암 사망 받음 ${cancerCauseRecv} 미룸 ${cancerCause}`);
    expect(pairs).toBeGreaterThan(N * 0.3);
    expect(diedPost).toBeGreaterThan(diedRecv);
    expect(sumDiff).toBeGreaterThan(0);
    expect(later / pairs).toBeLessThan(0.01);
    expect(cancerCause).toBeGreaterThanOrEqual(cancerCauseRecv);
  }, 1_500_000);
});
