// 개발 전용(2026-12-13): 성별, 나이별 고용률을 우리 게임 N명으로 재서 공식 값(data/work.json의 work.employment.by_sex_age)과 나란히 찍는다.
// 쓰는 법: N=10000 node scripts/employment-by-age.mjs   (고용률 = 취업 상태 / 그 나이에 살아 있는 사람. 군 복무 중인 사람은 공식 조사처럼 뺀다)
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const N = Number(process.env.N ?? 10000);
const AGES = [30, 40, 50, 60];
const WORKING = ["job", "selfemp", "leave"];
const server = await createServer({ root, configFile: false, logLevel: "error", server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true }, resolve: { alias: { "@": root } } });
try {
  const { simulateLife } = await server.ssrLoadModule("/lib/life/simulate.ts");
  const { dist } = await server.ssrLoadModule("/lib/engine/data.ts");
  const off = dist("work.employment.by_sex_age");
  const GROUP = (a) => `${a}~${a + 4}세`;
  const offOf = (sex, age) => off.find((d) => d.label === `${sex === "male" ? "남" : "여"} ${GROUP(age)}`)?.value;
  const lives = Array.from({ length: N }, (_, i) => simulateLife(i + 1));
  for (const [sex, label] of [["male", "남"], ["female", "여"]]) {
    const mine = lives.filter((l) => l.sex === sex);
    console.log(`\n## ${label} (${mine.length}명)\n`);
    console.log("| 나이 | 우리 고용률 | 공식 | 차이 | 상태 나눔 |");
    console.log("|---|---|---|---|---|");
    for (const a of AGES) {
      const rs = mine.map((l) => l.rows.find((r) => r.age === a)).filter((r) => r && r.status !== "military");
      const w = rs.filter((r) => WORKING.includes(r.status)).length / rs.length * 100;
      const by = {};
      for (const r of rs) by[r.status] = (by[r.status] ?? 0) + 1;
      const split = Object.entries(by).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${(v / rs.length * 100).toFixed(1)}`).join(", ");
      const o = offOf(sex, a);
      console.log(`| ${a}세 | ${w.toFixed(1)}% | ${o ?? ""}% | ${o === undefined ? "" : (w - o).toFixed(1) + "%p"} | ${split} |`);
    }
  }
} finally {
  await server.close();
}
