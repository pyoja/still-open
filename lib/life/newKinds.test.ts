import { describe, expect, it } from "vitest";
import { lifeRun, type Life } from "./simulate";
import { SHOP_KIND_STORIES } from "./content/adult_shop_kinds";
import { PATH_NAME } from "../engine/params";

/** 가게 업종 카드에서 지정한 업종 이름을 고르는 인생 */
function pickKind(seed: number, want: string) {
  const run = lifeRun(seed, { interactive: true });
  let r = run.next(undefined);
  let offered: string[] = [];
  while (!r.done) {
    const v = r.value;
    if (v.kind === "event" && v.event.id === "startup") r = run.next(0);
    else if (v.kind === "event" && v.event.id === "shop_kind") {
      offered = v.event.options.map((o) => o.label);
      const i = offered.indexOf(want);
      r = run.next(i >= 0 ? i : 0);
    } else r = run.next(v.kind === "decision" ? v.default : undefined);
  }
  return { life: r.value as Life, offered };
}

describe("분식집과 학원(정식 업종)", () => {
  it("업종 카드는 서로 다른 셋을 보이고 분식집과 학원도 나온다", () => {
    const seen = new Set<string>();
    for (let s = 1; s <= 300; s++) {
      const { offered } = pickKind(s, "");
      if (offered.length) { expect(new Set(offered).size).toBe(3); offered.forEach((o) => seen.add(o)); }
    }
    for (const n of [PATH_NAME.bunsik, PATH_NAME.academy]) expect(seen.has(n)).toBe(true);
  }, 600_000);
  it("분식집을 고르면 가게를 열었다는 줄과 분식집 이야기 줄이 붙는다", () => {
    let found = 0;
    for (let s = 1; s <= 300 && found < 3; s++) {
      const { life, offered } = pickKind(s, PATH_NAME.bunsik);
      if (!offered.includes(PATH_NAME.bunsik)) continue;
      found++;
      expect(life.rows.flatMap((r) => r.story).some((x) => x.id === "shop_open" && x.text.includes("분식집"))).toBe(true); // 가게가 은퇴까지 이어지면 shops에 안 남아 열었다는 줄로 확인한다
            expect(life.rows.flatMap((r) => r.story).some((x) => x.text.includes("분식집"))).toBe(true);
    }
    expect(found).toBeGreaterThan(0);
  }, 600_000);
  it("학원을 고르면 가게를 열었다는 줄과 학원 이야기 줄이 붙는다", () => {
    let found = 0;
    for (let s = 1; s <= 300 && found < 3; s++) {
      const { life, offered } = pickKind(s, PATH_NAME.academy);
      if (!offered.includes(PATH_NAME.academy)) continue;
      found++;
      expect(life.rows.flatMap((r) => r.story).some((x) => x.id === "shop_open" && x.text.includes("동네 학원"))).toBe(true); // 가게가 은퇴까지 이어지면 shops에 안 남아 열었다는 줄로 확인한다
            expect(life.rows.flatMap((r) => r.story).some((x) => x.text.includes("학원"))).toBe(true);
    }
    expect(found).toBeGreaterThan(0);
  }, 600_000);
  it("새 업종 이야기 줄은 각각 7개 이상, 변주 3개 이상", () => {
    for (const k of ["sk_bunsik_", "sk_academy_"]) {
      const l = SHOP_KIND_STORIES.filter((x) => x.id.startsWith(k));
      expect(l.length).toBeGreaterThanOrEqual(7);
      for (const x of l) expect(x.variants.length).toBeGreaterThanOrEqual(3);
    }
  });
});
