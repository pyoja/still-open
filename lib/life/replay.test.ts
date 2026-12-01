import { describe, expect, it } from "vitest";
import { lifeTitle } from "./ending";
import { parseReplay, replayLife, replayRecorder } from "./replay";
import { lifeRun, type Answer, type Life, type Step } from "./simulate";

/** 화면처럼 굴리는 가짜 플레이어: 결정은 번갈아, 사건은 나이에 따라 고르고, 투자 방식은 30세에 한 번 바꾼다 */
function play(seed: number): { life: Life; rec: ReturnType<typeof replayRecorder> } {
  const rec = replayRecorder();
  let want: number | undefined;
  const g = lifeRun(seed, { basis: "births", interactive: true, investPick: () => { const v = want; want = undefined; rec.invest(v); return v; } });
  let ans: Answer = undefined;
  for (let n = 0; ; n++) {
    rec.answer(ans);
    const s = g.next(ans);
    if (s.done) return { life: s.value, rec };
    const st: Step = s.value;
    if (st.kind === "year" && st.row.age === 30) want = 2;
    ans = st.kind === "decision" ? n % 2 === 0 : st.kind === "event" ? (st.age + n) % 3 : undefined;
  }
}

describe("한 판 다시 굴리기", () => {
  it("적어 둔 답으로 다시 굴리면 사망 나이, 결말, 태어난 곳이 같다", () => {
    for (const seed of [11, 2024, 777777]) {
      const { life, rec } = play(seed);
      const data = parseReplay(JSON.parse(JSON.stringify(rec.data)));
      expect(data).not.toBeNull();
      const again = replayLife(seed, "births", data!);
      expect(again?.deathAge).toBe(life.deathAge);
      expect(again && lifeTitle(again).title).toBe(lifeTitle(life).title);
      expect(again?.region).toBe(life.region);
    }
  });
  it("답을 빼거나 더하면 받지 않는다", () => {
    const { rec } = play(11);
    expect(replayLife(11, "births", { ...rec.data, a: rec.data.a.slice(0, -1) })).toBeNull();
    expect(replayLife(11, "births", { ...rec.data, a: [...rec.data.a, null] })).toBeNull();
  });
  it("모양이 어긋난 값은 거른다", () => {
    expect(parseReplay(null)).toBeNull();
    expect(parseReplay({ a: [], inv: [] })).toBeNull();
    expect(parseReplay({ a: ["x"], inv: [] })).toBeNull();
    expect(parseReplay({ a: [{ i: 1, name: "가".repeat(30) }], inv: [] })).toBeNull();
    expect(parseReplay({ a: [null, true, 2, { i: 1, name: "콩이" }], inv: [[3, 1]] })).not.toBeNull();
  });
});
