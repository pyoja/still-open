// 이야기 개편 1단계: 한 인생 안에서 앞뒤가 어긋나는 줄이 없는지 1만 명으로 확인한다.
import { describe, expect, it } from "vitest";
import { SENIOR } from "./content/cast";
import { narrate } from "./narrate";
import { simulateLife } from "./simulate";

const N = 10000;
describe("인생 기록 모순 없음(1만 명)", () => {
  it("대학 입학 두 번, 같은 사람 두 번 별세, 아이 없는 아이 줄, 은퇴 뒤 일터 줄이 없다", () => {
    const bad: string[] = [];
    for (let s = 1; s <= N; s++) {
      const l = simulateLife(s);
      let entered = 0;
      const shock = new Map<string, number>();
      l.rows.forEach((r, i) => {
        const prev = i ? l.rows[i - 1] : null;
        const hadJob = l.rows.slice(0, i).some((x) => x.status === "job");
        for (const ln of narrate(prev, r, hadJob)) {
          const t = ln.text;
          if (t === "대학에 입학했습니다.") entered++;
          if (/돌아가셨습니다|세상을 떠났습니다|연락이 왔습니다|다시 만났습니다|마주쳤습니다/.test(t) && r.story.some((x) => x.id?.startsWith("shock_"))) {
            shock.set(t, (shock.get(t) ?? 0) + 1);
          }
          if (r.children === 0 && r.age >= 20 && /자녀 소식|자녀가 짐|아이들 투정|조카 아닌 아이들/.test(t)) bad.push(`${s}:${r.age} 아이없음 ${t.slice(0, 30)}`);
          if (r.status === "retired" && /출근길 핫팩|퇴근 후 식탁|퇴근길에 혼자|퇴근 후 강변|야근한 날엔/.test(t)) bad.push(`${s}:${r.age} 은퇴일터 ${t.slice(0, 30)}`);
        }
      });
      if (entered > 1) bad.push(`${s} 대학입학 ${entered}번`);
      for (const [t, c] of shock) if (c > 1) bad.push(`${s} 충격 반복 ${t.slice(0, 30)}`);
    }
    expect(bad.slice(0, 10)).toEqual([]);
  }, 900000);
  // 이야기 개편 3단계: 가족 이름이 평생 이어져 불린다
  it("배우자와 아이 이름이 이어져 불리고, 빈 칸이나 조사 찌꺼기가 문장에 남지 않는다", () => {
    const bad: string[] = [];
    const given = (n: string) => (n.length >= 3 ? n.slice(1) : n);
    for (let s = 1; s <= N; s++) {
      const l = simulateLife(s);
      let first = "";
      let last = "";
      l.rows.forEach((r, i) => {
        const prev = i ? l.rows[i - 1] : null;
        const hadJob = l.rows.slice(0, i).some((x) => x.status === "job");
        if (r.kid) { if (!first) first = given(r.kid.name); last = given(r.kid.name); }
        const lines = [...narrate(prev, r, hadJob).map((x) => ({ id: "", text: x.text })), ...r.story.map((x) => ({ id: x.id ?? "", text: x.text }))];
        for (const { id, text: t } of lines) {
          if (/[{}]|\([이은을과으]\)|^[가을를은는과와]( |$)|\s\s/.test(t)) bad.push(`${s}:${r.age} 빈칸이나 조사 찌꺼기 ${t.slice(0, 30)}`);
          if (id.startsWith("nf_sp_")) {
            if (r.marital !== "married") bad.push(`${s}:${r.age} 결혼 아닌데 배우자 줄 ${id}`);
            else if (!r.spouse || !t.includes(given(r.spouse.name))) bad.push(`${s}:${r.age} 배우자 이름 빠짐 ${id}`);
          }
          if (id === "nf_widowed_miss" && r.marital !== "widowed") bad.push(`${s}:${r.age} 사별 아닌데 그리움 줄`);
          if (/^nf_(kid|first|last)_/.test(id)) {
            const want = id.startsWith("nf_first_") ? first : last;
            if (r.children === 0) bad.push(`${s}:${r.age} 아이 없는데 아이 줄 ${id}`);
            else if (!want || !t.includes(want)) bad.push(`${s}:${r.age} 아이 이름 빠짐 ${id} ${want}`);
          }
        }
      });
    }
    expect(bad.slice(0, 10)).toEqual([]);
  }, 900000);
  // 이야기 개편 5단계: 일터 사람 이름이 한 인생 안에서 바뀌지 않는다
  it("일터 선배와 상사 이름이 한 인생에서 하나로 이어진다", () => {
    const bad: string[] = [];
    const seniorRe = new RegExp(`(${SENIOR.join("|")}) 선배`, "g");
    const bossRe = /[김이박최정강조윤장임한오] (?:팀장|과장|실장|부장)/g;
    for (let s = 1; s <= N; s++) {
      const l = simulateLife(s);
      const seniors = new Set<string>();
      const bosses = new Set<string>();
      l.rows.forEach((r, i) => {
        const prev = i ? l.rows[i - 1] : null;
        const hadJob = l.rows.slice(0, i).some((x) => x.status === "job");
        const texts = [...narrate(prev, r, hadJob).map((x) => x.text), ...r.story.map((x) => x.text)];
        for (const t of texts) {
          const a = t.match(seniorRe) ?? [];
          const b = t.match(bossRe) ?? [];
          a.forEach((x) => seniors.add(x));
          b.forEach((x) => bosses.add(x));
        }
      });
      if (seniors.size > 1) bad.push(`${s} 선배 이름 ${[...seniors].join("/")}`);
      if (bosses.size > 1) bad.push(`${s} 상사 이름 ${[...bosses].join("/")}`);
    }
    expect(bad.slice(0, 10)).toEqual([]);
  }, 900000);
});
