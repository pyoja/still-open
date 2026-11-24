// 보정 값 찾기 도구. 평소에는 건너뛴다.
//   TUNE=1 [GR=회수율 GQ=접을확률 EARLY=1(첫해 추가 폐업 확률도 탐색) W=1·5년 가중치] npx vitest run lib/engine/tune.test.ts --silent=false
// 갈림길마다 4개 보정 값(drag, sigmaRev, sigmaMargin, liquidity)을 무작위 탐색해 3년 생존율이 정답에 가장 가까운 값을 출력하고,
// 그때 '빚이 남은 폐업' 비율(통계 survival.closure.had_debt_share)도 함께 보여 준다. 공통 값(GR, GQ)은 사람이 바꿔 가며 맞춘다.
import { describe, it } from "vitest";
import { createRng, GLOBAL_TUNED, PATHS, simulateLife, survivedThrough, TARGET_3Y, type Path, type PathParams } from "./index";
import { num } from "./data";

const N = 3000;
const global = { recovery: Number(process.env.GR ?? GLOBAL_TUNED.recovery), pQuit: Number(process.env.GQ ?? GLOBAL_TUNED.pQuit) };
const side: Record<Path, { y1: number; y5: number } | null> = {
  cafe: { y1: num("survival.cafe.1y"), y5: num("survival.cafe.5y") },
  chicken: null,
  online: { y1: num("survival.online_seller.1y"), y5: num("survival.online_seller.5y") },
  ai: { y1: num("survival.ict.1y"), y5: num("survival.ict.5y") },
  bunsik: null,
  academy: null,
};

function rates(path: Path, params: Partial<PathParams>) {
  let s1 = 0, s3 = 0, s5 = 0, closed = 0, debt = 0;
  for (let i = 1; i <= N; i++) {
    const r = simulateLife(i, path, { params, global });
    if (survivedThrough(r, 1)) s1++;
    if (survivedThrough(r, 3)) s3++;
    if (survivedThrough(r, 5)) s5++;
    if (r.closedYear !== null) {
      closed++;
      if (r.netWorthAtEnd < 0) debt++;
    }
  }
  return { y1: (s1 / N) * 100, y3: (s3 / N) * 100, y5: (s5 / N) * 100, debtShare: (debt / closed) * 100 };
}

describe.skipIf(!process.env.TUNE)("보정 탐색", () => {
  it.each<Path>([...PATHS, "bunsik", "academy"])("%s", (path) => {
    const rng = createRng(2026);
    let best: { params: Partial<PathParams>; score: number; r: ReturnType<typeof rates> } | null = null;
    for (let k = 0; k < 400; k++) {
      const params: Partial<PathParams> = { drag: rng.next() * 0.6, sigmaRev: 0.2 + rng.next() * 1.2, sigmaMargin: 0.02 + rng.next() * 0.2, liquidity: 0.05 + rng.next() * 1.2 };
      if (process.env.EARLY) params.pEarly = rng.next() * 0.35; // EARLY=1: 첫해 추가 폐업 확률도 탐색
      const r = rates(path, params);
      const t = side[path];
      const score = Math.abs(r.y3 - TARGET_3Y[path].value) + (t ? Number(process.env.W ?? 0.3) * (Math.abs(r.y1 - t.y1) + Math.abs(r.y5 - t.y5)) : 0);
      if (!best || score < best.score) best = { params, score, r };
    }
    console.log(`TUNED ${path} (GR=${global.recovery} GQ=${global.pQuit})`, JSON.stringify(best!.params), "→", JSON.stringify(best!.r), "정답 3년", TARGET_3Y[path].value, "빚 남은 폐업 통계", num("survival.closure.had_debt_share"));
  }, 600000);
});
