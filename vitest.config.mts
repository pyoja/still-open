import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig(({ mode }) => ({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: {
    include: ["**/*.test.{ts,tsx}"],
    exclude: ["node_modules", ".next"],
    // 한 인생을 굴리는 시험이 이야기 줄이 늘면서 느려졌다(한 인생 약 8ms). 여러 시험을 동시에 돌려도 걸리지 않게 넉넉히 둔다.
    // 2026-11-17 npm test가 파일 16개를 동시에 돌리면 1만 명이 아닌 시험도 60초를 넘겨(belong, love 등) 5분으로 늘림
    testTimeout: 300_000,
    // 2026-11-17 깊은 시험(npm run test:deep): 대량 시뮬레이션 시험이 인원을 평소보다 크게 잡는다(DEEP_TEST)
    env: mode === "deep" ? { DEEP_TEST: "1" } : mode === "audit" ? { REPORT: "1" } : {},
  },
}));
