// 9차 N2(같은 지적이 두 번째): 만남과 헤어짐이 바로 이어지지 않는다.
// 이어지지 않은 만남은 "사귀기 시작" 줄 없이 한 줄로 끝나고, 한 인생에 두 번까지만, 다음 연애 카드는 네 해 이상 뒤에 온다.
import { describe, expect, it } from "vitest";
import { lifeRun, type Life } from "./simulate";

/** 연애 카드(love_card)에는 늘 첫째 선택지(만나 본다)를 고르는 인생 */
function drive(seed: number): Life {
  const run = lifeRun(seed, { interactive: true });
  let r = run.next(undefined);
  while (!r.done) {
    const v = r.value;
    if (v.kind === "event") r = run.next(v.event.id === "love_card" ? 0 : undefined);
    else r = run.next(v.kind === "decision" ? v.default : undefined);
  }
  return r.value as Life;
}

const N = process.env.DEEP_TEST ? 1500 : 200;

describe("연애 카드 속도(9차 N2)", () => {
  it("실패한 만남 앞뒤에 모순 줄이 없고, 횟수와 간격이 지켜진다", () => {
    let misses = 0;
    for (let s = 1; s <= N; s++) {
      const life = drive(s);
      const love = life.rows.flatMap((r) => r.story.filter((l) => l.id === "love_card" || l.id === "love_miss").map((l) => ({ age: r.age, id: l.id, text: l.text })));
      const missCount = love.filter((l) => l.id === "love_miss").length;
      expect(missCount, `seed ${s}`).toBeLessThanOrEqual(2);
      misses += missCount;
      love.forEach((l, i) => {
        if (l.id !== "love_miss") return;
        // 같은 나이에 "사귀기 시작" 줄이 같이 있으면 모순
        expect(love.some((o) => o.age === l.age && o.id === "love_card" && /사귀기 시작/.test(o.text)), `seed ${s} age ${l.age}`).toBe(false);
        // 다음 연애 카드나 실패 줄은 네 해 이상 뒤
        const next = love[i + 1];
        if (next) expect(next.age - l.age, `seed ${s} age ${l.age}`).toBeGreaterThanOrEqual(4);
      });
    }
    expect(misses).toBeGreaterThan(0); // 시험이 헛돌지 않는지
  });
});
