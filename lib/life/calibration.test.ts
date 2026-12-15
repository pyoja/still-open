// 인생 엔진 1만 번 굴려 통계와 맞는지 확인한다. 맞춘 값(params.ts)을 바꾸면 여기서 먼저 걸린다.
import { describe, expect, it } from "vitest";
import { dist, num } from "../engine/data";
import { simulateLife, type Life } from "./simulate";
import { parseBand } from "./tables";

const N = 10000;
const lives: Life[] = Array.from({ length: N }, (_, i) => simulateLife(i + 1));
const personYears = lives.reduce((s, l) => s + l.rows.length, 0);
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
const pct = (n: number, d: number) => (100 * n) / d;

describe("인생 엔진 — 같은 씨앗, 같은 인생", () => {
  it("씨앗값이 같으면 인생이 같고 다르면 달라진다", () => {
    expect(simulateLife(7)).toEqual(simulateLife(7));
    expect(simulateLife(7).deathAge === simulateLife(8).deathAge && simulateLife(7).region === simulateLife(8).region).toBe(false);
  });
});

describe("인생 엔진 — 출생·죽음", () => {
  it("평균 사망 나이가 남녀 기대수명과 ±1세 안이다", () => {
    for (const sx of ["male", "female"] as const) {
      const d = mean(lives.filter((l) => l.sex === sx).map((l) => l.deathAge));
      expect(Math.abs(d - num(`life.expectancy.${sx}`)), `${sx} ${d.toFixed(1)}`).toBeLessThan(1);
    }
  });

  it("남자 비율이 출생 성비와 맞고, 많이 사는 곳에서 더 자주 태어난다", () => {
    const male = pct(lives.filter((l) => l.sex === "male").length, N);
    expect(Math.abs(male - (100 * 105.8) / 205.8)).toBeLessThan(1.5);
    const hwaseong = pct(lives.filter((l) => l.region === "경기 화성시").length, N);
    expect(Math.abs(hwaseong - (100 * 8012) / num("region.births.total"))).toBeLessThan(0.4);
  });

  it("암이 가장 많은 사인이고 20대 남성은 운수사고가 크다", () => {
    const top = new Map<string, number>();
    for (const l of lives) if (l.cause) top.set(l.cause, (top.get(l.cause) ?? 0) + 1);
    expect([...top].sort((a, b) => b[1] - a[1])[0][0]).toBe("암");
    const young = lives.filter((l) => l.sex === "male" && l.deathAge >= 20 && l.deathAge <= 29);
    expect(young.length).toBeGreaterThan(20);
    expect(pct(young.filter((l) => l.cause === "운수사고").length, young.length)).toBeGreaterThan(8);
  });
});

describe("인생 엔진 — 결혼·이혼·출산", () => {
  const marriageEvents = lives.reduce((s, l) => s + l.marriages.length, 0);
  it("조혼인율이 4.7‰(±8%)이다", () => {
    const rate = (marriageEvents / 2 / personYears) * 1000;
    expect(Math.abs(rate / num("family.marriage.rate") - 1), rate.toFixed(2)).toBeLessThan(0.08);
  });

  it("재혼이 전체 혼인 당사자의 13%(±5%p)쯤이다", () => {
    const re = lives.reduce((s, l) => s + l.marriages.filter((m) => m.remarriage).length, 0);
    expect(Math.abs(pct(re, marriageEvents) - 12.95)).toBeLessThan(5);
  });

  it("평균 초혼 나이가 남 33.85·여 31.62세(±1세)다", () => {
    for (const [sx, key] of [["male", "남편"], ["female", "아내"]] as const) {
      const ages = lives.filter((l) => l.sex === sx).flatMap((l) => l.marriages.filter((m) => !m.remarriage).map((m) => m.age));
      const target = dist("family.first_marriage_age.national").find((d) => d.label === key)!.value;
      expect(Math.abs(mean(ages) - target), `${sx} ${mean(ages).toFixed(2)}`).toBeLessThan(1);
    }
  });

  it("조이혼율이 1.7‰(±10%)이고 지속 기간 분포가 ±5%p다", () => {
    const div = lives.reduce((s, l) => s + l.divorces.length, 0);
    expect(Math.abs((div / 2 / personYears) * 1000 / num("family.divorce.rate") - 1)).toBeLessThan(0.1);
    const bucket = (y: number) => Math.min(4, Math.floor(y / 5));
    const all = lives.flatMap((l) => l.divorces);
    dist("family.divorce.duration.dist").forEach((d, i) => {
      const got = pct(all.filter((x) => bucket(x.years) === i).length, all.length);
      expect(Math.abs(got - d.value), `${d.label} ${got.toFixed(1)} vs ${d.value}`).toBeLessThan(5);
    });
  });

  it("합계출산율이 0.80(±8%)이고 출산 순위·어머니 나이 분포가 ±5%p다", () => {
    const women = lives.filter((l) => l.sex === "female");
    const tfr = women.reduce((s, l) => s + l.births.length, 0) / women.length;
    expect(Math.abs(tfr / num("region.tfr.national") - 1), tfr.toFixed(3)).toBeLessThan(0.08);
    const all = women.flatMap((l) => l.births);
    const order = (o: number) => Math.min(o, 4);
    ["첫째", "둘째", "셋째", "넷째 이상"].forEach((label, i) => {
      const want = dist("birth.order.dist").find((d) => d.label === label)!.value;
      const got = pct(all.filter((b) => order(b.order) === i + 1).length, all.length);
      expect(Math.abs(got - want), `${label} ${got.toFixed(1)} vs ${want}`).toBeLessThan(5);
    });
    for (const d of dist("birth.mother_age.dist")) {
      const [lo, hi] = parseBand(d.label);
      const got = pct(all.filter((b) => b.motherAge >= lo && b.motherAge <= hi).length, all.length);
      expect(Math.abs(got - d.value), `${d.label} ${got.toFixed(1)} vs ${d.value}`).toBeLessThan(5);
    }
  });
});

describe("인생 엔진 — 일과 돈과 집", () => {
  const inBand = (l: Life, lo: number, hi: number) => l.rows.filter((r) => r.age >= lo && r.age <= hi);

  it("나이대별 집 소유율이 통계와 ±5%p다", () => {
    for (const d of dist("money.homeownership.by_age")) {
      const [lo, hi] = parseBand(d.label);
      const rows = lives.flatMap((l) => inBand(l, lo, hi));
      const got = pct(rows.filter((r) => r.owner).length, rows.length);
      expect(Math.abs(got - d.value), `${d.label} ${got.toFixed(1)} vs ${d.value}`).toBeLessThan(5);
    }
  });

  it("나이대별 실업률이 통계와 ±2%p다", () => {
    for (const d of dist("work.unemployment.by_age").filter((x) => !x.label.startsWith("15~19") && !x.label.startsWith("20~24"))) {
      const [lo, hi] = parseBand(d.label);
      const rows = lives.flatMap((l) => inBand(l, lo, Math.min(hi, 64))).filter((r) => ["job", "selfemp", "seeking"].includes(r.status));
      const got = pct(rows.filter((r) => r.status === "seeking").length, rows.length);
      expect(Math.abs(got - d.value), `${d.label} ${got.toFixed(1)} vs ${d.value}`).toBeLessThan(2);
    }
  });

  // 2026-11-13 월급 모델 교체: 직장인 월급은 5인 이상 상용 월임금총액(work.wage.formal.by_age)을 기준으로 한다.
  it("일하는 사람의 나이대별 월소득 중위값이 전체 근로자 중위 통계와 ±15%다(25~44세, 40대는 상용 위주라 13%까지 높다)", () => {
    for (const d of dist("work.wage.median.by_age").filter((x) => { const [lo] = parseBand(x.label); return lo >= 25 && lo < 45; })) {
      const [lo, hi] = parseBand(d.label);
      const inc = lives.flatMap((l) => inBand(l, lo, hi)).filter((r) => r.income > 0).map((r) => r.income).sort((a, b) => a - b);
      const med = inc[Math.floor(inc.length / 2)];
      expect(Math.abs(med / d.value - 1), `${d.label} ${med} vs ${d.value}`).toBeLessThan(0.15);
    }
  });

  it("45~59세 중위값은 전체 근로자 중위 통계 이상이고 상용 월임금총액 평균 이하다(게임이 비정규직·소규모 일터 비중을 아직 덜 담는다, 알려진 차이)", () => {
    const formal = dist("work.wage.formal.by_age");
    for (const d of dist("work.wage.median.by_age").filter((x) => { const [lo] = parseBand(x.label); return lo >= 45 && lo < 60; })) {
      const [lo, hi] = parseBand(d.label);
      const inc = lives.flatMap((l) => inBand(l, lo, hi)).filter((r) => r.income > 0).map((r) => r.income).sort((a, b) => a - b);
      const med = inc[Math.floor(inc.length / 2)];
      const top = formal.find((f) => { const [a, b] = parseBand(f.label); return lo >= a && lo <= b; })!.value;
      expect(med, `${d.label} ${med}`).toBeGreaterThan(d.value);
      expect(med, `${d.label} ${med}`).toBeLessThan(top);
    }
  });

  it("상용 직장인의 나이대별 평균 월급이 5인 이상 월임금총액 평균(통계)과 ±10%다(30~54세)", () => {
    for (const d of dist("work.wage.formal.by_age").filter((x) => { const [lo] = parseBand(x.label); return lo >= 30 && lo < 55; })) {
      const [lo, hi] = parseBand(d.label);
      const inc = lives.flatMap((l) => inBand(l, lo, hi)).filter((r) => r.status === "job" && r.rank !== undefined).map((r) => r.income);
      expect(Math.abs(mean(inc) / d.value - 1), `${d.label} ${mean(inc).toFixed(0)} vs ${d.value}`).toBeLessThan(0.1);
    }
  });

  it("상용 직장인의 월급은 최저임금 환산(월 215.7만 원) 밑으로 내려가지 않는다", () => {
    const min = (num("events.wage.minimum") * 209) / 10000;
    const bad = lives.flatMap((l) => l.rows).filter((r) => r.status === "job" && r.rank !== undefined && r.income < min - 1);
    expect(bad.length).toBe(0);
  });

  it("30년 일한 사람의 월급이 신입 때보다 낮은 경우가 없고 연봉과 직급이 붙는다", () => {
    let n = 0;
    for (const l of lives) {
      // 60세 정년 뒤 계약직 월급은 정년 전의 약 0.69배(work.wage.total.55_59_60plus, A)라 이어진 경력이 아니다(2026-11-16 15차). 정년 전 해만 본다
      // 60세 전에 은퇴하고 얻은 은퇴 뒤 일자리(2026-12-09, bridge_start)도 같은 이유로 은퇴한 해부터 뺀다
      const ret = l.rows.find((r) => r.story.some((x) => x.id === "retire"))?.age ?? 60;
      const j = l.rows.filter((r) => r.status === "job" && r.income > 0 && r.age < Math.min(60, ret));
      if (j.length < 31 || l.shops.length > 0 || l.rows.some((r) => r.story.some((x) => x.id === "job_loss" || x.id === "rest_in" || x.id === "home_in"))) continue; // 쉬었다 돌아온 경력(2026-12-13)도 새 일터에서 다시 시작하는 경력이라 뺀다. 일자리를 잃고 다시 취업한 경력(월급 10% 감액, 직급 한 단계 아래)도 같은 이유로 제외
      // // 가게를 열었다 접고 다시 취업한 경력(경력 단절 감액)은 이어진 경력이 아니라 제외
      n++;
      expect(j[30].income, `seed ${l.seed}`).toBeGreaterThanOrEqual(j[0].income);
    }
    expect(n).toBeGreaterThan(100);
    const r = lives.flatMap((l) => l.rows).find((x) => x.rank === "부장")!;
    expect(r.annual).toBe(r.income * 12);
  });
});

describe("인생 엔진 — 인생 안의 창업 줄기", () => {
  it("일하는 해 가운데 4개 업종 가게 주인이 약 10%(±4%p, 추정 목표)이다", () => {
    const rows = lives.flatMap((l) => l.rows).filter((r) => r.status === "job" || r.status === "selfemp");
    const share = pct(rows.filter((r) => r.status === "selfemp").length, rows.length);
    expect(Math.abs(share - 10), share.toFixed(1)).toBeLessThan(4);
  });
  it("가게를 연 사람이 있고, 가게는 절반 넘게 문을 닫는다", () => {
    const shops = lives.flatMap((l) => l.shops);
    expect(shops.length).toBeGreaterThan(1000);
    const ever = pct(lives.filter((l) => l.shops.length > 0).length, N);
    expect(ever, `평생 한 번이라도 연 사람 ${ever.toFixed(0)}%`).toBeGreaterThan(30);
    expect(ever).toBeLessThan(60);
    expect(pct(shops.filter((x) => x.closed).length, shops.length)).toBeGreaterThan(50);
  });
});

describe("인생 엔진 — 자산", () => {
  // 2026-11-02: 자산은 통계에서 뽑지 않고 통장 가계부(0원 시작)에서 쌓는다. 통계와 똑같이 맞추지 않고, 40~69세 순자산 중위가 통계의 0.3~2.5배 안에 드는지만 본다.
  it("통장 가계부: 19세 전은 0원이고, 40~69세 순자산 중위가 통계의 0.3~2.5배 안이다", () => {
    for (const l of lives) for (const r of l.rows) if (r.age < 19) expect(r.assets).toBe(0);
    for (const d of dist("money.asset.median.by_age")) {
      const [lo, hi] = parseBand(d.label);
      if (hi < 40 || lo > 69) continue;
      const a = lives.flatMap((l) => l.rows.filter((r) => r.age >= Math.max(lo, 40) && r.age <= Math.min(hi, 69))).map((r) => r.assets).sort((x, y) => x - y);
      const med = a[Math.floor(a.length / 2)];
      expect(med / d.value, `${d.label} 중위 ${med} vs ${d.value}`).toBeGreaterThan(0.3);
      expect(med / d.value, `${d.label} 중위 ${med} vs ${d.value}`).toBeLessThan(2.5);
    }
  });
});
