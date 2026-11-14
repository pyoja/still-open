import { describe, expect, it } from "vitest";
import { lifeRun } from "./simulate";

// 2026-11-13 사용자 플레이: 가게를 열자마자 폐업, 폐업 뒤 가게 선택, 가게를 하는데 회사 표기, 이혼과 집 구매와 선택이 한 해에 몰림
const STRUCT = new Set(["decision", "marry_plan"]); // 결혼 카드(2026-11-14)는 예전 결혼 결정처럼 구조 선택

describe("가게와 선택 간격", () => {
  it("가게 정합성과 한 해 한 장", () => {
    let openClose = 0, jobInShop = 0, closedAsk = 0, divHome = 0, cardPair = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const run = lifeRun(seed, { interactive: true });
      const cards: Record<number, string[]> = {};
      const st: Record<number, string[]> = {};
      for (;;) {
        const r = run.next(undefined);
        if (r.done) break;
        const s = r.value;
        if (s.kind === "event") {
          (cards[s.age] ??= []).push(s.event.id);
          (st[s.age] ??= []).push(String((s.ctx as { status?: string }).status));
        } else if (s.kind === "year") {
          const ids = s.row.story.map((l) => l.id);
          if (ids.includes("shop_open") && (ids.includes("shop_close") || ids.includes("shop_grow_end"))) openClose++;
          if (s.row.status === "selfemp" && s.row.company) jobInShop++;
          if ((ids.includes("shop_close") || ids.includes("shop_grow_end")) && (st[s.row.age] ?? []).includes("selfemp")) closedAsk++;
          if (s.row.events.includes("이혼") && s.row.events.includes("집 장만")) divHome++;
          // 진로와 전공, 졸업, 창업은 이어서 묻는 구조 선택이라 제외하고 센다
          const ev = (cards[s.row.age] ?? []).filter((id) => !/^(track|major|grad|startup|csat|retire)/.test(id) && !STRUCT.has(id));
          if (ev.length > 1) cardPair++;
        }
      }
    }
    expect(openClose).toBe(0);
    expect(jobInShop).toBe(0);
    expect(closedAsk).toBe(0);
    expect(divHome).toBe(0);
    expect(cardPair).toBe(0);
  }, 120000);
});
