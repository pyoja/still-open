// 이야기 개편 1단계: 한 인생 안에서 앞뒤가 어긋나는 줄이 없는지 1만 명으로 확인한다.
import { beforeAll, describe, expect, it } from "vitest";
import { SENIOR } from "./content/cast";
import { narrate } from "./narrate";
import { CHOICES } from "./content";
import { militaryOk } from "./content/pick";
import { ARC_EVENTS, EVENTS, LIFE_MAX } from "./events";
import { lifeRun, simulateLife, type Life } from "./simulate";

// 2026-11-17 빠른 시험: 예전엔 검사마다 같은 1만 명을 새로 만들어(11번) 이 파일만 55분이 걸렸다.
// 이제 인생을 한 번만 만들고 모든 검사를 한꺼번에 한다. 평소엔 1천 명, 깊은 시험(npm run test:deep)은 1만 명.
const DEEP = !!process.env.DEEP_TEST;
const N = DEEP ? 10000 : 1000;
const PICKED = DEEP ? 1500 : 300; // 직접 고른 판(선택을 넣어 가며 굴림) 수
const ARMY = DEEP ? 3000 : 1000; // 군대 동기 검사 인원
const checks: { upto: number; each: (s: number, l: Life) => void }[] = [];
/** 1번부터 upto번 인생마다 each를 부르도록 등록한다. 실제로 도는 것은 아래 beforeAll 한 번이다 */
function forLives(each: (s: number, l: Life, bad: string[]) => void, upto = N): string[] {
  const bad: string[] = [];
  checks.push({ upto, each: (s, l) => each(s, l, bad) });
  return bad;
}
beforeAll(() => {
  const top = Math.max(...checks.map((c) => c.upto));
  for (let s = 1; s <= top; s++) {
    const l = simulateLife(s);
    for (const c of checks) if (s <= c.upto) c.each(s, l);
  }
}, 3_600_000);
describe("인생 기록 모순 없음(1만 명)", () => {
  const bad1 = forLives((s, l, bad) => {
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
          if (/에 새로 들어갔습니다/.test(t)) {
            const before = l.rows.slice(0, i).reverse().find((x) => x.company)?.company; // 재취업 줄: 새 회사 이름이 직전 회사와 같으면 안 된다
            if (before && before === r.company) bad.push(`${s}:${r.age} 같은회사 새입사 ${r.company}`);
          }
          if (/^다니던 .+로 돌아갔습니다./.test(t) && !r.story.some((x) => x.id === "rehire_back")) bad.push(`${s}:${r.age} 복귀줄인데 복귀 아님`);
          if (r.status === "retired" && /출근길 핫팩|퇴근 후 식탁|퇴근길에 혼자|퇴근 후 강변|야근한 날엔/.test(t)) bad.push(`${s}:${r.age} 은퇴일터 ${t.slice(0, 30)}`);
        }
      });
      if (entered > 1) bad.push(`${s} 대학입학 ${entered}번`);
      for (const [t, c] of shock) if (c > 1) bad.push(`${s} 충격 반복 ${t.slice(0, 30)}`);
  });
  it("대학 입학 두 번, 같은 사람 두 번 별세, 아이 없는 아이 줄, 은퇴 뒤 일터 줄이 없다", () => {
    expect(bad1.slice(0, 10)).toEqual([]);
  });
  // 이야기 개편 3단계: 가족 이름이 평생 이어져 불린다
  const given = (n: string) => (n.length >= 3 ? n.slice(1) : n);
  const bad2 = forLives((s, l, bad) => {
      let first = "";
      let last = "";
      l.rows.forEach((r, i) => {
        const prev = i ? l.rows[i - 1] : null;
        const hadJob = l.rows.slice(0, i).some((x) => x.status === "job");
        if (r.kid) { if (!first) first = given(r.kid.name); last = given(r.kid.name); }
        // 가족 깊이 L: 먼저 떠난 아이는 그해부터 첫째, 막내로 불리지 않는다
        const alive = l.births.filter((b) => b.age <= r.age && (b.diedAt === undefined || b.age + b.diedAt > r.age));
        if (alive.length && alive.length < l.births.filter((b) => b.age <= r.age).length) { first = given(alive[0].name); last = given(alive[alive.length - 1].name); }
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
  });
  it("배우자와 아이 이름이 이어져 불리고, 빈 칸이나 조사 찌꺼기가 문장에 남지 않는다", () => {
    expect(bad2.slice(0, 10)).toEqual([]);
  });
  // 이야기 개편 5단계: 일터 사람 이름이 한 인생 안에서 바뀌지 않는다
  const seniorRe = new RegExp(`(${SENIOR.join("|")}) 선배`, "g");
  const bossRe = /[김이박최정강조윤장임한오] (?:팀장|과장|실장|부장)/g;
  const bad3 = forLives((s, l, bad) => {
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
      // 일터를 옮기면 새 상사가 나온다(2026-11-19 10차 4순위): 이름 수는 만난 상사 수를 넘지 않는다
      const met = Math.max(1, ...l.rows.map((r) => (r.people ?? []).filter((x) => x.rel === "상사").length));
      if (bosses.size > met) bad.push(`${s} 상사 이름 ${[...bosses].join("/")} (만난 상사 ${met}명)`);
  });
  it("일터 선배는 한 인생에서 하나로 이어지고, 상사 이름은 만난 상사 수를 넘지 않는다", () => {
    expect(bad3.slice(0, 10)).toEqual([]);
  });
  it("일터를 옮긴 뒤 이야기 줄에는 옛 상사 성이 나오지 않는다(10차 4순위)", () => {
    const bad: string[] = [];
    let moved = 0;
    for (let s = 1; s <= 300; s++) {
      const l = simulateLife(s);
      const bs = l.rows.flatMap((r) => (r.people ?? []).filter((x) => x.rel === "상사").map((x) => x.name)).filter((n, i, a) => a.indexOf(n) === i);
      if (bs.length < 2) continue;
      moved++;
      const lastBoss = bs[bs.length - 1];
      const oldSur = new Set(bs.slice(0, -1).map((n) => n[0]).filter((c) => c !== lastBoss[0]));
      const from = l.rows.findIndex((r) => (r.people ?? []).some((x) => x.rel === "상사" && x.name === lastBoss));
      l.rows.slice(from).forEach((r) => r.story.forEach((x) => { const m = x.text.match(bossRe); if (m) for (const t of m) if (oldSur.has(t[0]) && !x.text.includes(lastBoss)) bad.push(`${s}:${r.age} ${t}`); }));
    }
    expect(moved).toBeGreaterThan(10);
    expect(bad.slice(0, 10)).toEqual([]);
  });
});

// 2026-11-06 사용자 플레이 피드백: 선택이 연달아 나옴, 술자리 반복, 지원 안 했는데 면접 탈락, 졸업 갈림길 없이 취업
describe("선택 간격과 인과(1만 명)", () => {
  // 2026-11-10: 정해진 나이의 선택과 이어지는 이야기도 같은 간격 규칙을 받는다. 진로, 졸업, 은퇴, 창업, 불합격 뒤 선택은 구조 선택이라 이 집합에 넣지 않는다.
  const ASK = new Set<string>([...EVENTS.map((e) => e.id), ...Object.values(ARC_EVENTS).map((e) => e.id), ...CHOICES.map((c) => c.id)]);
  const REPEAT = new Set<string>([...EVENTS.map((e) => e.id), ...CHOICES.filter((c) => c.at === undefined).map((c) => c.id)]);
  const bad4 = forLives((s, l, bad) => {
      let lastAsk = -99;
      const cnt = new Map<string, number>();
      let lastCollege = -1;
      l.rows.forEach((r, i) => {
        const asked = r.story.map((x) => x.id).filter((id): id is string => !!id && ASK.has(id));
        if (asked.length > 0) {
          if (r.age - lastAsk < 2) bad.push(`${s}:${r.age} 선택 간격 ${r.age - lastAsk}해`);
          if (new Set(asked).size > 1) bad.push(`${s}:${r.age} 한 해 선택 ${[...new Set(asked)].join("/")}`);
          lastAsk = r.age;
          for (const id of new Set(asked)) if (REPEAT.has(id)) cnt.set(id, (cnt.get(id) ?? 0) + 1);
        }
        for (const x of r.story) if (x.text.includes("최종 면접에서 떨어졌습니다") && x.id === "shock_fail" && r.status !== "seeking" && r.status !== "prep") bad.push(`${s}:${r.age} 지원 없는 면접 탈락(${r.status})`);
        if (r.status === "college") lastCollege = i;
      });
      for (const [id, c] of cnt) if (c > (LIFE_MAX[id] ?? 2)) bad.push(`${s} ${id} ${c}번`);
      // 졸업(마지막 대학 해 다음 해)에 졸업 갈림길 줄이 있어야 한다. 박사 졸업과 학교 중 사망은 제외
      if (lastCollege >= 0 && lastCollege + 1 < l.rows.length && l.edu && l.edu.degree < 2) {
        const nx = l.rows[lastCollege + 1];
        if (nx.status !== "college" && !nx.story.some((x) => x.id === "edu_grad") && nx.status !== "military") bad.push(`${s}:${nx.age} 졸업 갈림길 없음(${nx.status})`);
      }
  });
  it("선택 카드는 한 해 한 장, 연속 해에 나오지 않고 같은 카드는 2번까지, 면접 탈락은 구직 중에만, 졸업 뒤엔 갈림길이 먼저다", () => {
    expect(bad4.slice(0, 10)).toEqual([]);
  });
});

// 2026-11-10 이야기 흐름 고치기: 준비 줄기, 군 복무 풀, 불합격 뒤 선택, 창업 대출과 채무 조정
describe("처지와 인과(1만 명)", () => {
  const byId = new Map<string, { when?: import("./content/types").Cond }>([...STORIES, ...CHOICES].map((d) => [d.id, d]));
  const evIds = new Set<string>([...EVENTS.map((e) => e.id), ...Object.values(ARC_EVENTS).map((e) => e.id)]);
  const bad5 = forLives((s, l, bad) => {
      for (const r of l.rows) {
        if (r.status !== "military") continue;
        for (const x of r.story) {
          const d = x.id ? byId.get(x.id) : undefined;
          if (d && !militaryOk(d, { status: "military" } as never)) bad.push(`${s}:${r.age} 군 복무 중 ${x.id}`);
          if (x.id && evIds.has(x.id) && x.id !== "military_year") bad.push(`${s}:${r.age} 군 복무 중 사건 ${x.id}`);
        }
      }
  });
  it("군 복무 중에는 군 풀과 예외 목록 밖의 이야기와 선택이 없다", () => {
    expect(bad5.slice(0, 10)).toEqual([]);
  });

  const bad6 = forLives((s, l, bad) => {
      let startup = -99;
      l.rows.forEach((r) => {
        const ids = r.story.map((x) => x.id);
        if (ids.includes("bigco_fail") && !ids.includes("bigco_retry")) bad.push(`${s}:${r.age} 불합격 뒤 선택 없음`);
        if (ids.includes("shop_open")) startup = r.age;
        if (ids.includes("debt_relief") && r.age - startup < 3) bad.push(`${s}:${r.age} 창업 뒤 ${r.age - startup}해 채무 조정`);
      });
  });
  it("대기업 불합격 뒤에는 같은 해에 선택 줄이 있고, 선택 없이 입사하지 않으며, 창업 뒤 3년 안에 채무 조정이 없다", () => {
    expect(bad6.slice(0, 10)).toEqual([]);
  });

  it("직접 고른 판(대기업 준비, 재도전)에서도 준비 중에는 재수 선택이 없고, 선택은 한 해 한 장이며 연속 해에 나오지 않는다", () => {
    const bad: string[] = [];
    const ASK = new Set<string>([...EVENTS.map((e) => e.id), ...Object.values(ARC_EVENTS).map((e) => e.id), ...CHOICES.map((c) => c.id)]);
    for (let s = 1; s <= PICKED; s++) {
      const run = lifeRun(s, { interactive: true });
      let r = run.next(undefined);
      while (!r.done) {
        const v = r.value;
        if (v.kind === "event") r = run.next(v.event.id === "track" ? 2 : v.event.id === "bigco_retry" ? 0 : undefined);
        else if (v.kind === "decision") r = run.next(v.default);
        else r = run.next(undefined);
      }
      const rows = r.value.rows;
      let prep = false;
      let lastAsk = -99;
      for (const row of rows) {
        const ids = row.story.map((x) => x.id);
        if (ids.includes("track") && ids.length > 0 && row.status !== "college") prep = true;
        if (row.status === "job" || row.status === "selfemp" || row.status === "retired") prep = false;
        if (prep && ids.includes("cu_ch_retake")) bad.push(`${s}:${row.age} 준비 중 재수 선택`);
        const asked = [...new Set(ids.filter((id): id is string => !!id && ASK.has(id)))];
        if (asked.length > 1) bad.push(`${s}:${row.age} 한 해 선택 ${asked.join("/")}`);
        if (asked.length > 0) {
          if (row.age - lastAsk < 2) bad.push(`${s}:${row.age} 선택 연속`);
          lastAsk = row.age;
        }
      }
    }
    expect(bad.slice(0, 10)).toEqual([]);
  }, 900000);
});

// 2026-11-11 수능 갈림길과 진로 갈림길, 군대 이야기 연결
describe("수능과 진로 갈림길 간격, 군대 연결", () => {
  it("직접 고른 판에서 수능(18세 질문)과 진로 갈림길 사이에 한 해 이상 쉬고, 진로 갈림길은 사라지지 않는다", () => {
    const bad: string[] = [];
    let asked = 0;
    for (let s = 1; s <= PICKED; s++) {
      const run = lifeRun(s, { interactive: true });
      const ev: [string, number][] = [];
      let r = run.next(undefined);
      while (!r.done) {
        const v = r.value;
        if (v.kind === "event") { ev.push([v.event.id, v.age]); r = run.next(undefined); }
        else r = run.next(v.kind === "decision" ? v.default : undefined);
      }
      const c = ev.find((e) => e[0] === "csat");
      const t = ev.find((e) => e[0] === "track");
      if (!c) continue;
      asked++;
      if (c[1] !== 18) bad.push(`${s}: 수능 질문 ${c[1]}세`);
      if (!t) bad.push(`${s}: 진로 갈림길 사라짐`);
      else if (t[1] - c[1] < 2) bad.push(`${s}: 수능 ${c[1]}세, 진로 ${t[1]}세 연속`);
    }
    expect(asked).toBeGreaterThan(PICKED * 0.66); // 1500판에서 1000판 넘게 묻던 비율
    expect(bad.slice(0, 10)).toEqual([]);
  }, 900000);

  let met = 0, back = 0;
  const asked: Record<string, [number, number]> = {};
  forLives((_s, l) => {
      const name = l.cast.find((c) => c.role === "전우")?.name;
      const rows = l.rows;
      if (name) {
        met++;
        if (rows.reduce((a, r) => a + r.story.filter((x) => x.text.includes(name)).length, 0) >= 2) back++;
      }
      const ids = rows.flatMap((r) => r.story.map((x) => x.id));
      for (const k of ["m_choice_first_leave", "m_choice_after_hours", "m_choice_before_discharge"]) {
        if (!ids.includes(k)) continue;
        const a = (asked[k] ??= [0, 0]);
        a[0]++;
        if (ids.some((i) => i?.startsWith("m_after_"))) a[1]++;
      }
  }, ARMY);
  it("군대 동기는 이름이 두 줄 이상에서 불리고, 군대 선택의 메모는 전역 뒤 줄로 이어진다(3000명)", () => {
    console.log(`[군대] 동기 ${met}명 중 이름 두 줄 이상 ${back}명, 선택 뒤 이어짐 ${JSON.stringify(asked)}`);
    expect(back / met).toBeGreaterThan(0.85);
    for (const [k, [n, hit]] of Object.entries(asked)) expect(n >= 20 ? hit / n : 1, k).toBeGreaterThan(0.5);
  });
});

// 가족 줄 조건 감사: 자식·배우자·부모 말은 그 사람이 있을 때만, 가족 칸(facts)과 이야기가 어긋나지 않는다
import { familyOf, parentsOf } from "./facts";
describe("가족 줄 조건(1만 명)", () => {
  const DEATH = /떠나|세상을|산소|기일|영정|장례|유품|상속|돌아가|부고|제사|추모|떠난/;
  const bad7 = forLives((s, l, bad) => {
      const fo = familyOf(s, l.sex, l.family);
      const leave = parentsOf(s, l.sex, fo.motherAge, fo.fatherAge).map((p) => p.deathAge - p.ageAtBirth);
      let married = false;
      for (const r of l.rows) {
        if (r.marital !== "single") married = true;
        const hadKids = r.children > 0;
        for (const x of r.story) {
          const t = x.text;
          if (!hadKids && /손주|자식|자녀/.test(t) && !/친구|동료|이웃|하시던|[가-힣][이가] (손주|자식)|사장님|손주 세대/.test(t)) bad.push(`${s}:${r.age} 자녀없음 ${t.slice(0, 40)}`);
          if (!married && r.marital === "single" && /남편|아내|배우자/.test(t) && !/만나|소개|이상형|결혼/.test(t)) bad.push(`${s}:${r.age} 배우자없음 ${t.slice(0, 40)}`);
          if (!DEATH.test(t)) {
            if (/(?<![할시])(어머니|어머님)/.test(t) && r.age >= leave[0]) bad.push(`${s}:${r.age} 어머니 별세 뒤 ${t.slice(0, 40)}`);
            if (/(?<![할시])(아버지|아버님)/.test(t) && r.age >= leave[1]) bad.push(`${s}:${r.age} 아버지 별세 뒤 ${t.slice(0, 40)}`);
          }
        }
        if (leave.some((d) => d === r.age) && !r.story.some((x) => x.id === "l1_parent_farewell" || x.id === "l1_parent_farewell_child") && r.age >= 1) bad.push(`${s}:${r.age} 부모 별세 해에 작별 줄 없음`);
      }
  });
  it("자식 말은 자녀가 있을 때만, 배우자 말은 혼인 이력이 있을 때만, 어머니와 아버지 말은 살아 계실 때만 나온다", () => {
    expect(bad7.slice(0, 15)).toEqual([]);
  });

  const bad8 = forLives((s, l, bad) => {
      const fo = familyOf(s, l.sex, l.family);
      const oldest = fo.older.length ? fo.older[fo.older.length - 1].age : 0;
      if (fo.motherAge - oldest < 20) bad.push(`${s} 어머니 ${fo.motherAge}세, 맏이와 ${oldest}살 차`);
      if (fo.order !== fo.older.length + 1 && fo.order < 4) bad.push(`${s} 순서 ${fo.order}와 위 형제 ${fo.older.length}명`);
      if (fo.fatherAge < fo.motherAge - 5) bad.push(`${s} 아버지 ${fo.fatherAge}세가 어머니 ${fo.motherAge}세보다 많이 어림`);
  });
  it("형제자매 나이와 어머니 출산 나이가 맞는다(맏이는 어머니 20세 이후에 태어남, 위 형제가 있으면 첫째가 아님)", () => {
    expect(bad8.slice(0, 10)).toEqual([]);
  });

  // 2026-11-06 사용자 결정: 지역 이동(이사) 장치를 없앤다. 출생지는 그대로다
  const bad9 = forLives((s, l, bad) => {
      if (l.moves.length > 0) bad.push(`${s} 이동 기록`);
      l.rows.forEach((r, i) => {
        const prev = i ? l.rows[i - 1] : null;
        const hadJob = l.rows.slice(0, i).some((x) => x.status === "job");
        for (const t of [...narrate(prev, r, hadJob).map((x) => x.text), ...r.story.map((x) => x.text)]) {
          if (/\(으\)로 (옮겼|올라갔)|순이동|시·도 간 이동/.test(t)) bad.push(`${s}:${r.age} ${t.slice(0, 30)}`);
        }
        if (r.story.some((x) => x.id === "move_young" || x.id === "move_late" || x.id === "cu_c_seoul_or_stay" || x.id === "cu_c_return_or_stay")) bad.push(`${s}:${r.age} 이동 카드`);
      });
  });
  it("인생 중간에 이사 줄과 이동 선택이 없다(지방 거점, 상경, 귀향)", () => {
    expect(bad9.slice(0, 10)).toEqual([]);
  });
});

// 연애 줄기(2026-11-06): 사귐이나 만남이 먼저 있어야 이별 줄이 나오고, 사귀는 중에는 새 소개팅 선택이 나오지 않는다
import { STORIES } from "./content";
describe("연애 줄기(1만 명)", () => {
  const isStart = (d: { sets?: string[]; vsets?: (string[] | undefined)[] }) => [...(d.sets ?? []), ...(d.vsets ?? []).flatMap((v) => v ?? [])].some((t) => t === "fm_met" || t === "dating");
  // 이야기로 시작이 드러나는 줄(사귐 시작 이야기, 엔진의 date_start)과 선택 카드(시작 선택지가 있는 카드)
  const START = new Set<string>(["date_start", ...STORIES.filter(isStart).map((d) => d.id), ...CHOICES.filter((c) => c.options.some((o) => (o.mem ?? []).some((t) => t === "fm_met" || t === "dating"))).map((c) => c.id)]);
  // 이야기 줄만으로 사귐이 확실한 경우(엔진 date_start, 이야기로 시작하는 줄)
  const SURE = new Set<string>(["date_start", ...STORIES.filter(isStart).map((d) => d.id)]);
  const bad10 = forLives((s, l, bad) => {
      let started = false, sure = false, sureAt = 0;
      for (const r of l.rows) {
        const ids = r.story.map((x) => x.id);
        if (sure && r.age - sureAt > 3) sure = false; // 이별 줄 없이 3년이 지나면 사귀는 중으로 보지 않는다
        if (ids.includes("fmc_blind_date") && sure) bad.push(`${s}:${r.age} 사귀는 중 새 소개팅`);
        if (ids.some((id) => id && START.has(id))) started = true;
        if (ids.some((id) => id && SURE.has(id))) { sure = true; sureAt = r.age; }
        if (ids.includes("fm_breakup") && !started) bad.push(`${s}:${r.age} 시작 없는 이별`);
        if (ids.some((id) => id === "fm_breakup" || id === "fm_lapse" || id === "partner")) { started = false; sure = false; }
      }
  });
  it("이별 줄은 사귐이나 만남이 앞에 있을 때만, 소개팅 선택은 사귀는 동안 나오지 않는다", () => {
    expect(bad10.slice(0, 10)).toEqual([]);
  });
});
