// 일터 규모가 월급에 반영되는지(2026-11-11 사용자 결정 "대기업 월급 반영"). 판 수는 SIZE_N(기본 1500)으로 조절한다.
import { beforeAll, describe, expect, it } from "vitest";
import { dist } from "../engine/data";
import { simulateLife, type Life } from "./simulate";

const N = Number(process.env.SIZE_N ?? 1500);
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
const wage = Object.fromEntries(dist("work.wage.by_size.25_29").map((d) => [d.label, d.value]));
const LABELS = Object.keys(wage);
// 일자리를 얻은 첫 해 월급(첫 월급)을 규모별로 모은다
const first: Record<string, number[]> = {};
const sizeCount: Record<string, number> = {};

beforeAll(() => {
  for (let s = 1; s <= N; s++) {
    const l: Life = simulateLife(s);
    if (!l.job) continue;
    const row = l.rows.find((r) => r.status === "job" && r.income > 0);
    if (!row || row.company !== l.job.name) continue; // 스스로 옮긴 사람(2026-12-09 이직)은 마지막 직장 규모가 첫 직장과 달라 뺀다
    (first[l.job.size] ??= []).push(row.income);
    sizeCount[l.job.size] = (sizeCount[l.job.size] ?? 0) + 1;
  }
}, 3_600_000);

describe(`일터 규모별 첫 월급 ${N}판`, () => {
  it("300인 이상 입사자의 평균 첫 월급이 5인 미만과 5~49인보다 높다", () => {
    expect(mean(first["300인 이상"])).toBeGreaterThan(mean(first["5인 미만"]));
    expect(mean(first["300인 이상"])).toBeGreaterThan(mean(first["5~49인"]));
    expect(mean(first["300인 이상"])).toBeGreaterThan(mean(first["50~299인"]));
  });
  it("규모 칸이 커질수록 평균 첫 월급이 오른다", () => {
    const m = LABELS.map((k) => mean(first[k]));
    for (let i = 1; i < m.length; i++) expect(m[i], LABELS[i]).toBeGreaterThan(m[i - 1] * 0.97); // 5인 미만과 5~49인은 통계 차이가 5%라 표본 흔들림을 3% 허용
  });
  it("300인 이상 대 5인 미만 월급 비율이 통계(4,492/2,754=1.63)에서 크게 벗어나지 않는다", () => {
    // 대기업은 학력이 높은 사람이 많이 가 통계보다 조금 더 벌어질 수 있다. 2027년 최저임금 바닥(월 약 223.6만, 6차 C1)이 5인 미만의 낮은 월급을 끌어올려 비율이 1.32까지 내려가므로 아래쪽은 1.3
    const ratio = mean(first["300인 이상"]) / mean(first["5인 미만"]);
    expect(ratio, String(ratio)).toBeGreaterThan(1.3);
    expect(ratio, String(ratio)).toBeLessThan(2.1);
  });
});
