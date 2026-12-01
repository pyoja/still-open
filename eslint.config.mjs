import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // 우리 코드가 아닌 곳: 외부 스킬 묶음과 임시 작업 폴더
    ".agents/**",
    "_workspace/**",
  ]),
  // 경보기: 게임 계산(lib)은 화면과 분리하고 난수는 씨앗값 하나만 쓴다 (CLAUDE.md "꼭 지킬 것")
  {
    files: ["lib/**/*.{ts,tsx}"],
    ignores: ["lib/**/*.test.{ts,tsx}"], // 시험은 화면의 순수 함수를 불러 검사할 수 있다
    rules: {
      "no-restricted-imports": ["error", { patterns: [{
        group: ["@/components/*", "@/app/*", "**/components/*", "**/app/*"],
        message: "lib(게임 계산)은 화면 코드를 가져오지 않는다. 화면이 lib를 부르는 방향으로만 연결한다.",
      }] }],
      "no-restricted-properties": ["error", {
        object: "Math", property: "random",
        message: "Math.random 금지. lib/engine/rng.ts의 씨앗값 난수를 쓴다. 씨앗은 화면(components)에서 만들어 넘긴다.",
      }],
    },
  },
  // 경보기: DB 접속(lib/server, postgres)은 서버 경로 처리기(app/api)만 쓴다. 화면 코드가 가져오면 접속 문자열이 번들에 섞일 수 있다
  {
    files: ["components/**/*.{ts,tsx}", "app/**/*.tsx"],
    rules: {
      "no-restricted-imports": ["error", { paths: [{ name: "postgres", message: "DB는 app/api 경로 처리기에서만 쓴다." }], patterns: [{
        group: ["@/lib/server/*", "**/lib/server/*"],
        message: "DB는 app/api 경로 처리기에서만 쓴다. 화면은 fetch('/api/...')로 부른다.",
      }] }],
    },
  },
]);

export default eslintConfig;
