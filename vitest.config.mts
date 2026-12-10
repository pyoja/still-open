import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// 2026-11-27 시험 두 묶음: 파일 19개가 전체 시간(CPU 합 2200초)의 대부분을 쓴다(대량 시뮬레이션 분포 시험).
// `npm test`(mode fast)는 이 파일들을 빼고, `npm run test:slow`(mode slow)는 이 파일들만 돌린다. 모드 없이 `npx vitest run`은 전부 돈다.
// 지문, 메아리, 가족 조건 시험은 빠른 쪽에 남겨 둔다. 엔진이나 카드를 바꿨으면 test:slow도 돌린다.
const SLOW_TESTS = [
  "run", "health", "choiceExtras", "love", "ninthPlay", "growth10k", "friendGate", "badges", "early_pool", "belong",
  "round11_pet_symptom", "petMarry", "names", "toddler_pool", "tenth8", "shopFlow", "newKinds", "sibling_posthumous", "sixth_stage1", "hard_choices",
].map((n) => `lib/life/${n}.test.ts`);

export default defineConfig(({ mode }) => ({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: {
    include: mode === "slow" ? SLOW_TESTS : ["**/*.test.{ts,tsx}"],
    exclude: mode === "fast" ? ["node_modules", ".next", ...SLOW_TESTS] : ["node_modules", ".next"],
    // 한 인생을 굴리는 시험이 이야기 줄이 늘면서 느려졌다(한 인생 약 8ms). 여러 시험을 동시에 돌려도 걸리지 않게 넉넉히 둔다.
    // 2026-11-17 npm test가 파일 16개를 동시에 돌리면 1만 명이 아닌 시험도 60초를 넘겨(belong, love 등) 5분으로 늘림
    testTimeout: 300_000,
    // 2026-11-17 깊은 시험(npm run test:deep): 대량 시뮬레이션 시험이 인원을 평소보다 크게 잡는다(DEEP_TEST)
    env: mode === "deep" ? { DEEP_TEST: "1" } : mode === "audit" ? { REPORT: "1" } : {},
  },
}));
