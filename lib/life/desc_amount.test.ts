// 2026-11-19 8차 플레이: 선택지 금액이 "통장 −X만 원" 줄과 설명 문장에 두 번 나왔다. 돈이 드는 선택지(cash)의 desc에는 금액을 쓰지 않는다.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const walk = (d: string): string[] =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".ts") && !p.endsWith(".test.ts") ? [p] : [];
  });

describe("선택지 금액 한 번만", () => {
  it("cash가 있는 선택지의 desc에 만 원이나 formatMan이 없다", () => {
    const bad: string[] = [];
    for (const f of walk("lib/life")) {
      readFileSync(f, "utf-8").split("\n").forEach((line, i) => {
        if (!/\bcash:/.test(line)) return;
        const m = line.match(/\bdesc:\s*(`[^`]*`|"[^"]*")/);
        if (m && /만 원|formatMan|억/.test(m[1])) bad.push(`${f}:${i + 1}`);
      });
    }
    expect(bad).toEqual([]);
  });
});
