import { describe, expect, it } from "vitest";
import jobs from "./jobs.json";
import type { Datum } from "./types";

const J = jobs as Datum[];
const get = (id: string) => J.find((x) => x.id === id)!;
const sum = (id: string) => get(id).values!.reduce((s, v) => s + v.value, 0);

describe("R17 일자리 업종·규모·고용형태", () => {
  it("업종·규모·고용형태 분포 합이 100%다", () => {
    for (const id of ["work.first_job.industry.dist", "work.firm_size.workers.dist", "work.employment_type.dist"])
      expect(Math.abs(sum(id) - 100), id).toBeLessThanOrEqual(0.3);
  });
  it("업종은 16칸이고 제조업이 가장 큰 칸 중 하나다", () => {
    const v = get("work.first_job.industry.dist").values!;
    expect(v).toHaveLength(16);
    expect([...v].sort((a, b) => b.value - a.value).slice(0, 3).map((x) => x.label)).toContain("제조업");
  });
  it("상용근로자가 대다수이고 5인 미만 일터의 임시·일용 비중이 가장 높다", () => {
    expect(get("work.employment_type.dist").values![0].value).toBeGreaterThan(70);
    const t = get("work.temp_share.by_size").values!;
    expect([...t].sort((a, b) => b.value - a.value)[0].label).toBe("5인 미만");
  });
});
