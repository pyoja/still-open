import { describe, expect, it } from "vitest";
import { createRng } from "../engine/rng";
import { dist } from "../engine/data";
import { causeLabel, causePhrase, causeShare, deathLines } from "./cause";
import { simulateLife } from "./simulate";

const BANNED = /자살|극단적|목숨을 끊|스스로 세상|투신|목을 매/;
const GROUPS = ["age_0", "age_1_9", "age_10_19", "age_20_29", "age_30_39", "age_40_49", "age_50_59", "age_60_69", "age_70_79", "age_80_84", "age_85_89", "age_90_plus"];
const labels = (() => {
  const out = new Set<string>();
  for (const sex of ["male", "female"]) for (const g of GROUPS) for (const d of dist(`death.cause.${sex}.${g}`)) out.add(d.label);
  return [...out];
})();

describe("사인 문구 표", () => {
  it("읽히는 말과 조사", () => {
    expect(causePhrase("운수사고", 30)).toBe("교통사고로");
    expect(causePhrase("폐렴", 80)).toBe("폐렴으로");
    expect(causePhrase("암", 50)).toBe("암으로");
    expect(causePhrase("코로나19", 80)).toBe("코로나19로");
    expect(causeLabel("원인 미상의 증상", 25)).toBe("갑작스러운 몸의 이상");
    expect(causeLabel("원인 미상의 증상", 85)).toBe("노환");
    expect(causeLabel("", 40)).toBe("");
  });
  it("데이터의 모든 사인 이름이 표에 있고 금지어가 없다", () => {
    expect(labels.length).toBeGreaterThan(20);
    for (const l of labels) {
      for (const age of [5, 30, 80]) {
        const n = causeLabel(l, age);
        expect(n, l).not.toBe(l === "노환" ? "" : "그 밖의 원인");
        expect(n.length, l).toBeGreaterThan(0);
        expect(causePhrase(l, age)).toMatch(/로$/);
        expect(n + causePhrase(l, age)).not.toMatch(BANNED);
      }
    }
  });
});

describe("마지막 장면", () => {
  it("모든 사인과 나이에서 두 줄이 나오고 숫자와 금지어가 없다", () => {
    const seen = new Set<string>();
    for (const l of [...labels, "노환"]) for (const age of [3, 12, 30, 60, 85]) for (let s = 1; s <= 12; s++) {
      const [a, b] = deathLines(l, age, createRng(s));
      for (const t of [a, b]) { expect(t.length).toBeGreaterThan(10); expect(t).not.toMatch(/[0-9]/); expect(t).not.toMatch(BANNED); seen.add(t); }
    }
    expect(seen.size).toBeGreaterThan(60);
  });
  it("같은 종류에 전조 문장 변형이 3개 이상", () => {
    const a = new Set<string>();
    for (let s = 1; s <= 80; s++) a.add(deathLines("암", 60, createRng(s))[0]);
    expect(a.size).toBeGreaterThanOrEqual(3);
  });
});

describe("시드 1~300 인생", () => {
  const lives = Array.from({ length: 300 }, (_, i) => simulateLife(i + 1));
  // 2026-11-14 죽음의 전조: 오래 앓는 사인을 1~2년 미리 굴리면서 사망 나이 줄기가 바뀌었다(이전 40198656). 분포는 calibration.test.ts가 지킨다
  // 2026-11-17 4차 플레이(정년과 연금, 연애 카드, 체력이 사망 위험에 주는 효과)로 사망 나이 줄기가 바뀌어 갱신(이전 5e63868d)
  // 2026-12-08 가족 깊이 M(아이 인생 기록과 이정표 줄, 꿈 카드와 아이 결혼 카드 강제, 형제 카드와 줄)로 인생 줄기가 바뀌어 갱신(이전 31881c2f)
  // 2026-12-11 사인 대조(80세 이상 나누기, 진단 앞당김 보정)로 사망 나이 줄기가 바뀌어 갱신(이전 a7423012)
  // 2026-12-17 이야기 흐름 고치기(전역 해 결정 창 없음, 결혼 한 해 미룸, 복학 해, 출산 겹침 비킴)로 인생 줄기가 바뀌어 갱신(이전 6469c5ac)
  // 2026-12-18 입대 전날 이야기를 입대 바로 전 해로 옮겨(전역 해에 나오던 것 수정) 이야기 뽑기와 마음, 관계 변화가 달라져 갱신(이전 4179f50c)
  it("사망 나이 지문이 기준과 같다(기준 해시 6356ceef)", () => {
    let h = 2166136261;
    for (const l of lives) { const t = `${l.deathAge},`; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0; }
    expect(h.toString(16)).toBe("6356ceef");
  });
  it("모든 죽음에 읽히는 사인과 마지막 장면이 있고 금지어가 없다", () => {
    for (const l of lives) {
      expect(l.cause.length).toBeGreaterThan(0);
      expect(causeLabel(l.cause, l.deathAge).length).toBeGreaterThan(0);
      expect(l.deathLines).toHaveLength(2);
      expect(l.deathLines.join(" ") + l.cause).not.toMatch(BANNED);
    }
  });
  it("전조는 죽는 해 장면에만 있고 인생 줄(rows)에는 죽은 해가 없다", () => {
    for (const l of lives) expect(l.rows.every((r) => r.age < l.deathAge)).toBe(true);
  });
});

describe("사망 기록의 사인의 몫", () => {
  it("나이대와 성별, 사인 이름, 몫이 한 줄로 나오고 출처 id가 있다", async () => {
    const { causeShare } = await import("./cause");
    const a = causeShare("암", "male", 75)!;
    expect(a.id).toBe("death.cause.male.age_70_79");
    expect(a.text).toMatch(/^70대 남성 사망 가운데 암은 약 \d+%입니다$/);
    expect(causeShare("원인 미상의 증상", "male", 45)!.text).toMatch(/^40대 남성 사망 가운데 원인을 특정하지 못한 죽음은 /);
    expect(causeShare("없는 사인", "male", 50)).toBeNull();
  });
  it("시드 1~300 모든 죽음에 몫 줄이 있고 금지어가 없다", () => {
    for (let s = 1; s <= 300; s++) {
      const l = simulateLife(s);
      const c = causeShare(l.cause, l.sex, l.deathAge);
      expect(c, `${s} ${l.cause}`).not.toBeNull();
      expect(c!.text).not.toMatch(BANNED);
    }
  });
});
