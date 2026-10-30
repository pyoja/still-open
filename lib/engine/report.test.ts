// 엔진 결과 요약 출력 도구. 평소에는 건너뛴다: `REPORT=1 npx vitest run lib/engine/report.test.ts --silent=false`
import { describe, it } from "vitest";
import { PATHS, PATH_NAME, simulateLife, type LifeResult } from "./index";

const RUNS = 10_000;
const pct = (n: number) => `${((n / RUNS) * 100).toFixed(1)}%`;

describe.skipIf(!process.env.REPORT)("엔진 요약", () => {
  it.each(PATHS)("%s", (path) => {
    const rs: LifeResult[] = Array.from({ length: RUNS }, (_, i) => simulateLife(100_001 + i, path));
    const count = (f: (r: LifeResult) => string | null) => {
      const m = new Map<string, number>();
      for (const r of rs) {
        const k = f(r);
        if (k) m.set(k, (m.get(k) ?? 0) + 1);
      }
      return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${pct(v)}`).join(" / ");
    };
    const lifespans = rs.map((r) => r.closedYear ?? 20).sort((a, b) => a - b);
    console.log(
      `\n[${PATH_NAME[path]}] 중앙 영업기간 ${lifespans[RUNS / 2]}년, 평균 ${(lifespans.reduce((s, v) => s + v, 0) / RUNS).toFixed(1)}년\n` +
        `  결말: ${count((r) => r.ending)}\n  폐업 원인: ${count((r) => (r.closedYear === null ? null : r.cause))}\n  폐업 뒤: ${count((r) => r.aftermath)}\n` +
        `  평균 창업비용 ${(rs.reduce((s, r) => s + r.startupCost, 0) / RUNS / 1e6).toFixed(0)}백만원, 빚 있는 채 닫은 판 ${pct(rs.filter((r) => r.closedYear !== null && r.netWorthAtEnd < 0).length)}`,
    );
  });
});
