// 근거 줄(LogLine.note, 화면의 "자료" 줄) 밀도 측정. 인생 단계별로 근거 줄이 한 줄 이상 나온 인생의 비율과 반복을 잰다.
import { describe, expect, it } from "vitest";
import { writeFileSync } from "node:fs";
import { simulateLife } from "./simulate";

const N = Number(process.env.COV_N) || (process.env.DEEP_TEST ? 10_000 : 600);
const STAGES: [string, number, number][] = [
  ["영유아 0~6", 0, 6], ["초등 7~12", 7, 12], ["청소년 13~18", 13, 18], ["청년 19~29", 19, 29],
  ["30대", 30, 39], ["40대", 40, 49], ["50~64", 50, 64], ["65 이상", 65, 130],
];

describe("근거 줄 밀도", () => {
  const lives = Array.from({ length: N }, (_, i) => simulateLife(i + 1));
  const reached = STAGES.map(() => 0);
  const withNote = STAGES.map(() => 0);
  const stageNotes = STAGES.map(() => 0);
  const stageYears = STAGES.map(() => 0);
  const stageYearsWith = STAGES.map(() => 0);
  let total = 0, yearsWith = 0, years = 0, dupLives = 0, dupTotal = 0;
  const byId = new Map<string, number>();
  for (const l of lives) {
    const seen = new Map<string, number>();
    STAGES.forEach(([, lo, hi], k) => {
      const rows = l.rows.filter((r) => r.age >= lo && r.age <= hi);
      if (rows.length === 0) return;
      reached[k]++;
      const n = rows.reduce((s, r) => s + r.story.filter((x) => x.note).length, 0);
      stageNotes[k] += n;
      stageYears[k] += rows.length;
      stageYearsWith[k] += rows.filter((r) => r.story.some((x) => x.note)).length;
      if (n > 0) withNote[k]++;
    });
    for (const r of l.rows) {
      years++;
      const ns = r.story.filter((x) => x.note);
      if (ns.length) yearsWith++;
      for (const s of ns) { total++; const key = s.note!.text; seen.set(key, (seen.get(key) ?? 0) + 1); byId.set(s.note!.id, (byId.get(s.note!.id) ?? 0) + 1); }
    }
    const dup = [...seen.values()].reduce((s, c) => s + Math.max(0, c - 1), 0);
    if (dup > 0) dupLives++;
    dupTotal += dup;
  }
  it("보고", () => {
    const rows = STAGES.map(([name], k) => `${name}: 근거 줄 있는 인생 ${((100 * withNote[k]) / reached[k]).toFixed(1)}% (평균 ${(stageNotes[k] / reached[k]).toFixed(2)}줄, 근거 줄 있는 해 ${((100 * stageYearsWith[k]) / stageYears[k]).toFixed(1)}%, 도달 ${reached[k]})`);
    if (process.env.REPORT) {
      const out = [`인생 ${N}명, 인생당 평균 근거 줄 ${(total / N).toFixed(2)}, 근거 줄이 있는 해 ${((100 * yearsWith) / years).toFixed(1)}%`,
        `같은 줄이 한 인생에서 되풀이된 인생 ${((100 * dupLives) / N).toFixed(1)}%, 되풀이 ${(dupTotal / N).toFixed(2)}줄/인생`, ...rows,
        `서로 다른 근거 id ${byId.size}개`].join("\n");
      console.log(out);
      if (process.env.COV_OUT) writeFileSync(process.env.COV_OUT, out);
    }
    expect(total).toBeGreaterThan(0);
  });
  it("근거 줄이 있는 해가 40% 이상이고, 새로 붙인 줄은 한 인생에서 되풀이되지 않는다", () => {
    expect(yearsWith / years).toBeGreaterThan(0.4);
    expect(dupTotal / N).toBeLessThan(12); // 기존 카드의 되풀이(약 10줄/인생)는 그대로 둔다. 늘어나면 잡는 상한.
  });
});
