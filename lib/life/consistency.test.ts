// 이야기 개편 1단계: 한 인생 안에서 앞뒤가 어긋나는 줄이 없는지 1만 명으로 확인한다.
import { describe, expect, it } from "vitest";
import { narrate } from "./narrate";
import { simulateLife } from "./simulate";

const N = 10000;
describe("인생 기록 모순 없음(1만 명)", () => {
  it("대학 입학 두 번, 같은 사람 두 번 별세, 아이 없는 아이 줄, 은퇴 뒤 일터 줄이 없다", () => {
    const bad: string[] = [];
    for (let s = 1; s <= N; s++) {
      const l = simulateLife(s);
      let entered = 0;
      const shock = new Map<string, number>();
      l.rows.forEach((r, i) => {
        const prev = i ? l.rows[i - 1] : null;
        const hadJob = l.rows.slice(0, i).some((x) => x.status === "job");
        for (const ln of narrate(prev, r, hadJob)) {
          const t = ln.text;
          if (t === "대학에 입학했습니다.") entered++;
          if (/돌아가셨습니다|세상을 떠났습니다|연락이 왔습니다|다시 만났습니다|마주쳤습니다/.test(t) && r.story.some((x) => x.id?.startsWith("shock_"))) {
            shock.set(t, (shock.get(t) ?? 0) + 1);
          }
          if (r.children === 0 && r.age >= 20 && /자녀 소식|자녀가 짐|아이들 투정|조카 아닌 아이들/.test(t)) bad.push(`${s}:${r.age} 아이없음 ${t.slice(0, 30)}`);
          if (r.status === "retired" && /출근길 핫팩|퇴근 후 식탁|퇴근길에 혼자|퇴근 후 강변|야근한 날엔/.test(t)) bad.push(`${s}:${r.age} 은퇴일터 ${t.slice(0, 30)}`);
        }
      });
      if (entered > 1) bad.push(`${s} 대학입학 ${entered}번`);
      for (const [t, c] of shock) if (c > 1) bad.push(`${s} 충격 반복 ${t.slice(0, 30)}`);
    }
    expect(bad.slice(0, 10)).toEqual([]);
  }, 900000);
});
