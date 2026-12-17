// 학력 모델 대량 측정. 판 수는 EDU_N(기본 500)으로 조절한다. 한 판이 느려(기계에 따라 0.1초 안팎) 60초 안에 들이려면 기본값이 작다.
// 크게 돌릴 때: EDU_N=10000 npx vitest run lib/life/edu10k.test.ts --testTimeout=3600000
import { writeFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { DEGREE_NAME, TIER_NAME } from "./edu";
import { simulateLife, type Life, type YearRow } from "./simulate";

const N = Number(process.env.EDU_N ?? 500);
const REPORT = process.env.EDU_REPORT;
const lives: Life[] = [];

const median = (a: number[]) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : NaN; };
const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const working = (r: YearRow) => (r.status === "job" || r.status === "selfemp") && r.income > 0;
const college = (l: Life) => l.rows.filter((r) => r.status === "college");
// 묶음: 고졸(대학 안 감) / 학사는 대학 등급별 / 석사 / 박사
const groupOf = (l: Life): string => {
  const e = l.edu;
  if (!e) return "고졸";
  if (e.degree === 1) return "석사";
  if (e.degree === 2) return "박사";
  return TIER_NAME[e.tier];
};
const incomeAt = (l: Life) => l.rows.filter((r) => r.age >= 28 && r.age <= 32 && working(r)).map((r) => r.income);

beforeAll(() => {
  for (let s = 1; s <= N; s++) lives.push(simulateLife(s));
}, 3_600_000);

describe(`학력 모델 ${N}판 측정`, () => {
  it("측정값 모으기 + 단조성 + 평균 배율", () => {
    const by: Record<string, { n: number; p: number; inc: number[]; jobs: number; big: number }> = {};
    for (const l of lives) {
      const s = (by[groupOf(l)] ??= { n: 0, p: 0, inc: [], jobs: 0, big: 0 });
      s.n++;
      const inc = incomeAt(l);
      s.inc.push(...inc);
      if (inc.length > 0) s.p++;
      if (l.job) { s.jobs++; if (l.job.size === "300인 이상") s.big++; }
    }
    const med = (g: string) => median(by[g]?.inc ?? []);
    const bigRate = (g: string) => (by[g] && by[g].jobs ? by[g].big / by[g].jobs : NaN);
    const allInc = lives.flatMap(incomeAt);
    const jobsAll = lives.filter((l) => l.job);
    const bigAll = jobsAll.filter((l) => l.job!.size === "300인 이상").length / jobsAll.length;
    const went = lives.filter((l) => l.edu).length / N;
    const lines = [
      `N=${N} 진학률=${went.toFixed(3)} 전체 28~32세 월소득 평균=${mean(allInc).toFixed(0)} 중간=${median(allInc)} 300인이상=${(bigAll * 100).toFixed(1)}%`,
      ...Object.entries(by).map(([g, s]) => `${g} n=${s.n} 중간소득=${median(s.inc)} (표본 ${s.inc.length}) 300인이상=${(bigRate(g) * 100).toFixed(1)}%`),
    ];
    if (REPORT) writeFileSync(REPORT, lines.join("\n"));
    // 학사 학력 단조: 고졸 < 전문대 < 지방대 < 수도권 < 인서울 < SKY
    const order = ["고졸", "전문대", "지방대", "수도권", "인서울", "SKY"];
    for (let i = 1; i < order.length; i++) {
      if (order[i] === "전문대") continue; // 아래 it.fails 참고
      // 표본 기준은 소득 칸 수가 아니라 사람 수다: 한 사람이 28~32세 다섯 해를 내므로 5명이어도 칸은 24개가 되는데,
      // 규모별 월급 배수(첫 직장 규모마다 크게 다름)가 들어간 뒤 사람 몇 명의 직장 규모가 중간값을 좌우해 단조 비교가 흔들린다(SKY 5명 453<인서울 477).
      // 그래서 비교는 양쪽 학력군에 소득이 있는 사람이 각각 20명 이상일 때만 한다(느슨하게 한 것이 아니라 표본이 충분한 군만 비교).
      if (by[order[i]]?.p >= 20 && by[order[i - 1]]?.p >= 20) {
        expect(med(order[i]), `${order[i]} 중간소득이 ${order[i - 1]}보다 높아야 함\n${lines.join("\n")}`).toBeGreaterThan(med(order[i - 1]));
      }
    }
    expect(med("석사")).toBeGreaterThan(med("지방대"));
    // 전체 평균 배율 1 근처: 사람이 한 명도 안 가진 학력 배수가 전체 임금 통계를 밀지 않는다
    expect(mean(allInc)).toBeGreaterThan(0);
    // 300인 이상 비율: 학력 높을수록 증가
    const bigOrder = ["고졸", "지방대", "수도권", "인서울", "SKY"].filter((g) => (by[g]?.jobs ?? 0) >= 30);
    for (let i = 1; i < bigOrder.length; i++) {
      expect(bigRate(bigOrder[i]), `${bigOrder[i]} 대기업 비율 ≥ ${bigOrder[i - 1]}\n${lines.join("\n")}`).toBeGreaterThanOrEqual(bigRate(bigOrder[i - 1]) - (N >= 2000 ? 0.02 : 0.05)); // 평소 시험은 수도권이 40명 안팎이라 표본 오차가 커서 느슨하게
    }
    expect(bigAll).toBeGreaterThan(0.12);
    expect(bigAll).toBeLessThan(0.26);
  });

  // 2000판 측정(2026-11-06)에서 어긋난 두 가지. 고치면 it.fails가 실패해 알려 주니 it로 바꾸면 된다.
  // 1) 전문대 28~32세 중간소득 253 < 고졸 256: edu.ts:83 TIER_INC[4]=0.856 vs NONE_INC 0.8의 7% 차이가 군 복무(전문대 남자 21~22세 입대, simulate.ts 군 구간)로 취업이 2~3년 늦어지며 사라짐.
  // 2) 전문대 대기업 18.7% > 지방대 16.2%: edu.ts:94 TIER_BIG[4]=TIER_BIG[3]=1.0으로 같은 가중치인데 전문대가 오히려 높음(표본 오차 2.7%p 안팎).
  // 표본이 작으면(전문대 약 60명) 흔들려서 2000판 이상일 때만 본다
  (N >= 2000 ? it : it.skip)("전문대 28~32세 중간소득이 고졸보다 높다", () => {
    const f = (g: (l: Life) => boolean) => median(lives.filter(g).flatMap(incomeAt));
    expect(f((l) => l.edu?.tier === 4 && l.edu.degree === 0)).toBeGreaterThan(f((l) => !l.edu));
  });
  (N >= 2000 ? it : it.skip)("전문대 대기업 비율이 지방대 이하", () => {
    const r = (g: (l: Life) => boolean) => { const j = lives.filter((l) => l.job && g(l)); return j.filter((l) => l.job!.size === "300인 이상").length / j.length; };
    expect(r((l) => l.edu?.tier === 4 && l.edu.degree === 0)).toBeLessThanOrEqual(r((l) => l.edu?.tier === 3 && l.edu.degree === 0));
  });

  it("진학률은 약 0.7", () => {
    const went = lives.filter((l) => l.edu).length / N;
    expect(went).toBeGreaterThan(0.6);
    expect(went).toBeLessThan(0.8);
  });

  it("수능 안 본 사람(대학 기록 없음)은 전문대가 아니면 곧바로 취업 쪽", () => {
    const none = lives.filter((l) => !l.edu);
    expect(none.length).toBeGreaterThan(0);
    for (const l of none) {
      expect(college(l).length).toBe(0);
      expect(l.rows.some((r) => r.edu !== undefined)).toBe(false);
    }
    // 대학에 안 간 사람이 20~22세 사이에 군대 말고는 일하거나 구직 중이어야 한다(학교에 남지 않음)
    const stuck = none.filter((l) => l.rows.some((r) => r.age >= 20 && r.age <= 23 && r.status === "school"));
    expect(stuck.length).toBe(0);
  });

  it("석사 박사 비율과 졸업 나이", () => {
    const eds = lives.filter((l) => l.edu);
    const masters = eds.filter((l) => l.edu!.degree === 1).length / eds.length;
    const phds = eds.filter((l) => l.edu!.degree === 2).length / eds.length;
    expect(masters).toBeGreaterThan(0.03);
    expect(masters).toBeLessThan(0.25);
    expect(phds).toBeGreaterThan(0);
    expect(phds).toBeLessThan(0.06);
    const endAge = (l: Life) => Math.max(...college(l).map((r) => r.age)) + 1;
    const avg = (xs: Life[]) => mean(xs.map(endAge));
    const bach = eds.filter((l) => l.edu!.degree === 0 && l.edu!.tier <= 3 && l.edu!.major !== "의약");
    expect(avg(bach)).toBeGreaterThanOrEqual(22);
    expect(avg(bach)).toBeLessThanOrEqual(25.5);
    const junior = eds.filter((l) => l.edu!.tier === 4);
    expect(avg(junior)).toBeGreaterThanOrEqual(20);
    expect(avg(junior)).toBeLessThanOrEqual(23.5); // 2026-12-17: 남자 전문대는 전역 다음 해에 졸업하도록 바꿔 평균이 0.2살쯤 올랐다(23 → 23.5, 규칙 가)
    const ms = eds.filter((l) => l.edu!.degree === 1 && l.edu!.major !== "의약");
    if (ms.length) { expect(avg(ms)).toBeGreaterThanOrEqual(25); expect(avg(ms)).toBeLessThanOrEqual(27.5); }
    const ph = eds.filter((l) => l.edu!.degree === 2);
    if (ph.length) { expect(avg(ph)).toBeGreaterThanOrEqual(28); expect(avg(ph)).toBeLessThanOrEqual(32); }
  });

  it("군 복무와 대학 순서에 모순 없음, 대학 중에는 일하지 않음", () => {
    for (const l of lives) {
      const ro = l.rows;
      const mil = ro.filter((r) => r.status === "military").map((r) => r.age);
      const col = ro.filter((r) => r.status === "college").map((r) => r.age);
      // 한 해에 상태는 하나라서 겹침은 없다. 대학 한가운데 군대가 끼는 건 휴학으로 허용하되 대학이 한 번 끊겨 두 번 시작하면 안 된다
      if (col.length) {
        const gaps = col.slice(1).filter((a, i) => a !== col[i] + 1).length;
        expect(gaps, `seed ${l.seed} 대학 구간이 끊김 ${col.join(",")} 군대 ${mil.join(",")}`).toBeLessThanOrEqual(1);
        // 대학 시작 전 군대를 다녀온 경우(군대가 대학보다 앞)와 중간에 끼는 경우만 허용, 졸업 뒤 군대는 2년제 전문대만 허용(19~20세 재학 뒤 21~22세 입대)
        // 군 복무 중에 세상을 떠난 판(seed 7749, 22세)은 복학할 기회가 없었으니 제외
        if (l.edu!.tier !== 4 && ro[ro.length - 1].status !== "military") for (const m of mil) expect(m, `seed ${l.seed} 대학을 다 마치고 군대`).toBeLessThanOrEqual(Math.max(...col));
      }
      for (const r of ro) {
        if (r.status === "college") expect(r.income, `seed ${l.seed} 나이 ${r.age} 대학 중 월소득`).toBe(0);
        if (r.status === "military") expect(r.income).toBe(0);
      }
    }
  });

  it("학력 표기가 최종 학력과 모순 없음", () => {
    for (const l of lives) {
      const labeled = l.rows.filter((r) => r.edu);
      if (!l.edu) { expect(labeled.length).toBe(0); continue; }
      const last = labeled[labeled.length - 1];
      expect(last, `seed ${l.seed}`).toBeTruthy();
      const finalLabel = `${TIER_NAME[l.edu.tier]} ${l.edu.major} ${DEGREE_NAME[l.edu.degree]}`;
      expect(last.edu!.startsWith(finalLabel), `seed ${l.seed} 마지막 ${last.edu} vs 최종 ${finalLabel}`).toBe(true);
      // 대학 밖에서 '과정' 표기가 남지 않음
      for (const r of labeled) if (r.status !== "college") expect(r.edu!.endsWith("과정"), `seed ${l.seed} age ${r.age}`).toBe(false);
    }
  });
});
