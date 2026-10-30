// 랜딩 맨 아래 "이 게임의 숫자는 진짜인가요?" 영역의 숫자. 손으로 적지 않고 데이터와 시뮬레이션에서 가져온다.
// 서버(빌드)에서만 쓴다: data/load는 파일을 읽는다.
import { loadAll } from "../../data/load";
import { PATH_NAME, PATHS, TARGET_3Y, type Path } from "../engine/params";
import { simulateLife, survivedThrough } from "../engine/simulate";

export function gradeCounts() {
  const all = loadAll().map((x) => x.datum);
  const count = { A: 0, B: 0, C: 0, D: 0 } as Record<"A" | "B" | "C" | "D", number>;
  for (const d of all) count[d.grade]++;
  return { total: all.length, ...count };
}

export interface SimRow {
  path: Path;
  name: string;
  real: number; // 통계(%)
  sim: number; // 시뮬레이션(%)
  runs: number;
}

/** 길별 3년 생존율: 통계 vs 시뮬레이션. 보정 시험과 같은 씨앗 구간(100001~)에서 굴린다. */
export function simVsReal(runs = 10_000): SimRow[] {
  return PATHS.map((path) => {
    let alive = 0;
    for (let s = 0; s < runs; s++) if (survivedThrough(simulateLife(100_001 + s, path), 3)) alive++;
    return { path, name: PATH_NAME[path], real: TARGET_3Y[path].value, sim: Math.round((alive / runs) * 1000) / 10, runs };
  });
}
