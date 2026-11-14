// 조연 이름 게이트(2026-11-13): 처음 만나는 줄이 나오기 전에는 {친구} 같은 조연 이름이 나오지 않는다.
import { describe, expect, it } from "vitest";
import { CAST_MEM, CAST_ROLES } from "./content/cast";
import { STORIES } from "./content";
import { simulateLife } from "./simulate";

const BY_ID = new Map(STORIES.map((d) => [d.id, d]));
const N = 1500;

describe("조연 이름 게이트", () => {
  it("조연 이름이 처음 나오는 줄은 늘 그 사람을 처음 만나는 줄이다(시드 1~1500)", () => {
    const bad: string[] = [];
    for (let seed = 1; seed <= N; seed++) {
      const life = simulateLife(seed);
      const met = new Set<string>();
      for (const r of life.rows)
        for (const line of r.story) {
          const d = line.id ? BY_ID.get(line.id) : undefined;
          if (!d || line.variant === undefined) continue;
          const tpl = d.variants[line.variant];
          for (const role of CAST_ROLES) {
            if (!tpl.includes(`{${role}}`)) continue;
            const mem = CAST_MEM[role];
            if (!mem || met.has(mem) || role === "반려") continue; // 반려동물은 이야기가 아니라 선택 카드(petEvent)로 들인다(2026-11-14)
            const intro = !!d.sets?.includes(mem) || !!d.vsets?.[line.variant]?.includes(mem);
            if (!intro) bad.push(`seed ${seed} ${r.age}세 ${d.id} ${role}`);
            met.add(mem);
          }
        }
    }
    expect(bad.slice(0, 10)).toEqual([]);
  }, 600000);
});
