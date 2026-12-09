// 직업 다양성 측정. JOBS_MEASURE=1 일 때만 돈다(npm test에서는 건너뜀). intent/job-diversity.md의 측정값을 이것으로 냈다
import { it } from "vitest";
import { simulateLife } from "./simulate";
import { OCCS, perThousand } from "./occupation";

const N = Number(process.env.JOBS_N ?? 1500);
it.runIf(!!process.env.JOBS_MEASURE)("직업 측정", () => {
  const lives = Array.from({ length: N }, (_, i) => simulateLife(i + 1));
  const occ = new Map<string, number>();
  let three = 0, worked = 0, reach62 = 0, second60 = 0, sameContract = 0, seniorPick = 0, moves = 0;
  const stintHist = new Map<number, number>();
  for (const l of lives) {
    const stints: string[] = [];
    let prev = "";
    for (const r of l.rows) {
      const key = r.status === "job" && r.company ? "c:" + r.company : r.status === "selfemp" && r.shop ? "s:" + r.shop : "";
      if (key && key !== prev) stints.push(key);
      if (key) prev = key;
      const o = (r as unknown as { occ?: string }).occ;
      if (o && r.status === "job") occ.set(o, (occ.get(o) ?? 0) + 1);
      for (const s of r.story) { if (s.id === "senior_job") seniorPick++; if (s.id?.startsWith("job_move")) moves++; }
    }
    const n = new Set(stints).size;
    if (n > 0) worked++;
    if (n >= 3) three++;
    stintHist.set(Math.min(n, 9), (stintHist.get(Math.min(n, 9)) ?? 0) + 1);
    if (l.deathAge >= 62) {
      reach62++;
      // 주된 일자리를 떠난(정년, 은퇴, 실직) 뒤 55세 이상에 다른 일터에서 일한 사람
      const rows = l.rows;
      let mainEnd = -1;
      for (const r of rows) if (r.story.some((s) => ["teinen_retire", "teinen_rehire", "retire", "job_loss"].includes(s.id ?? "")) && r.age >= 55) { mainEnd = r.age; break; }
      const mainCo = rows.find((r) => r.age === mainEnd - 1)?.company;
      if (mainEnd > 0 && rows.some((r) => r.age >= mainEnd && r.age >= 58 && (r.status === "job" || r.status === "selfemp") && (r.company ?? r.shop) !== mainCo)) second60++;
      if (rows.some((r) => r.story.some((s) => s.id === "teinen_rehire"))) sameContract++;
    }
  }
  // 해마다 일터를 옮긴 비율(연령대별)과 고용률
  const band = (a: number) => (a < 30 ? "15-29" : a < 40 ? "30-39" : a < 50 ? "40-49" : a < 60 ? "50-59" : "60+");
  const mv = new Map<string, [number, number]>();
  const emp = new Map<string, [number, number]>();
  for (const l of lives) {
    for (let i = 0; i + 1 < l.rows.length; i++) {
      const r = l.rows[i], nx = l.rows[i + 1];
      if (r.status === "job" && r.company && nx.status !== "retired" && nx.status !== "leave") {
        const b = band(r.age); const c = mv.get(b) ?? [0, 0]; c[1]++;
        if (nx.company !== r.company || nx.status !== "job") c[0]++;
        mv.set(b, c);
      }
    }
    for (const r of l.rows) {
      const b = r.age >= 55 && r.age <= 64 ? "55-64" : r.age >= 65 && r.age <= 79 ? "65-79" : "";
      if (!b) continue;
      const c = emp.get(b) ?? [0, 0]; c[1]++; if (r.status === "job" || r.status === "selfemp") c[0]++; emp.set(b, c);
    }
  }
  console.log("연간 이동률 " + [...mv].sort().map(([k, v]) => `${k} ${(100 * v[0] / v[1]).toFixed(1)}%`).join(", "));
  console.log("고용률 " + [...emp].sort().map(([k, v]) => `${k} ${(100 * v[0] / v[1]).toFixed(1)}%`).join(", "));
  const tot = [...occ.values()].reduce((a, b) => a + b, 0);
  const srcSum = OCCS.reduce((a, d) => a + perThousand(d), 0);
  const cmp = OCCS.map((d) => ({ id: d.id, game: (1000 * (occ.get(d.id) ?? 0)) / tot, src: (1000 * perThousand(d)) / srcSum })).sort((a, b) => b.src - a.src);
  const within = cmp.filter((c) => c.game >= c.src / 2 && c.game <= c.src * 2);
  console.log(`출처의 0.5~2배 안 ${within.length}/${cmp.length}개, 그 직업들이 출처 비중의 ${within.reduce((a, c) => a + c.src, 0).toFixed(0)}/1000`);
  console.log("직업 비교(1000명당 게임/출처) " + cmp.map((c) => `${c.id} ${c.game.toFixed(1)}/${c.src.toFixed(1)}`).join(", "));
  const p = (a: number, b: number) => (100 * a / b).toFixed(1) + "%";
  console.log(`N=${N} 일한 사람 ${worked}`);
  console.log(`직업(occ) 종류 ${occ.size}: ${[...occ].sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ":" + v).join(", ")}`);
  console.log(`일터(회사+가게) 3곳 이상 ${p(three, worked)} 분포 ${[...stintHist].sort((a, b) => a[0] - b[0]).map(([k, v]) => k + "곳 " + p(v, N)).join(" ")}`);
  console.log(`62세까지 산 사람 ${reach62}: 주된 일 뒤 58세+ 다른 일터 ${p(second60, reach62)}, 정년 계약직 ${p(sameContract, reach62)}, senior_job 카드 ${seniorPick}, 이직 줄 ${moves}`);
}, 1200000);
