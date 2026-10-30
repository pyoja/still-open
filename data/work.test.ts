import { describe, expect, it } from "vitest";
import work from "./work.json";
import type { Datum } from "./types";

const W = work as Datum[];
const get = (id: string) => {
  const d = W.find((x) => x.id === id);
  if (!d) throw new Error("없음: " + id);
  return d;
};
const sum = (id: string) => get(id).values!.reduce((s, v) => s + v.value, 0);

describe("R12 첫 일자리", () => {
  it("임금·소요 기간·퇴사 사유 분포 합이 100%다", () => {
    for (const id of ["work.first_job.wage.dist", "work.first_job.wait.dist", "work.first_job.leave_reason.dist"])
      expect(Math.abs(sum(id) - 100), id).toBeLessThanOrEqual(0.2);
  });

  it("첫 일자리 임금은 200~300만 원 구간이 가장 많고, 취업은 3개월 안이 가장 많다", () => {
    const top = (id: string) => [...get(id).values!].sort((a, b) => b.value - a.value)[0].label;
    expect(top("work.first_job.wage.dist")).toBe("200~300만 원 미만");
    expect(top("work.first_job.wait.dist")).toBe("3개월 미만");
  });

  it("근속은 1~2년이고, 그만둔 사람의 근속이 더 짧다", () => {
    const all = get("work.first_job.tenure_months").value!;
    expect(all).toBeGreaterThan(12);
    expect(all).toBeLessThan(30);
    expect(get("work.first_job.tenure_months.left").value!).toBeLessThan(all);
  });
});

describe("R12 퇴직", () => {
  it("퇴직 연령·사유 분포 합이 100%이고 평균 퇴직 나이가 50대 초반이다", () => {
    expect(Math.abs(sum("work.longest_job.leave_age.dist") - 100)).toBeLessThanOrEqual(0.2);
    expect(Math.abs(sum("work.longest_job.leave_reason.dist") - 100)).toBeLessThanOrEqual(0.2);
    const avg = get("work.longest_job.leave_age.avg").value!;
    expect(avg).toBeGreaterThan(48);
    expect(avg).toBeLessThan(60);
  });
});

describe("R12 이동·실업·임금", () => {
  it("이동률은 청년이 가장 높고 대기업보다 중소기업이 높다", () => {
    const a = get("work.job_move.rate.by_age").values!;
    expect([...a].sort((x, y) => y.value - x.value)[0].label).toBe("15-29세");
    const s = get("work.job_move.rate.by_size").values!;
    expect(s.find((v) => v.label === "중소기업")!.value).toBeGreaterThan(s.find((v) => v.label === "대기업")!.value);
  });

  it("실업률은 0~15% 안이고 전체가 1~6%다", () => {
    for (const v of get("work.unemployment.by_age").values!) {
      expect(v.value).toBeGreaterThan(0);
      expect(v.value).toBeLessThan(15);
    }
    expect(get("work.unemployment.all").value!).toBeGreaterThan(1);
    expect(get("work.unemployment.all").value!).toBeLessThan(6);
  });

  it("연령별 임금은 12칸이고 40대 전후가 가장 높으며 평균이 중위값 이상이다", () => {
    const med = get("work.wage.median.by_age").values!;
    const avg = get("work.wage.avg.by_age").values!;
    expect(med).toHaveLength(12);
    expect(avg).toHaveLength(12);
    const peak = [...avg].sort((x, y) => y.value - x.value)[0].label;
    expect(["40~44세", "45~49세", "50~54세"]).toContain(peak);
    expect(avg.filter((v, i) => v.value >= med[i].value).length).toBeGreaterThanOrEqual(10);
  });
});
