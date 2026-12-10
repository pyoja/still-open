import { describe, expect, it } from "vitest";
import { avatarColors } from "./avatar";
import { pickScene, sceneLabel, type SceneInput } from "./family";
import { drawRoomBackdrop, HOME_H, HOME_W, type HomeArt } from "./home";
import { BufferPainter } from "./painter";
import { dayColors } from "./palette";
import { petColors } from "./pets";
import { C, drawStage } from "./stage";

const HOMES: HomeArt[] = ["basement", "villa", "apartment", "house"];
const base: SceneInput = { age: 30, status: "job", marital: "single", children: 0, ownerHome: false };

class Recorder extends BufferPainter {
  colors = new Set<string>();
  rect(x: number, y: number, w: number, h: number, color: string) { this.colors.add(color.toUpperCase()); super.rect(x, y, w, h, color); }
}
function render(i: SceneInput, home: HomeArt = "apartment", t = 0, seed = 7) {
  const p = new Recorder(HOME_W, HOME_H);
  const placed = drawStage(p, pickScene(i), t, seed, home, i.ownerHome);
  return { p, placed, key: Array.from(p.data).join(",") };
}

/** 장면 6종 + 장소 변형을 모두 부르는 입력 모음 */
const CASES: [string, SceneInput][] = [
  ["0세", { ...base, age: 0, status: "baby", siblings: 1 }],
  ["돌잔치", { ...base, age: 1, status: "baby" }],
  ["유아", { ...base, age: 4, status: "baby", siblings: 3, parents: 1, sex: "female" }],
  ["초등", { ...base, age: 9, status: "school", siblings: 2 }],
  ["고등", { ...base, age: 17, status: "school", siblings: 1, sex: "female" }],
  ["대학", { ...base, age: 21, status: "college" }],
  ["군대", { ...base, age: 21, status: "military" }],
  ["고시원", { ...base, age: 25, status: "prep" }],
  ["직장", { ...base, age: 28 }],
  ["가게 음식", { ...base, age: 40, status: "selfemp", marital: "married", biz: "food" }],
  ["가게 카페", { ...base, age: 40, status: "selfemp", biz: "cafe" }],
  ["가게 소매", { ...base, age: 40, status: "selfemp", biz: "retail" }],
  ["가게 서비스", { ...base, age: 40, status: "selfemp", biz: "service" }],
  ["가족", { ...base, age: 42, marital: "married", children: 2, ownerHome: true }],
  ["대가족", { ...base, age: 52, marital: "married", children: 4, ownerHome: false, sex: "female" }],
  ["노년 집", { ...base, age: 71, status: "retired", marital: "widowed", children: 2 }],
  ["정자", { ...base, age: 72, status: "retired", marital: "widowed" }],
  ["요양", { ...base, age: 86, status: "retired", marital: "widowed" }],
];

describe("장면 선택(pickScene)", () => {
  const kind = (i: SceneInput) => pickScene(i).kind;
  it("나이·상태에 따라 장면 6종으로 나뉜다", () => {
    expect(kind({ ...base, age: 0, status: "baby" })).toBe("homeEarly");
    expect(kind({ ...base, age: 5, status: "baby" })).toBe("homeEarly");
    expect(kind({ ...base, age: 6, status: "school" })).toBe("school");
    expect(kind({ ...base, age: 18, status: "school" })).toBe("school");
    expect(pickScene({ ...base, age: 20, status: "college" }).place).toBe("campus");
    expect(pickScene({ ...base, age: 20, status: "military" }).place).toBe("base");
    expect(pickScene({ ...base, age: 26, status: "prep" }).place).toBe("room");
    expect(pickScene({ ...base, age: 30, status: "job" }).place).toBe("company");
    expect(pickScene({ ...base, age: 30, status: "selfemp" }).place).toBe("shop");
    expect(kind({ ...base, age: 36, marital: "married" })).toBe("family");
    expect(kind({ ...base, age: 36, children: 1 })).toBe("family");
    expect(kind({ ...base, age: 66, status: "retired" })).toBe("elder");
    expect(kind({ ...base, age: 40, status: "retired" })).toBe("elder");
  });
  it("가족 구성에 따라 인물 수와 나이 단계가 바뀐다", () => {
    const roles = (i: SceneInput) => pickScene(i).cast.map((c) => c.role);
    expect(roles({ ...base, age: 3, status: "baby" })).toEqual(["father", "self", "mother"]);
    expect(roles({ ...base, age: 3, status: "baby", parents: 1, siblings: 2 })).toEqual(["sibling", "sibling", "self", "mother"]);
    expect(roles({ ...base, age: 3, status: "baby", parents: 0 })).toEqual(["self"]);
    expect(roles({ ...base, age: 10, status: "school", siblings: 3 })).toEqual(["father", "mother", "sibling", "sibling", "sibling", "self"]);
    expect(roles({ ...base, age: 40, marital: "married", children: 2 })).toEqual(["self", "spouse", "child", "child"]);
    expect(roles({ ...base, age: 72, status: "retired", marital: "widowed", children: 2 })).toEqual(["self", "grandchild", "grandchild"]);
    expect(roles({ ...base, age: 72, status: "retired", marital: "married", children: 2, grandchildren: 1 })).toEqual(["self", "spouse", "grandchild"]);
    const fam = pickScene({ ...base, age: 40, marital: "married", children: 2 }).cast;
    expect(fam.map((c) => c.stage)).toEqual(["middle", "middle", "teen", "child"]);
    expect(pickScene({ ...base, age: 34, marital: "married", children: 2 }).cast.map((c) => c.stage)).toEqual(["young", "young", "child", "toddler"]);
    const kid = pickScene({ ...base, age: 8, status: "school", siblings: 2 }).cast;
    expect(kid.find((c) => c.role === "self")?.outfit).toBe("casual");
    expect(pickScene({ ...base, age: 15, status: "school" }).cast.at(-1)?.outfit).toBe("uniform");
    expect(pickScene({ ...base, age: 21, status: "military" }).cast[0].outfit).toBe("military");
  });
  it("범위 밖 값은 잘라서 받아들이고, 설명 문구를 만든다", () => {
    expect(pickScene({ ...base, age: 40, marital: "married", children: 99 }).cast).toHaveLength(6);
    expect(sceneLabel(pickScene({ ...base, age: 10, status: "school", siblings: 1 }))).toBe("학교 가는 길: 아버지, 어머니, 형제자매 1명, 나");
  });
});

describe("가운데 장면 그리기", () => {
  it.each(CASES)("%s: 160×90 을 빈틈없이 채우고 인물 수가 구성과 맞는다", (_n, inp) => {
    for (const home of HOMES) {
      const { p, placed } = render(inp, home);
      for (let i = 3; i < p.data.length; i += 4) expect(p.data[i]).toBe(255);
      expect(placed.map((q) => q.role)).toEqual(pickScene(inp).cast.map((c) => c.role));
      for (const q of placed) {
        expect(q.x).toBeGreaterThanOrEqual(0);
        expect(q.x + q.w).toBeLessThanOrEqual(HOME_W);
        expect(q.y).toBeGreaterThanOrEqual(0);
        expect(q.y + q.h).toBeLessThanOrEqual(HOME_H);
      }
    }
  });
  it("같은 입력·같은 시각이면 같은 그림이고, 시간이 흐르면 움직인다", () => {
    for (const [, inp] of CASES) {
      expect(render(inp, "villa", 4321, 2).key).toBe(render(inp, "villa", 4321, 2).key);
      expect(render(inp, "villa", 0, 2).key, JSON.stringify(inp)).not.toBe(render(inp, "villa", 1500, 2).key);
    }
  });
  it("서로 다른 단계·구성·집 종류는 다른 그림이다", () => {
    expect(new Set(CASES.map(([, inp]) => render(inp).key)).size).toBe(CASES.length);
    expect(new Set(HOMES.map((h) => render(CASES[13][1], h).key)).size).toBe(4);
    expect(render(CASES[13][1], "house", 0, 1).key).not.toBe(render(CASES[13][1], "house", 0, 2).key);
    const kids = [0, 1, 2, 3].map((n) => render({ ...base, age: 42, marital: "married", children: n }).placed.length);
    expect(kids).toEqual([2, 3, 4, 5]);
  });
  it("정해 둔 색만 쓴다", () => {
    const ok = new Set<string>([...dayColors(), ...avatarColors(), ...Object.values(C).map((c) => c.toUpperCase()), ...petColors()]);
    for (const h of HOMES) { const r = new Recorder(HOME_W, HOME_H); drawRoomBackdrop(r, h, 0); r.colors.forEach((c) => ok.add(c)); } // 방 배경은 home.ts 색
    for (const [n, inp] of CASES) for (const home of HOMES) {
      for (const c of render(inp, home, 800, 11).p.colors) expect(ok.has(c), `${n}/${home}: ${c}`).toBe(true);
    }
  });
});

describe("반려동물 장면(8차 N3)", () => {
  it("집과 마당 장면에는 반려동물이 그려지고, 일터에는 그려지지 않는다", () => {
    const home: SceneInput = { ...base, age: 40, status: "job", marital: "married", children: 1, ownerHome: true };
    for (const kind of ["dog", "cat", "bird", "rabbit", "fish"] as const) {
      expect(render({ ...home, pet: kind }).key).not.toBe(render(home).key);
    }
    // 9차 N1: 학교, 대학, 청년 장면에도 그려진다(초등학생 장면에 반려동물이 없던 지적)
    for (const [, inp] of CASES.filter(([n]) => ["초등", "고등", "대학"].includes(n))) expect(render({ ...inp, pet: "dog" }).key, JSON.stringify(inp)).not.toBe(render(inp).key);
    const work: SceneInput = { ...base, age: 30, status: "job" };
    expect(render({ ...work, pet: "dog" }).key).toBe(render(work).key);
  });
});
