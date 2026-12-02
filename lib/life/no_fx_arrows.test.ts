// 2026-12-02 사용자: 선택지에 붙던 "행복 ↑ 역량 ↓" 같은 능력치 화살표는 다시 나오지 않게 한다(프로젝트 전체).
// 능력치 이름(체력, 행복, 마음, 역량, 관계, 건강) 뒤에 위아래 화살표가 붙는 줄을 막는다. 돈(자산, 소득)의 ▲▼와 가게 수 ▲▼는 능력치가 아니라 둔다.
// lib/cards는 옛 가게 게임의 카드 칩으로 /life 화면에 나오지 않아 뺀다. 주석과 시험 파일도 뺀다.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const walk = (d: string): string[] =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    if (statSync(p).isDirectory()) return p === join("lib", "cards") ? [] : walk(p);
    return /\.tsx?$/.test(p) && !/\.test\.tsx?$/.test(p) ? [p] : [];
  });

const STAT_ARROW = /(체력|행복|마음|역량|관계|건강|STATE_LABEL|\.label\})[^`\n]{0,40}[↑↓⬆⬇▲▼]/;

describe("능력치 화살표 금지", () => {
  it("app, components, lib에서 능력치 이름 뒤에 ↑ ↓ ▲ ▼ 가 붙지 않는다", () => {
    const bad: string[] = [];
    for (const f of ["app", "components", "lib"].flatMap(walk)) {
      readFileSync(f, "utf-8").split("\n").forEach((line, i) => {
        const t = line.trim();
        if (t.startsWith("//") || t.startsWith("*") || t.startsWith("/*")) return;
        if (STAT_ARROW.test(line)) bad.push(`${f}:${i + 1}`);
      });
    }
    expect(bad).toEqual([]);
  });
});
