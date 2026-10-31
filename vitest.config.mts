import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: {
    include: ["**/*.test.{ts,tsx}"],
    exclude: ["node_modules", ".next"],
    // 한 인생을 굴리는 시험이 이야기 줄이 늘면서 느려졌다(한 인생 약 8ms). 여러 시험을 동시에 돌려도 걸리지 않게 넉넉히 둔다.
    testTimeout: 60_000,
  },
});
