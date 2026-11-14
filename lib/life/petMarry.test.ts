// 3차 플레이 1, 2번: 반려동물 선택 카드(petEvent)와 결혼 4갈래 카드(marryEvent)
import { describe, expect, it } from "vitest";
import { COMFORT_TWIST, longLines } from "./content/style";
import { marryEvent } from "./content/family_cards";
import { cleanPetName, KIND_MEM, NOT_DOG, NOT_DOGCAT, PET_ADOPT, PET_KINDS, PET_LEAVE, petCostMonthly, petEvent, petLifespan, speciesWeights } from "./content/pet_cards";
import type { LifeEvent } from "./events";
import { lifeRun, simulateLife, type Answer, type Life } from "./simulate";

type Picker = (ev: LifeEvent, nth: number) => Answer;
/** 직접 고르는 판: 고르는 함수가 undefined를 돌려주면 기본 선택 */
function play(seed: number, pick: Picker): { life: Life; asked: LifeEvent[] } {
  const run = lifeRun(seed, { interactive: true });
  const asked: LifeEvent[] = [];
  const seen = new Map<string, number>();
  let r = run.next(undefined);
  while (!r.done) {
    if (r.value.kind === "event") {
      const ev = r.value.event;
      asked.push(ev);
      const n = seen.get(ev.id) ?? 0;
      seen.set(ev.id, n + 1);
      r = run.next(pick(ev, n));
    } else r = run.next(undefined);
  }
  return { life: r.value, asked };
}
const dflt: Picker = () => undefined;
const lines = (l: Life) => l.rows.flatMap((r) => r.story.map((s) => ({ age: r.age, ...s })));

const findSeed = (id: string, ok: (l: Life) => boolean = () => true, max = 400) => {
  for (let s = 1; s <= max; s++) {
    const l = simulateLife(s);
    if (!ok(l)) continue;
    if (play(s, dflt).asked.some((e) => e.id === id)) return s;
  }
  throw new Error("카드가 나오는 씨앗을 못 찾음: " + id);
};

describe("반려동물 카드", () => {
  it("카드는 6갈래(5종 + 지금은 아니다), 이름칸이 있고, 값은 data에서 온다", () => {
    const ev = petEvent(30, 0, "보리");
    expect(ev.options).toHaveLength(6);
    expect(ev.options.map((o) => o.label)).toEqual([...PET_KINDS.map((k) => `${k}를 들인다`), "지금은 아니다"]);
    expect(ev.nameField).toEqual({ label: "이름", def: "보리", max: 6 });
    expect(petCostMonthly("강아지")).toBeGreaterThan(petCostMonthly("고양이"));
    expect(petLifespan("물고기")).toBeLessThan(petLifespan("강아지"));
    expect(speciesWeights().every((w) => w > 0)).toBe(true);
    expect(ev.options[0].desc).toContain("13.5만 원");
  });

  it("이름은 글자와 숫자만 여섯 글자까지, 비면 기본 이름", () => {
    expect(cleanPetName("  보리!!  ")).toBe("보리");
    expect(cleanPetName("가나다라마바사아")).toBe("가나다라마바");
    expect(cleanPetName("@#$")).toBeNull();
    expect(cleanPetName(undefined)).toBeNull();
  });

  it("들인 줄과 떠난 줄은 종류마다 변주가 세 가지 이상, 숫자와 위로 반전이 없다", () => {
    for (const k of PET_KINDS) {
      for (const set of [PET_ADOPT[k], PET_LEAVE[k]]) {
        expect(set.length).toBeGreaterThanOrEqual(3);
        expect(set.filter((t) => /\d/.test(t))).toEqual([]);
        expect(set.filter((t) => COMFORT_TWIST.test(t))).toEqual([]);
        expect(longLines(set)).toEqual([]);
        expect(set.filter((t) => /자살|목숨을 끊|죽고 싶/.test(t))).toEqual([]);
      }
    }
    // 개 줄이 아닌 종에는 산책, 털, 목줄이 없다
    for (const k of PET_KINDS.filter((x) => x !== "강아지" && x !== "고양이")) {
      expect([...PET_ADOPT[k], ...PET_LEAVE[k]].filter((t) => /산책|(?<!깃)털|목줄/.test(t))).toEqual([]);
    }
  });

  it("종류 기억 태그는 서로 겹치지 않고, 막는 목록이 맞다", () => {
    expect(new Set(Object.values(KIND_MEM)).size).toBe(5);
    expect(NOT_DOG).not.toContain(KIND_MEM.강아지);
    expect(NOT_DOGCAT).toEqual([KIND_MEM.앵무새, KIND_MEM.토끼, KIND_MEM.물고기]);
  });

  it("자동으로 굴리면 반려동물을 들이는 인생이 대략 4분의 1에서 5분의 2다", () => {
    let n = 0;
    let adopt = 0;
    for (let s = 1; s <= 500; s++) {
      const l = simulateLife(s);
      if (l.deathAge < 56) continue;
      n++;
      if (lines(l).some((x) => x.id === "fm_pet_adopt")) adopt++;
    }
    expect(adopt / n).toBeGreaterThan(0.2);
    expect(adopt / n).toBeLessThan(0.42);
  }, 240000);

  it("고른 종류와 이름이 들인 줄에 나오고, 종류 말만 나온다", () => {
    const seed = findSeed("pet_plan", (l) => l.deathAge > 70);
    for (let i = 0; i < 5; i++) {
      const { life } = play(seed, (ev) => (ev.id === "pet_plan" ? { i, name: "보리" } : undefined));
      const ls = lines(life);
      const adopt = ls.filter((x) => x.id === "fm_pet_adopt");
      expect(adopt, `${PET_KINDS[i]} 들인 줄`).toHaveLength(1);
      expect(adopt[0].text).toContain("보리");
      // 이 종에게 맞지 않는 반려동물 줄(개, 고양이용)은 나오지 않는다
      const petIds = new Set(["pet_first_year", "pet_together", "pet_after", "fm_pet_walk", "cu_pet_register", "cast_pet_daily", "cast_pet_old", "l3_pet_old", "l2_pet_dog"]);
      const gone = i >= 2 ? ls.filter((x) => petIds.has(x.id ?? "") && x.id !== "fm_pet_walk") : [];
      expect(gone.map((x) => x.id)).toEqual([]);
      if (i !== 0) expect(ls.some((x) => x.id === "fm_pet_walk")).toBe(false);
      // 종류에 맞는 평균 수명으로 떠난다(수명 0.8~1.2배, 오래 산 인생이면 떠난 줄이 있다)
      const a = adopt[0].age;
      const leave = ls.find((x) => x.id === "pet_leave");
      if (life.deathAge > a + Math.round(petLifespan(PET_KINDS[i]) * 1.2) + 1) {
        expect(leave, `${PET_KINDS[i]} 떠난 줄`).toBeDefined();
        const stay = leave!.age - a;
        expect(stay).toBeGreaterThanOrEqual(Math.round(petLifespan(PET_KINDS[i]) * 0.8));
        expect(stay).toBeLessThanOrEqual(Math.round(petLifespan(PET_KINDS[i]) * 1.2));
        expect(leave!.text).toContain("보리");
      }
    }
  }, 120000);

  it("이름을 비우면 기본 이름이 쓰이고, 지금은 아니다를 고르면 반려동물이 없다", () => {
    const seed = findSeed("pet_plan", (l) => l.deathAge > 70);
    const blank = lines(play(seed, (ev) => (ev.id === "pet_plan" ? { i: 1, name: "" } : undefined)).life).find((x) => x.id === "fm_pet_adopt");
    expect(blank).toBeDefined();
    const no = play(seed, (ev) => (ev.id === "pet_plan" ? 5 : undefined));
    const noLines = lines(no.life);
    expect(noLines.some((x) => x.id === "pet_plan")).toBe(true);
    // 다시 묻는 횟수는 최대 두 번
    expect(no.asked.filter((e) => e.id === "pet_plan").length).toBeLessThanOrEqual(2);
  }, 60000);

  it("기본 선택으로 한 판은 자동으로 굴린 인생과 같다", () => {
    const seed = findSeed("pet_plan");
    expect(play(seed, dflt).life).toEqual(simulateLife(seed));
  }, 60000);
});

describe("결혼 카드", () => {
  const base = (s: number) => simulateLife(s).marriages[0]?.age ?? -1;
  const seed = findSeed("marry_plan", (l) => l.marriages.length > 0 && l.marriages[0].age <= 40 && !l.marriages[0].remarriage && l.deathAge > 60);

  it("카드는 네 갈래이고 상대 이름, 함께한 햇수, 모은 돈이 보인다", () => {
    const ev = marryEvent(31, "민서", 3, "2,500만 원", 2);
    expect(ev.options.map((o) => o.label)).toEqual(["결혼한다", "미루고 함께 산다", "조금 더 연애한다", "헤어진다"]);
    expect(ev.body).toContain("민서");
    expect(ev.body).toContain("3년");
    expect(ev.body).toContain("2,500만 원");
    expect(marryEvent(31, "민서", 0, "0원", 0).options.map((o) => o.label)).toEqual(["결혼한다", "헤어진다"]);
    for (const o of ev.options.slice(1)) {
      expect(o.line).not.toMatch(/\d/);
      expect(COMFORT_TWIST.test(o.line)).toBe(false);
    }
    expect(longLines(ev.options.map((o) => o.line).filter(Boolean))).toEqual([]);
  });

  it("결혼한다를 고르면 기본과 같이 결혼한다", () => {
    const { life, asked } = play(seed, (ev) => (ev.id === "marry_plan" ? 0 : undefined));
    expect(life.marriages[0].age).toBe(base(seed));
    expect(asked.filter((e) => e.id === "marry_plan")).toHaveLength(1);
    const card = asked.find((e) => e.id === "marry_plan")!;
    expect(card.body).toContain(life.marriages[0].spouseName.slice(1));
  });

  it("조금 더 연애한다는 한 해 뒤, 미루고 함께 산다는 두 해 뒤에 다시 묻고 그때 결혼한다", () => {
    for (const [pick, years] of [[2, 1], [1, 2]] as const) {
      const { life, asked } = play(seed, (ev, nth) => (ev.id === "marry_plan" ? (nth === 0 ? pick : 0) : undefined));
      expect(asked.filter((e) => e.id === "marry_plan")).toHaveLength(2);
      expect(life.marriages[0].age).toBe(base(seed) + years);
      expect(lines(life).some((x) => x.id === "marry_plan")).toBe(true);
    }
  });

  it("미루기는 두 번까지, 세 번째 카드는 [결혼한다, 헤어진다] 둘뿐이다", () => {
    const { life, asked } = play(seed, (ev) => (ev.id === "marry_plan" ? 1 : undefined));
    const cards = asked.filter((e) => e.id === "marry_plan");
    expect(cards.map((c) => c.options.length)).toEqual([4, 4, 2]);
    expect(life.marriages).toHaveLength(0); // 세 번째에 1번(헤어진다)을 눌렀다
  });

  it("헤어진다를 고르면 결혼하지 않고 사귀던 사람이 다시 나타나지 않는다", () => {
    const { life, asked } = play(seed, (ev) => (ev.id === "marry_plan" ? 3 : undefined));
    expect(life.marriages).toHaveLength(0);
    expect(asked.filter((e) => e.id === "marry_plan")).toHaveLength(1);
    expect(life.rows.every((r) => r.marital === "single" && r.children === 0)).toBe(true);
    const at = lines(life).find((x) => x.id === "marry_plan")!.age;
    expect(lines(life).filter((x) => x.age > at && x.id === "date_start")).toEqual([]);
  });

  it("마지막 선택이 세 번째 카드에서 결혼한다면 결혼한다", () => {
    const { life } = play(seed, (ev, nth) => (ev.id === "marry_plan" ? (nth < 2 ? 1 : 0) : undefined));
    expect(life.marriages[0].age).toBe(base(seed) + 4);
  });
});

// 2026-11-14 사용자: 반려동물 카드는 다른 카드와 같은 해에 뜨지 않는다. 집은 미혼 30세 전에 사지 않고, 결혼하면 1~3년 안에 "살까 말까"를 묻는다
describe("반려동물 카드 겹침과 집 사는 때", () => {
  it("반려동물 카드가 나온 해에는 다른 카드가 없고, 미혼은 30세 전에 집을 사지 않으며, 결혼 뒤 첫 집 카드는 대부분 1~3년 차에 뜬다", () => {
    let petYears = 0, petPair = 0, earlySingleBuy = 0, wed = 0, wedIn13 = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const run = lifeRun(seed, { interactive: true });
      const cards: Record<number, string[]> = {};
      let wedAge = -1, firstHome = -1;
      for (;;) {
        const r = run.next(undefined);
        if (r.done) break;
        const s = r.value;
        if (s.kind === "event") {
          (cards[s.age] ??= []).push(s.event.id);
          if (s.event.id === "home" && wedAge >= 0 && firstHome < 0) firstHome = s.age - wedAge;
        } else if (s.kind === "year") {
          if (s.row.events.includes("결혼") && wedAge < 0) wedAge = s.row.age;
          if (s.row.events.includes("집 장만") && s.row.marital !== "married" && s.row.age < 30) earlySingleBuy++;
        }
      }
      for (const ids of Object.values(cards)) if (ids.includes("pet_plan")) { petYears++; if (ids.length > 1) petPair++; }
      if (wedAge >= 0 && firstHome >= 0) { wed++; if (firstHome >= 1 && firstHome <= 3) wedIn13++; }
    }
    expect(petYears).toBeGreaterThan(20);
    expect(petPair).toBe(0);
    expect(earlySingleBuy).toBe(0);
    expect(wedIn13 / wed).toBeGreaterThan(0.5);
  }, 300000);
});
