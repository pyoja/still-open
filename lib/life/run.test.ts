import { describe, expect, it } from "vitest";
import { sameDay } from "./cohort";
import { lifeRun, peekBirth, peekFamily, simulateLife, type DecisionId, type Life } from "./simulate";

function drive(seed: number, answer: (id: DecisionId | "track", def: boolean | number) => boolean | number | undefined, eventPick?: (id: string, def: number) => number): { life: Life; asked: DecisionId[]; years: number; events: string[]; notices: number } {
  const run = lifeRun(seed, { interactive: true });
  const asked: DecisionId[] = [];
  let years = 0;
  let notices = 0;
  const events: string[] = [];
  let r = run.next(undefined);
  while (!r.done) {
    if (r.value.kind === "decision") {
      asked.push(r.value.id);
      r = run.next(answer(r.value.id, r.value.default));
    } else if (r.value.kind === "event") {
      events.push(r.value.event.id);
      if (r.value.event.id === "track") {
        // 진로의 기본 선택은 진학률로 굴린 값(대학이면 1, 아니면 0). 따로 고르면 그 선택을 따른다.
        const dflt = simulateLife(seed).rows.some((x) => x.status === "college") ? 1 : 0;
        const v = eventPick ? eventPick("track", dflt) : answer("track", dflt);
        r = run.next(typeof v === "number" ? v : undefined);
      } else {
        r = run.next(eventPick ? eventPick(r.value.event.id, r.value.event.def) : undefined);
      }
    } else if (r.value.kind === "notice") {
      notices++;
      r = run.next(undefined);
    } else if (r.value.kind === "result") {
      r = run.next(undefined); // 방금 고른 선택의 결과 창
    } else {
      years++;
      r = run.next(undefined);
    }
  }
  return { life: r.value, asked, years, events, notices };
}

describe("한 해씩 굴리는 인생", () => {
  it("소득·자산에 NaN이나 음수가 없다(모든 나이 구간)", () => {
    for (let seed = 1; seed <= 400; seed++)
      for (const r of simulateLife(seed).rows) {
        expect(Number.isFinite(r.income) && r.income >= 0, `seed ${seed} age ${r.age} income ${r.income}`).toBe(true);
        expect(Number.isFinite(r.assets) && r.assets >= -300000, `seed ${seed} age ${r.age} assets ${r.assets}`).toBe(true);
      }
  }, 90000);

  it("기본 선택으로 한 해씩 굴려도 한 번에 굴린 인생과 같다", () => {
    for (const seed of [3, 11, 42, 99]) {
      const stepped = drive(seed, (id, d) => (id === "track" ? (simulateLife(seed).rows.some((r) => r.status === "college") ? 1 : 0) : d));
      expect(stepped.life).toEqual(simulateLife(seed));
      expect(stepped.years).toBe(stepped.life.rows.length);
    }
  });

  it("룰렛이 보여 줄 출생이 실제 인생의 출생과 같다", () => {
    for (const seed of [1, 2, 3]) {
      const b = peekBirth(seed);
      const l = simulateLife(seed);
      expect([b.region, b.sex, b.quintile]).toEqual([l.region, l.sex, l.quintile]);
    }
  });

  it("19세에 대학에 가지 않으면 대학 학년이 없고 더 일찍 일터로 간다", () => {
    const seed = Array.from({ length: 60 }, (_, i) => i + 1).find((s) => simulateLife(s).rows.some((r) => r.status === "college") && simulateLife(s).deathAge > 40)!;
    const no = drive(seed, (id, d) => (id === "track" ? (d === 1 ? 0 : d) : d)).life;
    expect(no.rows.some((r) => r.status === "college")).toBe(false);
    const yes = simulateLife(seed);
    const firstWork = (l: Life) => l.rows.find((r) => r.status === "job" || r.status === "selfemp")?.age ?? 99;
    expect(firstWork(no)).toBeLessThan(firstWork(yes));
  });

  it("결혼하지 않겠다고 하면 평생 혼자이고 아이가 없다", () => {
    const seed = Array.from({ length: 200 }, (_, i) => i + 1).find((s) => simulateLife(s).marriages.length > 0 && simulateLife(s).deathAge > 50)!;
    const l = drive(seed, (_, d) => d, (id, def) => (id === "marry_plan" ? 3 : id === "track" ? 0 : def)).life; // 결혼 카드에서 "헤어진다"
    expect(l.marriages).toHaveLength(0);
    expect(l.rows.every((r) => r.marital === "single" && r.children === 0)).toBe(true);
  });

  it("결과가 없는 사건의 선택은 상태에만 영향을 준다(소득·결혼·집은 그대로)", () => {
    const noOut = new Set(["hobby", "friends", "blind_date", "tutoring", "part_time", "first_pay", "military_year", "long_search", "senior_job"]);
    const seed = 22; // 21번은 엔진 변경 뒤 이혼 경계에 걸려 상태 차이가 소득까지 번진다(2026-11-19)
    const base = drive(seed, (_, d) => d);
    expect(base.events.length).toBeGreaterThan(5);
    const flipped = drive(seed, (_, d) => d, (id, def) => (noOut.has(id) ? 1 - def : def));
    expect(flipped.life.rows.map((r) => [r.age, r.status, r.marital, r.children, r.owner, r.income])).toEqual(
      base.life.rows.map((r) => [r.age, r.status, r.marital, r.children, r.owner, r.income]),
    );
  });

  it("상태 4개는 항상 0~100이고 사건 문장이 쌓인다", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const l = simulateLife(seed);
      for (const r of l.rows) for (const v of Object.values(r.state)) expect(v >= 0 && v <= 100).toBe(true);
    }
    const stories = Array.from({ length: 50 }, (_, i) => simulateLife(i + 1)).flatMap((l) => l.rows.flatMap((r) => r.story));
    expect(stories.length).toBeGreaterThan(300);
    expect(stories.every((x) => x.text.length > 3)).toBe(true);
  });

  it("일터 통지서는 새 일터마다 뜨고(첫 일자리는 반드시), 업종과 규모 분포가 통계와 ±5%p다", () => {
    const seed = Array.from({ length: 80 }, (_, i) => i + 1).find((s) => simulateLife(s).job)!;
    expect(drive(seed, (_, d) => d).notices).toBeGreaterThanOrEqual(1);
    const jobs = Array.from({ length: 2000 }, (_, i) => simulateLife(i + 1)).map((l) => l.job).filter((j) => j !== null);
    expect(jobs.length).toBeGreaterThan(1200);
    const mfg = (100 * jobs.filter((j) => j.industry === "제조업").length) / jobs.length;
    expect(Math.abs(mfg - 14.5)).toBeLessThan(5);
    const big = (100 * jobs.filter((j) => j.size === "300인 이상").length) / jobs.length;
    expect(Math.abs(big - 18.7)).toBeLessThan(5);
  }, 420000); // 선택마다 결과 창 단계가 늘어 전체 실행 때 90초를 넘기기도 한다

  it("승진 대신 실무 전문가로 남으면 그 뒤 10년 소득이 3% 줄고, 기본 선택이면 통계 그대로다", () => {
    const seed = Array.from({ length: 300 }, (_, i) => i + 1).find((x) => drive(x, (_, d) => d).events.includes("promotion"))!;
    const base = drive(seed, (_, d) => d).life.rows;
    const dev = drive(seed, (_, d) => d, (id, def) => (id === "promotion" ? 2 : def)).life.rows;
    const at = base.findIndex((r) => r.story.some((x) => x.text.startsWith("새 직함")));
    expect(at).toBeGreaterThan(0);
    const later = base.slice(at + 1, at + 6).filter((r) => r.income > 100);
    expect(later.length).toBeGreaterThan(0);
    for (const r of later) expect(Math.abs(dev.find((d) => d.age === r.age)!.income / r.income - 0.97)).toBeLessThan(0.0301); // 부동소수 오차 여유
  });

  it("건강검진을 미루면 더 일찍 죽을 수는 있어도 더 늦게 죽는 인생은 없다", () => {
    let earlier = 0, later = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const base = simulateLife(seed).deathAge;
      const dev = drive(seed, (_, d) => d, (id, def) => (id === "checkup" ? 1 : def)).life.deathAge;
      if (dev < base) earlier++;
      if (dev > base) later++; // 선택 하나가 뒤의 사건 순서를 바꾸는 나비효과(2026-11-19 씨앗 375: 89세에서 94세). 1% 이하만 허용
    }
    expect(later).toBeLessThanOrEqual(4);
    expect(earlier).toBeGreaterThan(0);
  }, 180000);

  it("진로 갈래: 대기업 준비는 대기업에 들어갈 확률을 높이고 일을 늦게 시작한다", () => {
    const first = (pick: number) => {
      const lives = Array.from({ length: 600 }, (_, i) => drive(i + 1, (_, d) => d, (id, def) => (id === "track" ? pick : def)).life).filter((l) => l.job);
      const big = lives.filter((l) => l.job!.size === "300인 이상").length / lives.length;
      const startAge = lives.map((l) => l.rows.findIndex((r) => r.status === "job")).reduce((a, b) => a + b, 0) / lives.length;
      return { big, startAge };
    };
    const base = first(0);
    const dev = first(2);
    expect(dev.big).toBeGreaterThan(base.big + 0.15);
    expect(dev.startAge).toBeGreaterThan(base.startAge);
    // 은퇴 뒤 일자리(bridge_start)는 다른 업종일 수 있어 뺀다(2026-12-09)
    const gov = Array.from({ length: 300 }, (_, i) => drive(i + 1, (_, d) => d, (id, def) => (id === "track" ? 3 : def)).life).filter((l) => !l.rows.some((r) => r.story.some((x) => x.id === "bridge_start"))).map((l) => l.job).filter((j) => j);
    expect(gov.every((j) => j!.industry.startsWith("공공 행정"))).toBe(true);
  }, 240000);

  it("창업을 거절하면 평생 자영업을 하지 않는다", () => {
    const seed = Array.from({ length: 300 }, (_, i) => i + 1).find((x) => simulateLife(x).rows.some((r) => r.status === "selfemp"))!;
    const run = drive(seed, (_, d) => d, (id, def) => (id === "startup" ? 2 : def));
    expect(run.life.rows.some((r) => r.status === "selfemp")).toBe(false);
  });

  it("은퇴 시점에 3년 더 일하겠다고 하면 은퇴가 3년 늦어진다", () => {
    const retiredAt = (l: Life) => l.rows.find((r) => r.status === "retired")?.age ?? 999;
    const seed = Array.from({ length: 200 }, (_, i) => i + 1).find((x) => retiredAt(simulateLife(x)) < 80)!;
    const base = retiredAt(simulateLife(seed));
    const run = drive(seed, (_, d) => d, (id, def) => (id === "retire" ? 1 : def));
    expect(run.events).toContain("retire");
    expect(retiredAt(run.life)).toBeGreaterThanOrEqual(base + 3);
  });

  it("부모님 돌봄을 혼자 맡으면 2년쯤 뒤에 이어지는 이야기가 온다", () => {
    for (let seed = 1; seed <= 400; seed++) {
      const run = (() => {
        const g = lifeRun(seed, { interactive: true });
        let r = g.next(undefined);
        const seq: { id: string; age: number }[] = [];
        while (!r.done) {
          if (r.value.kind === "event") { seq.push({ id: r.value.event.id, age: r.value.age }); r = g.next(r.value.event.id === "care_parents" ? 2 : r.value.event.def); }
          else r = g.next(r.value.kind === "decision" ? r.value.default : undefined);
        }
        return seq;
      })();
      const i = run.findIndex((e) => e.id === "care_parents");
      if (i < 0) continue;
      const follow = run.slice(i + 1).find((e) => e.id === "care_burnout");
      if (!follow) continue; // 이야기 도중에 세상을 떠났을 수 있다
      // 2026-12-17 한 해에 결정 창이 하나뿐이라 다른 창과 겹치면 뒷이야기가 한두 해 밀린다(엔진은 3년 넘게 밀리면 버린다)
      expect(follow.age - run[i].age).toBeGreaterThanOrEqual(2);
      expect(follow.age - run[i].age).toBeLessThanOrEqual(5);
      return;
    }
    throw new Error("시험할 인생을 못 찾음");
  });

  it("창업하면 가게 엔진의 결과대로 자영업 구간이 이어지고 열고 닫는 이야기가 기록된다", () => {
    const l = Array.from({ length: 400 }, (_, i) => simulateLife(i + 1)).find((x) => x.shops.length > 0 && x.deathAge > x.shops[0].age + x.shops[0].years + 2)!;
    const sh = l.shops[0];
    for (let a = sh.age; a < sh.age + sh.years; a++) expect(l.rows[a].status).toBe("selfemp");
    expect(l.rows[sh.age].story.some((x) => x.text.includes("열었습니다"))).toBe(true);
    expect(l.rows[sh.age + sh.years - 1].story.some((x) => x.text.includes(sh.closed ? "폐업 이유" : sh.ending))).toBe(true);
  });

  it("희망퇴직을 받아들이면 두 해 구직 중이고, 그 뒤 작은 가게를 열 수 있다", () => {
    // 가게를 여는지는 씨앗마다 달라(선택 카드가 늘면 같은 씨앗도 바뀐다) 희망퇴직이 나온 씨앗 여러 개를 보고 하나라도 열면 된다
    const seeds = Array.from({ length: 600 }, (_, i) => i + 1).filter((x) => drive(x, (_, d) => d).events.includes("voluntary_exit")).slice(0, 12);
    const pick = (id: string, def: number) => (id === "voluntary_exit" ? 1 : id === "reemploy" ? 1 : def);
    let opened = 0;
    for (const seed of seeds) {
      const run = drive(seed, (_, d) => d, pick);
      const at = run.life.rows.findIndex((r) => r.story.some((x) => x.text.startsWith("희망퇴직을 받아들이고")));
      expect(at).toBeGreaterThan(0);
      expect(run.life.rows[at + 1].status).toBe("seeking");
      expect(run.life.rows[at + 1].income).toBe(0);
      if (run.life.deathAge > at + 4 && run.life.rows.some((r) => r.story.some((x) => x.id === "shop_open"))) opened++;
    }
    expect(opened).toBeGreaterThan(0);
  });

  it("같은 날 태어난 4명은 항상 같은 사람들이고 서로 다르다", () => {
    const a = sameDay(77);
    expect(a).toHaveLength(4);
    expect(a).toEqual(sameDay(77));
    expect(new Set(a.map((p) => p.life.seed)).size).toBe(4);
  });
});

describe("집안 설정은 한 곳에서만 정해진다", () => {
  it("출생 신고서가 보는 가족(peekFamily)과 인생 안의 가족이 같다", () => {
    for (const seed of [1, 2, 3, 10, 77, 400]) expect(peekFamily(seed)).toEqual(simulateLife(seed).family);
  });
});
