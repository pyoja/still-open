// 화면 문구와 결과 화면(2026-11-17 E, intent/fourth-play-28.md): 평생 번 돈 나누기, 가족을 말로, 다닌 회사, 나이별 제목,
// 집 대출 두 선택의 차이, 정년 카드 숫자, 삶이 남긴 방 개인화, 왼쪽 "일" 칸 3줄
import { describe, expect, it } from "vitest";
import { lifeRun, simulateLife, type Answer, type Life } from "./simulate";
import { earnings, familyWords, lifetimeIncome, workplaces } from "./result";
import { lossCardFor } from "./content/job_cards";
import { homeLoanEvent, teinenEvent } from "./events";
import { roomCaption, roomItems } from "../art/lifeRoom";
import { workLines } from "../../components/life/play/pure";

const lives = Array.from({ length: 200 }, (_, i) => simulateLife(i + 1));

describe("평생 가계부", () => {
  it("평생 번 돈 나누기의 합이 전체와 같고, 근로와 가게는 일해 번 돈과 같다", () => {
    for (const l of lives) {
      const e = earnings(l);
      expect(e.work + e.shop + e.pension + e.side + e.invest).toBe(e.total);
      expect(Math.abs(e.work + e.shop - lifetimeIncome(l))).toBeLessThanOrEqual(1);
    }
    expect(lives.some((l) => earnings(l).shop > 0)).toBe(true);
    expect(lives.some((l) => earnings(l).pension > 0)).toBe(true);
    expect(lives.some((l) => earnings(l).side > 0)).toBe(true);
  });

  it("결혼, 이혼, 자녀를 0-0-0 대신 말로 쓴다", () => {
    const fake = (m: number, d: number, k: number) => ({ marriages: Array(m).fill({}), divorces: Array(d).fill({}), births: Array(k).fill({}) }) as unknown as Life;
    expect(familyWords(fake(1, 0, 2))).toBe("결혼 1번, 이혼 없음, 자녀 2명");
    expect(familyWords(fake(0, 0, 0))).toBe("결혼하지 않음, 자녀 없음");
    expect(familyWords(fake(2, 1, 0))).toBe("결혼 2번, 이혼 1번, 자녀 없음");
    for (const l of lives) expect(familyWords(l)).not.toMatch(/\d·\d/);
  });

  it("다닌 회사는 직장인으로 일한 해를 회사별로 모은다", () => {
    for (const l of lives.slice(0, 60)) {
      const w = workplaces(l);
      expect(w.reduce((a, x) => a + x.years, 0)).toBe(l.rows.filter((r) => r.status === "job" && r.company).length);
      expect(new Set(w.map((x) => x.name)).size).toBe(w.length);
    }
  });
});

describe("나이별 제목", () => {
  it("일자리를 잃은 카드 제목이 나이대에 맞다", () => {
    expect(lossCardFor(52, 1, "가나상사").event.title).toBe("쉰이 넘어 다시 일을 찾는 길");
    expect(lossCardFor(63, 1, "가나상사").event.title).toBe("예순이 넘어 다시 일을 찾는 길");
    expect(lossCardFor(71, 1, "가나상사").event.title).toBe("일흔이 넘어 다시 일을 찾는 길");
    expect(lossCardFor(80, 1, "가나상사").event.title).toBe("여든이 넘어 다시 일을 찾는 길");
  });
});

describe("집 대출 카드", () => {
  it("두 선택이 숫자로 다르다: 앞당겨 갚으면 통장과 대출이 같이 준다", () => {
    const e = homeLoanEvent(20000, 6000, 0.045);
    expect(e.options[0].cash).toBeUndefined();
    expect(e.options[1].cash).toBe(-3000);
    expect(e.options[1].desc).toContain("대출 −3,000만 원");
    expect(e.options[0].desc).toContain("그대로");
    // 통장이 비면 다른 선택(일을 더 한다)
    const poor = homeLoanEvent(20000, -100, 0.045);
    expect(poor.options[1].cash).toBeUndefined();
    expect(poor.options[1].out?.[0].kind).toBe("income");
  });

  it("한 판에서 앞당겨 갚기를 고르면 그해 대출이 기본 선택보다 적다", () => {
    const play = (seed: number, pick: number) => {
      const run = lifeRun(seed, { interactive: true });
      let ans: Answer = undefined;
      let at = -1;
      for (;;) {
        const r = run.next(ans);
        ans = undefined;
        if (r.done) return { life: r.value as Life, at };
        if (r.value.kind === "event" && r.value.event.id === "home_loan") { at = r.value.age; if (r.value.event.options[1].cash) ans = pick; else at = -2; }
      }
    };
    let checked = 0;
    for (let seed = 1; seed <= 200 && checked < 2; seed++) {
      const a = play(seed, 0);
      if (a.at < 0) continue;
      const b = play(seed, 1);
      expect(b.at).toBe(a.at);
      const ra = a.life.rows[a.at], rb = b.life.rows[b.at];
      expect(rb.loan).toBeLessThan(ra.loan);
      expect(rb.story.some((s) => s.id === "home_loan" && (s.cash ?? 0) < 0)).toBe(true);
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
  });

  it("정년 카드 선택지에 월급과 연금 숫자가 보인다", () => {
    const e = teinenEvent(400, 276, 45, 25, 0);
    expect(e.options[0].desc).toContain("400만 원");
    expect(e.options[0].desc).toContain("276만 원");
    expect(e.options[1].desc).toContain("45만 원");
    expect(teinenEvent(400, 276, 0, 6, 1).options[1].desc).toContain("노령연금이 없습니다");
  });
});

describe("삶이 남긴 방", () => {
  it("판마다 방이 달라진다(혼자 산 인생끼리도)", () => {
    const all = lives.map((l) => roomCaption(roomItems(l)));
    expect(new Set(all).size).toBeGreaterThan(all.length * 0.6);
    const alone = lives.filter((l) => l.marriages.length === 0 && l.births.length === 0).map((l) => roomCaption(roomItems(l)));
    expect(alone.length).toBeGreaterThan(5);
    expect(new Set(alone).size).toBeGreaterThan(alone.length * 0.5);
  });

  it("다닌 회사, 가게, 반려동물, 취미가 방에 들어간다", () => {
    const its = lives.map(roomItems);
    expect(its.some((x) => x.companies.length >= 2)).toBe(true);
    expect(its.some((x) => x.shops.length > 0)).toBe(true);
    expect(its.some((x) => x.pet)).toBe(true);
    expect(its.some((x) => x.hobbies.length > 0)).toBe(true);
    lives.forEach((l, i) => expect(its[i].companies.length).toBe(Math.min(4, workplaces(l).length)));
  });
});

describe("왼쪽 일 칸", () => {
  it("직장인은 3줄: 직장인, 회사, 직급 / 연봉 / 세후 월급", () => {
    const r = lives.flatMap((l) => l.rows).find((x) => x.status === "job" && x.company && x.rank && x.net)!;
    const w = workLines(r);
    expect(w).toHaveLength(3);
    expect(w[0]).toBe(`직장인, ${r.company}, ${r.rank}`);
    expect(w[1]).toMatch(/^연봉 /);
    expect(w[2]).toMatch(/^세후 월급 /);
    const shop = lives.flatMap((l) => l.rows).find((x) => x.status === "selfemp" && x.income > 0)!;
    expect(workLines(shop)[0]).toBe(`자영업, ${shop.shop}`);
  });
});
