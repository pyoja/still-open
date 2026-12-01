// 마이그레이션 실행기: node --env-file=.env.local scripts/db-migrate.mjs db/migrations/001_hanmadi.sql
// DIRECT_URL로 붙는다. 같은 이름의 표가 하나라도 있으면 아무것도 바꾸지 않고 멈춘다. 접속 문자열은 출력하지 않는다.
import { readFileSync } from "node:fs";
import postgres from "postgres";

const file = process.argv[2];
const url = process.env.DIRECT_URL;
if (!file || !url) {
  console.error("사용법: node --env-file=.env.local scripts/db-migrate.mjs <sql 파일> (DIRECT_URL 필요)");
  process.exit(1);
}
const sql = postgres(url, { ssl: "require", max: 1, prepare: false });
try {
  const names = ["notes", "plays", "note_reports"];
  const found = await sql`select table_name from information_schema.tables where table_schema = 'public' and table_name in ${sql(names)}`;
  if (found.length) {
    console.error("이미 있는 표:", found.map((r) => r.table_name).join(", "), "→ 멈춤");
    process.exit(2);
  }
  await sql.begin((tx) => tx.unsafe(readFileSync(file, "utf8")));
  console.log("완료:", file);
} finally {
  await sql.end();
}
