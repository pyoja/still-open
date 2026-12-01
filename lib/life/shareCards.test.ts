import { describe, expect, it } from "vitest";
import { BufferPainter } from "../art/painter";
import { sameDay } from "./cohort";
import { birthFacts } from "./facts";
import { randomName } from "./names";
import { narrate, type LogLine } from "./narrate";
import { simulateLife } from "./simulate";
import {
  ART_SIZE, buildCard, CARD_H, CARD_KINDS, CARD_W, cardAlt, fourScenes, graphPoint, happySeries, HAPPY_DEFINITION, paintArt, peerRows,
  pickHighlights, STORY_H, storyOps, textWidth, wrapText, type ShareInput,
} from "./shareCards";

function input(seed: number): ShareInput {
  const life = simulateLife(seed);
  const facts = birthFacts(seed, "births");
  const log: LogLine[] = [];
  let prev = null, hadJob = false;
  for (const row of life.rows) {
    log.push(...narrate(prev, row, hadJob));
    if (row.status === "job" || row.status === "selfemp") hadJob = true;
    prev = row;
  }
  return { life, log, name: randomName(seed, life.sex), facts, seed, basis: "births", peers: sameDay(seed), siteUrl: "https://example.kr" };
}
const SEEDS = [11, 4242, 987654, 31337, 1_500_000_001];

describe("글 줄바꿈", () => {
  it("폭을 넘지 않고 줄 수 제한 시 …로 줄인다", () => {
    const s = "첫 일자리를 얻었습니다. 월 280만 원이라는 아주 긴 문장이 이어집니다 그래서 여러 줄이 됩니다";
    for (const l of wrapText(s, 30, 400)) expect(textWidth(l, 30)).toBeLessThanOrEqual(400);
    const cut = wrapText(s, 30, 400, 2);
    expect(cut).toHaveLength(2);
    expect(cut[1].endsWith("…")).toBe(true);
    expect(wrapText("", 30, 400)).toEqual([]);
    expect(wrapText("가".repeat(40), 30, 300).every((l) => textWidth(l, 30) <= 300)).toBe(true);
  });
});

describe("카드 데이터", () => {
  it("행복 그래프: 행복·관계의 평균, 해마다 한 점, 최고·최저가 맞다", () => {
    const { life } = input(4242);
    const d = happySeries(life);
    expect(d.series).toHaveLength(life.rows.length);
    life.rows.forEach((r, i) => expect(d.series[i].v).toBe(Math.round((r.state.mind + r.state.bond) / 2)));
    expect(d.peak.v).toBe(Math.max(...d.series.map((s) => s.v)));
    expect(d.low.v).toBe(Math.min(...d.series.map((s) => s.v)));
    expect(HAPPY_DEFINITION).toContain("행복");
  });
  it("그래프 좌표는 상자 안에 있다", () => {
    const box = { x: 100, y: 200, w: 800, h: 500 };
    expect(graphPoint(0, 0, 80, box)).toEqual([100, 700]);
    expect(graphPoint(80, 100, 80, box)).toEqual([900, 200]);
    const [x, y] = graphPoint(40, 250, 80, box); // 범위 밖 점수는 막는다
    expect([x, y]).toEqual([500, 200]);
    expect(graphPoint(0, 50, 0, box)[0]).toBe(100);
  });
  it("같은 날 순위: 다섯 명, 오래 산 순, 내가 한 명", () => {
    for (const seed of SEEDS) {
      const rows = peerRows(input(seed));
      expect(rows).toHaveLength(5);
      expect(rows.map((r) => r.rank)).toEqual([1, 2, 3, 4, 5]);
      expect(rows.filter((r) => r.me)).toHaveLength(1);
      for (let i = 1; i < 5; i++) expect(rows[i - 1].deathAge).toBeGreaterThanOrEqual(rows[i].deathAge);
    }
  });
  it("중요한 줄: 6개 이하, 나이 순, 한 나이에 하나, 쓸모 없는 줄보다 큰 사건이 먼저", () => {
    const log: LogLine[] = [
      { age: 6, text: "초등학교에 입학합니다.", tone: "plain" },
      { age: 30, text: "결혼했습니다.", tone: "good" },
      { age: 30, text: "가게 문을 닫았습니다.", tone: "bad" },
      { age: 40, text: "일자리를 잃고 구직 중입니다.", tone: "bad" },
      { age: 50, text: "평범한 하루.", tone: "plain" },
    ];
    const top = pickHighlights(log, 3);
    expect(top.map((l) => l.age)).toEqual([6, 30, 40]);
    expect(top[1].text).toContain("닫았");
    expect(top.map((l) => l.age)).not.toContain(50);
    expect(pickHighlights(log, 99).length).toBeLessThanOrEqual(4);
    for (const seed of SEEDS) {
      const h = pickHighlights(input(seed).log, 6, 1);
      expect(h.length).toBeLessThanOrEqual(6);
      expect(new Set(h.map((l) => l.age)).size).toBe(h.length);
      expect(h.map((l) => l.age)).toEqual([...h.map((l) => l.age)].sort((a, b) => a - b));
    }
  });
  it("네 컷: 태어난 날로 시작해 마지막(사망 나이)으로 끝난다", () => {
    for (const seed of SEEDS) {
      const inp = input(seed);
      const f = fourScenes(inp);
      expect(f).toHaveLength(4);
      expect(f[0].age).toBe(0);
      expect(f[3].age).toBe(inp.life.deathAge);
      expect(f[0].caption).toContain("태어났습니다");
      f.forEach((s) => expect(s.caption.length).toBeGreaterThan(0));
    }
  });
});

describe("카드 5종 배치", () => {
  it.each(SEEDS)("씨앗 %i: 모든 글자와 그림이 1080×1350 안에 있고 같은 입력이면 같다", (seed) => {
    const inp = input(seed);
    for (const kind of CARD_KINDS) {
      const ops = buildCard(kind, inp);
      expect(JSON.stringify(buildCard(kind, inp))).toBe(JSON.stringify(ops));
      for (const o of ops) {
        if (o.t === "rect" || o.t === "art") {
          expect(o.x, kind).toBeGreaterThanOrEqual(-1);
          expect(o.y, kind).toBeGreaterThanOrEqual(0);
          expect(o.x + o.w, kind).toBeLessThanOrEqual(CARD_W + 1);
          expect(o.y + o.h, kind).toBeLessThanOrEqual(CARD_H + 1);
        } else if (o.t === "text") {
          const w = textWidth(o.s, o.size);
          const left = o.align === "center" ? o.x - w / 2 : o.align === "right" ? o.x - w : o.x;
          expect(left, `${kind}: ${o.s}`).toBeGreaterThanOrEqual(0);
          expect(left + w, `${kind}: ${o.s}`).toBeLessThanOrEqual(CARD_W);
          expect(o.y + o.size, `${kind}: ${o.s}`).toBeLessThanOrEqual(CARD_H);
        }
      }
      const texts = ops.filter((o) => o.t === "text").map((o) => (o as { s: string }).s).join(" ");
      expect(texts).toContain("태어나 보니 한국");
      expect(texts).toContain("https://example.kr");
      expect(texts).not.toContain("게임이며"); // 9차 N8: 공유 이미지에는 면책 줄을 넣지 않는다(결과 화면 맨 아래에는 있다)
      expect(cardAlt(kind, inp).length).toBeGreaterThan(10);
    }
  });
  it.each(SEEDS)("씨앗 %i: 모든 카드에 출발선 → 도착선 → 희귀도 줄이 있고 다른 글자와 겹치지 않는다", (seed) => {
    const inp = input(seed);
    for (const kind of CARD_KINDS) {
      const ops = buildCard(kind, inp);
      const hook = ops.filter((o) => o.t === "text" && (o.y === 1172 || o.y === 1202));
      expect(hook, kind).toHaveLength(2);
      expect(hook.map((o) => (o as { s: string }).s).join(" "), kind).toMatch(/집에서 태어나 → .+ → 이 결말은 게임 속 100판 중/);
      for (const o of ops) {
        if (hook.includes(o) || ((o.t === "rect" || o.t === "art") && o.w >= CARD_W)) continue;
        const top = o.t === "text" ? o.y : o.t === "rect" || o.t === "art" ? o.y : o.t === "dot" ? o.y - o.r : Math.min(...o.pts.map((p) => p[1]));
        const bottom = o.t === "text" ? o.y + o.size : o.t === "rect" || o.t === "art" ? o.y + o.h : o.t === "dot" ? o.y + o.r : Math.max(...o.pts.map((p) => p[1]));
        expect(bottom <= 1166 || top >= 1232, `${kind}: ${JSON.stringify(o).slice(0, 80)}`).toBe(true);
      }
    }
  });
  it("한마디 카드: 태어난 해와 동네, 인생 제목이 들어간다", () => {
    const inp = input(4242);
    const texts = buildCard("quote", inp).flatMap((o) => (o.t === "text" ? [o.s] : [])).join(" ");
    expect(texts).toContain(`2026년 ${inp.facts.region}에서`);
    expect(texts).toContain("첫울음으로 시작된 일생이었습니다.");
    expect(texts).not.toContain("단 한 번뿐인");
    expect(texts).toMatch(/최종 학력 (고졸|전문대 졸업|(SKY|인서울|수도권|지방대) (학사|석사|박사))/);
  });
  it("행복 그래프 카드: 정의 한 줄이 있다", () => {
    const texts = buildCard("happy", input(4242)).flatMap((o) => (o.t === "text" ? [o.s] : [])).join(" ");
    expect(texts).toContain(HAPPY_DEFINITION);
  });
  it("도트 그림은 빈틈없이 그려진다(장면 160×90, 얼굴 32×32)", () => {
    const inp = input(4242);
    const arts = new Map<string, import("./shareCards").ArtSpec>();
    for (const kind of CARD_KINDS) for (const o of buildCard(kind, inp)) if (o.t === "art") arts.set(JSON.stringify(o.art), o.art);
    expect(arts.size).toBeGreaterThan(5);
    for (const a of arts.values()) {
      const { w, h } = ART_SIZE[a.k];
      const p = new BufferPainter(w, h);
      paintArt(p, a);
      if (a.k === "stage") for (let i = 3; i < p.data.length; i += 4) expect(p.data[i]).toBe(255);
      else expect([...p.data].some((v) => v !== 0)).toBe(true);
    }
  });
});

describe("9:16 스토리 카드", () => {
  it("1080×1920 안에 4:5 카드를 가운데로 옮겨 담는다", () => {
    expect(STORY_H / CARD_W).toBeCloseTo(16 / 9, 5);
    for (const kind of CARD_KINDS) {
      const ops = buildCard(kind, input(4242));
      const st = storyOps(ops);
      expect(st).toHaveLength(ops.length + 1);
      expect(st[0]).toMatchObject({ t: "rect", x: 0, y: 0, w: CARD_W, h: STORY_H });
      const dy = (STORY_H - CARD_H) / 2;
      ops.forEach((o, i) => {
        const s = st[i + 1];
        if (o.t === "line" && s.t === "line") expect(s.pts.map((p) => p[1])).toEqual(o.pts.map((p) => p[1] + dy));
        else expect((s as { y: number }).y, kind).toBe((o as { y: number }).y + dy);
      });
      for (const o of st) {
        const bottom = o.t === "text" ? o.y + o.size : o.t === "rect" || o.t === "art" ? o.y + o.h : o.t === "dot" ? o.y + o.r : Math.max(...o.pts.map((p) => p[1]));
        expect(bottom, kind).toBeLessThanOrEqual(STORY_H);
      }
    }
  });
});
