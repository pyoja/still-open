// 확률 5단계 측정: 확률이 붙은 선택지가 오면 늘 그것을 고르는 인생 1만 판. 오래 걸려 REPORT=1 일 때만 돈다.
// REPORT=1 npx vitest run lib/life/chance10k.test.ts
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lifeRun, type Life } from "./simulate";

function play(seed: number): Life {
  const run = lifeRun(seed, { interactive: true });
  let r = run.next(undefined);
  while (!r.done) {
    const v = r.value;
    if (v.kind === "event") {
      const i = v.event.options.findIndex((o) => o.pct !== undefined);
      r = run.next(i >= 0 ? i : undefined);
    } else r = run.next(v.kind === "decision" ? v.default : undefined);
  }
  return r.value;
}

describe.skipIf(!process.env.REPORT)("게임 속 확률 1만 판", () => {
  it("굴린 결과가 보인 확률과 ±1.5%p 안으로 맞는다", () => {
    const N = 10000;
    let n = 0, ok = 0, pctSum = 0, lifeWith = 0;
    const byId = new Map<string, { n: number; ok: number; pct: number }>();
    for (let s = 1; s <= N; s++) {
      const rolls = play(s).rows.flatMap((r) => r.story).filter((x) => x.roll);
      if (rolls.length > 0) lifeWith++;
      for (const x of rolls) {
        n++; pctSum += x.roll!.pct; if (x.roll!.ok) ok++;
        const k = byId.get(x.id ?? "?") ?? { n: 0, ok: 0, pct: 0 };
        k.n++; k.pct += x.roll!.pct; if (x.roll!.ok) k.ok++;
        byId.set(x.id ?? "?", k);
      }
    }
    const shown = pctSum / n, real = (ok / n) * 100;
    const out: string[] = [];
    out.push(`굴림 ${n}번(한 판 평균 ${(n / N).toFixed(2)}번, 한 번이라도 굴린 판 ${((lifeWith / N) * 100).toFixed(1)}%) · 보인 확률 평균 ${shown.toFixed(2)}% · 실제 성공 ${real.toFixed(2)}%`);
    for (const [id, k] of [...byId].sort((a, b) => b[1].n - a[1].n)) out.push(`  ${id}: ${k.n}번 · 보인 ${(k.pct / k.n).toFixed(1)}% · 실제 ${((k.ok / k.n) * 100).toFixed(1)}%`);
    if (process.env.REPORT_OUT) writeFileSync(process.env.REPORT_OUT, out.join("\n"));
    else console.log(out.join("\n"));
    expect(Math.abs(shown - real)).toBeLessThan(1.5);
  }, 1_800_000);
});
