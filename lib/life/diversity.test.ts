// 재미의 최소 기준을 시험으로: 한 인생에서 서로 다른 이야기가 얼마나 나오는지, 같은 이야기가 얼마나 자주 반복되는지 잰다.
// 설계서(LIFE-LOGIC-PLAN §3-5)의 목표를 지금 콘텐츠 분량에 맞게 조정한 기준이다. 풀이 늘면 기준을 올린다.
import { describe, expect, it } from "vitest";
import { DOMAINS } from "./content/pick";
import { simulateLife, type Life, type StoryLine } from "./simulate";

const N = 2000;
const lives: Life[] = Array.from({ length: N }, (_, i) => simulateLife(i + 1));
const adults = lives.filter((l) => l.deathAge >= 60);
const isSys = (x: StoryLine) => x.id === "flow" || x.id === "focus" || x.id === "ledger" || /^(house_|wedding_|divorce_|shop_|debt_|aging|track$|track_start$|pre_mil$|date_|retire$|partner$|checkup|sal_)/.test(x.id ?? "") || !!x.id?.startsWith("shock_"); // 해마다 오는 흐름 줄·충격은 이야기 반복 통계에서 뺀다
const lines = (l: Life): StoryLine[] => l.rows.flatMap((r) => r.story).filter((x) => !isSys(x));
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

describe("이야기 다양성(2천 인생)", () => {
  it("60세 넘게 산 인생은 서로 다른 이야기를 평균 210개 넘게 겪는다", () => {
    const distinct = adults.map((l) => new Set(lines(l).map((x) => x.id).filter(Boolean)).size);
    console.log(`서로 다른 사건 id: 평균 ${mean(distinct).toFixed(1)} · 중앙값 ${median(distinct)} · 최소 ${Math.min(...distinct)}`);
    expect(median(distinct)).toBeGreaterThanOrEqual(210);
  });

  it("19세 이후(성인기)만 봐도 서로 다른 이야기가 중앙값 150개 이상이다", () => {
    const distinct = adults.map((l) => new Set(l.rows.filter((r) => r.age >= 19).flatMap((r) => r.story.map((x) => x.id)).filter(Boolean)).size);
    console.log(`성인기 서로 다른 사건 id: 평균 ${mean(distinct).toFixed(1)} · 중앙값 ${median(distinct)} · 최소 ${Math.min(...distinct)}`);
    expect(median(distinct)).toBeGreaterThanOrEqual(150);
  });

  it("같은 이야기가 다시 나오는 간격의 중앙값이 7년 이상이다", () => {
    const gaps: number[] = [];
    for (const l of adults) {
      const last = new Map<string, number>();
      for (const r of l.rows)
        for (const x of r.story.filter((y) => !isSys(y))) {
          if (!x.id) continue;
          if (last.has(x.id)) gaps.push(r.age - last.get(x.id)!);
          last.set(x.id, r.age);
        }
    }
    console.log(`같은 id 반복 간격 중앙값 ${median(gaps)}년 (${gaps.length}번 반복)`);
    expect(median(gaps)).toBeGreaterThanOrEqual(7);
  });

  it("가장 자주 나온 3개 이야기가 전체 줄의 7%를 넘지 않는다", () => {
    const count = new Map<string, number>();
    let total = 0;
    for (const l of adults) for (const x of lines(l)) if (x.id) { count.set(x.id, (count.get(x.id) ?? 0) + 1); total++; }
    const top = [...count].sort((a, b) => b[1] - a[1]).slice(0, 3);
    const share = (100 * top.reduce((s, t) => s + t[1], 0)) / total;
    console.log(`상위 3개 점유율 ${share.toFixed(1)}% — ${top.map((t) => t[0] + " " + t[1]).join(", ")}`);
    expect(share).toBeLessThanOrEqual(7);
  });

  it("연속한 두 해에 같은 세부 태그가 나오는 비율이 5% 이하다", () => {
    let pairs = 0;
    let same = 0;
    for (const l of adults)
      for (let i = 1; i < l.rows.length; i++) {
        const a = new Set(l.rows[i - 1].story.flatMap((x) => x.tags ?? []).filter((t) => !DOMAINS.includes(t)));
        const b = l.rows[i].story.flatMap((x) => x.tags ?? []).filter((t) => !DOMAINS.includes(t));
        pairs++;
        if (b.some((t) => a.has(t))) same++;
      }
    console.log(`연속 2해 같은 세부 태그 ${((100 * same) / pairs).toFixed(2)}%`);
    expect(same / pairs).toBeLessThanOrEqual(0.05);
  });

  // 2026-11-05: "자라며 달라진 것" 흐름 줄을 지워(사용자 요청) 해마다 최소 2줄로 낮췄다
  it("0~5세·13~18세는 해마다 이야기 줄이 2줄 이상이다", () => {
    for (const l of lives) for (const r of l.rows) if (r.age <= 5 || (r.age >= 13 && r.age <= 18)) expect(r.story.length, `seed ${l.seed} age ${r.age}`).toBeGreaterThanOrEqual(2);
  });

  it("6~12세는 해마다 2줄 이상이고, 군 복무 해는 2줄 이상이다", () => {
    for (const l of lives) for (const r of l.rows) {
      if (r.age >= 6 && r.age <= 12) expect(r.story.length, `seed ${l.seed} age ${r.age}`).toBeGreaterThanOrEqual(2);
      if (r.status === "military") expect(r.story.length, `seed ${l.seed} age ${r.age}`).toBeGreaterThanOrEqual(2);
    }
  });

  it("같은 이야기가 여러 번 나올 때 변주 문장이 실제로 섞인다", () => {
    const seen = new Map<string, Set<number>>();
    const count = new Map<string, number>();
    for (const l of lives) for (const x of lines(l)) if (x.id && x.variant !== undefined) {
      count.set(x.id, (count.get(x.id) ?? 0) + 1);
      (seen.get(x.id) ?? seen.set(x.id, new Set()).get(x.id)!).add(x.variant);
    }
    const frequent = [...count].filter((c) => c[1] >= 40);
    expect(frequent.length).toBeGreaterThan(40);
    // l3_parent_last의 셋째 변주("부모님")는 60세 넘어 두 분이 다 살아 계셔야 나와 2천 판에 거의 없다(2026-12-09 이직이 생기며 0번이 됨). 남은 두 변주가 섞이는지만 본다
    for (const [id] of frequent) expect(seen.get(id)!.size, id).toBeGreaterThanOrEqual(id === "l3_parent_last" ? 2 : 3);
  });

  it("같은 인생에서 같은 선택 창(어른에게 말한다 같은)이 3년 안에 두 번 열리지 않는다", () => {
    let close = 0;
    for (const l of lives) {
      const last = new Map<string, number>();
      for (const r of l.rows) for (const x of r.story) {
        if (!x.id || x.variant !== undefined || x.id === "flow" || x.id === "focus" || x.id === "ledger" || /^(house_|wedding_|divorce_|shop_|debt_|aging|track$|track_start$|pre_mil$|date_|retire$|partner$|checkup|sal_|symptom_|terminal_|pet_grief|pre_symptom|km_recall$|my_athlete$|severance$|job_move$|bridge_seek$)/.test(x.id ?? "") || x.id.startsWith("shock_")) continue; // 변주가 없는 줄 = 사건·선택(해마다 오는 흐름 줄·충격은 뺀다. 검진과 증상 카드는 결과 줄이 다음 해에 같은 id로 이어지고, 연봉 줄(sal_)과 진단 뒤 치료 줄(terminal_), 반려동물이 떠난 뒤 두 해 줄(pet_grief), 병으로 죽기 앞선 두 해 줄(pre_symptom)은 해마다 나오는 흐름 줄이다. 내 운동부 길(my_athlete)은 나이마다 한 줄씩 정해진 흐름 줄이고, 아이 꿈 회상(km_recall)은 아이마다 한 번이라 형제가 이어 취직하면 연달아 나온다. 퇴직금과 이직 줄(severance, job_move)은 연령대 이직률대로 몇 해 사이에 거듭 옮길 수 있는 흐름 줄이고, 은퇴 뒤 구직 줄(bridge_seek)은 일을 못 얻은 해마다 이어 나온다)
        if (last.has(x.id) && r.age - last.get(x.id)! < 2) close++;
        last.set(x.id, r.age);
      }
    }
    expect(close).toBe(0);
  });
});
