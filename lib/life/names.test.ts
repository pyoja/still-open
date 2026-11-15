import { describe, expect, it } from "vitest";
import { BIG_COMPANIES, bigCompanyName } from "./companies";
import { birthFacts, introText } from "./facts";
import { simulateLife } from "./simulate";

/** 형제가 아닌 일반 호칭("마을 형과 누나들", "독서실 총무 형")이라 이름이 필요 없는 줄 */
const GENERIC = new Set(["s15_rural_commute", "s16_night_study"]);
const SEEDS = Array.from({ length: 400 }, (_, i) => i * 37 + 5);

describe("형제자매 이름과 0세 첫 소개", () => {
  it("출생 신고서의 형제는 모두 이름이 있고 서로, 나와 겹치지 않으며 같은 씨앗값이면 같다", () => {
    for (const seed of SEEDS) {
      const f = birthFacts(seed);
      const names = f.older.map((o) => o.name);
      for (const n of names) expect(n).toMatch(/^[가-힣]{2}$/);
      expect(new Set(names).size).toBe(names.length);
      expect(birthFacts(seed).older).toEqual(f.older);
      if (f.older.length > 0) expect(f.older[0].name).toBe(f.family.elderName); // 바로 위 형제자매 = 엔진이 부르는 이름
      expect(f.family.youngerName).not.toBe(f.family.elderName);
    }
  });

  it("인생 기록 0세 맨 첫 줄이 소개이고 출생 신고서와 숫자, 이름이 일치한다", () => {
    for (const seed of SEEDS) {
      const f = birthFacts(seed);
      const row0 = simulateLife(seed).rows[0];
      if (!row0) continue; // 0세에 숨지면 기록 줄이 없다
      const first = row0.story[0];
      expect(first.id).toBe("intro");
      expect(first.text.startsWith(introText({ month: f.month, region: f.region, quintile: f.quintile, sex: f.sex, older: [] }))).toBe(true);
      expect(first.text).toContain(`${f.month}월, ${f.region}`);
      for (const o of f.older) expect(first.text).toContain(`${o.age}세 ${o.term} ${o.name}`);
      expect(f.older.length === 0 ? !first.text.includes("위로") : first.text.includes("위로")).toBe(true);
    }
  });

  it("소개 줄은 한 인생에 한 번뿐이다", () => {
    const l = simulateLife(SEEDS[3]);
    expect(l.rows.flatMap((r) => r.story).filter((s) => s.id === "intro")).toHaveLength(1);
  });

  it("소개 문장 예: 위로 형제 둘, 조사가 받침에 맞다", () => {
    const t = introText({ month: 7, region: "경기 화성시", quintile: 4, sex: "female", older: [{ age: 2, sex: "male", term: "오빠", name: "도윤" }, { age: 5, sex: "female", term: "언니", name: "서연" }] });
    expect(t).toBe("2026년 7월, 경기 화성시 상위 20~40% 가정에서 여자아이로 태어났습니다. 위로 5세 언니 서연과 2세 오빠 도윤이 있습니다.");
  });

  it("이야기 줄에 이름 없는 형제 호칭이 0줄이다", () => {
    const bare = /(?<![가-힣])(언니|오빠|누나|남동생|여동생|형(?=[이은을과와의도만]?(?![가-힣])))/g;
    const bad: string[] = [];
    for (const seed of SEEDS) {
      const l = simulateLife(seed);
      const names = [l.family.elderName, l.family.youngerName];
      for (const r of l.rows) for (const s of r.story) {
        if (s.id === "intro" || GENERIC.has(s.id ?? "")) continue;
        for (const m of s.text.matchAll(bare)) {
          const after = s.text.slice((m.index ?? 0) + m[0].length);
          if (!names.some((n) => after.startsWith(" " + n))) bad.push(`${seed} ${s.id}: ${s.text}`);
        }
      }
    }
    expect([...new Set(bad.map((b) => b.split(": ")[0].replace(/^\d+ /, "")))]).toEqual([]);
  });
});

describe("대기업 패러디 이름 67개", () => {
  it("67개이고 중복이 없다", () => {
    expect(BIG_COMPANIES).toHaveLength(67);
    expect(new Set(BIG_COMPANIES).size).toBe(67);
  });
  it("업종별 풀을 합치면 67개가 모두 쓰이고, 같은 씨앗값이면 같은 이름이다", () => {
    const INDS = ["제조업", "정보통신업", "금융 및 보험업", "도매 및 소매업", "건설업", "운수 및 창고업", "숙박 및 음식점업", "전문 과학 및 기술 서비스업"];
    const used = new Set<string>();
    for (const ind of INDS) for (let s = 0; s < 3000; s++) used.add(bigCompanyName(s, ind)!);
    expect([...BIG_COMPANIES].filter((n) => !used.has(n))).toEqual([]);
    expect(bigCompanyName(7, "제조업")).toBe(bigCompanyName(7, "제조업"));
    expect(bigCompanyName(7, "교육 서비스업")).toBeNull();
  });
});
