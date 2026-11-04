import { describe, expect, it } from "vitest";
import { CHOICES, STORIES } from "./content";
import { simulateLife } from "./simulate";

const HEAVY = new Set([...STORIES, ...CHOICES].filter((d) => d.heavy).map((d) => d.id));

describe("무거운 장면의 도움 줄", () => {
  it("무거운 줄마다 전화번호가 있는 도움 줄이 붙는다", () => {
    let seen = 0;
    for (let seed = 1; seed <= 200; seed++) {
      for (const r of simulateLife(seed).rows) for (const st of r.story) {
        if (st.id && HEAVY.has(st.id)) { seen++; expect(st.help).toMatch(/\d{3}/); }
        if (st.id === "debt_relief") expect(st.help).toContain("1397");
      }
    }
    expect(seen).toBeGreaterThan(10);
  });
});
