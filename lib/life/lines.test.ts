// 한 해 줄 수와 줄마다 내려가는 효과 칩(StoryLine.fx) 시험
import { describe, expect, it } from "vitest";
import { STORIES } from "./content";
import { lineFx, simulateLife, type Life } from "./simulate";

const lives: Life[] = Array.from({ length: 600 }, (_, i) => simulateLife(i + 1));
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
// 2026-11-05: 해마다 붙던 "자라며 달라진 것" 줄을 사용자 요청으로 지워 기준을 한 줄 낮췄다(평균 2.5줄)
const BANDS: [string, number, number, number][] = [["0~5세", 0, 5, 2.5], ["6~12세", 6, 12, 2.5], ["13~18세", 13, 18, 2.5], ["19~59세", 19, 59, 2.5], ["60세+", 60, 120, 2.5]];

describe("한 해 줄 수", () => {
  it("나이대별 평균 줄 수가 목표 아래로 내려가지 않는다", () => {
    for (const [name, lo, hi, min] of BANDS) {
      const n = lives.flatMap((l) => l.rows.filter((r) => r.age >= lo && r.age <= hi).map((r) => r.story.length));
      console.log(`${name}: 평균 ${mean(n).toFixed(2)}줄 · 최소 ${Math.min(...n)} · 최대 ${Math.max(...n)}`);
      expect(mean(n), name).toBeGreaterThanOrEqual(min);
    }
  });
  it("모든 줄에 id가 있다", () => {
    for (const l of lives) for (const r of l.rows) for (const x of r.story) if (!x.id && !x.text.includes("열었습니다") && !x.text.includes("끝났습니다") && !x.text.includes("닫았습니다")) throw new Error(`id 없음: ${x.text}`);
  });
});

describe("StoryLine.fx", () => {
  it("lineFx는 0을 빼고, 비면 생략한다", () => {
    expect(lineFx({ health: 0, mind: -2 })).toEqual({ mind: -2 });
    expect(lineFx({ health: 0 })).toBeUndefined();
    expect(lineFx({})).toBeUndefined();
    expect(lineFx(undefined)).toBeUndefined();
  });
  it("이야기 줄의 fx는 콘텐츠 정의의 효과와 같고, 0이나 빈 객체가 없다", () => {
    const byId = new Map(STORIES.map((d) => [d.id, d]));
    let withFx = 0;
    let total = 0;
    for (const l of lives) for (const r of l.rows) for (const x of r.story) {
      if (x.fx) {
        withFx++;
        expect(Object.keys(x.fx).length).toBeGreaterThan(0);
        for (const v of Object.values(x.fx)) expect(v).not.toBe(0);
      }
      if (x.variant === undefined || !x.id || x.id.startsWith("km_")) continue; // km_: 아이 이정표 줄은 이야기 정의가 아니라 kidlife가 만든다(2026-12-08)
      total++;
      // 칩은 정의 효과의 2배(D13)에서 80 넘는 오름을 줄인(D14) 실제 변화다: 방향은 같고 크기는 2배 이하
      const def = lineFx(((d) => (d.vfx ? d.vfx[x.variant!] : d.fx))(byId.get(x.id)!)) ?? {};
      for (const k of Object.keys(x.fx ?? {}) as (keyof typeof def)[]) {
        expect(Math.sign(x.fx![k]!), x.id).toBe(Math.sign(def[k] ?? 0));
        expect(Math.abs(x.fx![k]!), x.id).toBeLessThanOrEqual(Math.abs(def[k]!) * 2);
      }
    }
    console.log(`이야기 줄 ${total}개 중 fx 있는 줄(전체 줄 기준) ${withFx}개`);
    expect(withFx).toBeGreaterThan(0);
  });
  it("첫 해 상태는 시작 상태에 그 해 줄 효과(+드리프트)가 더해진 값 근처다", () => {
    // 정확한 드리프트는 events.ts 소관이라, 줄 효과 합이 상태 변화 방향과 크게 어긋나지 않는지만 본다
    let agree = 0;
    let n = 0;
    for (const l of lives) for (let i = 1; i < l.rows.length; i++) {
      const sum = l.rows[i].story.reduce((s, x) => s + Object.values(x.fx ?? {}).reduce((a, b) => a + b, 0), 0);
      const d = (Object.keys(l.rows[i].state) as (keyof typeof l.rows[0]["state"])[]).reduce((s, k) => s + l.rows[i].state[k] - l.rows[i - 1].state[k], 0);
      if (Math.abs(sum) >= 8) { n++; if (Math.sign(sum) === Math.sign(d)) agree++; }
    }
    expect(agree / n).toBeGreaterThan(0.8);
  });
});
