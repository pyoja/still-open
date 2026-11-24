import { describe, expect, it } from "vitest";
import { lifeRun, type Life } from "./simulate";
import { SHOP_KIND_STORIES } from "./content/adult_shop_kinds";
import { SKIN_NAME } from "./shopSkin";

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

describe("분식집과 학원(13차 B안)", () => {
  it("업종 카드는 서로 다른 셋을 보이고 분식집과 학원도 나온다", () => {
    const seen = new Set<string>();
    for (let s = 1; s <= 300; s++) {
      const { offered } = pickKind(s, "");
      if (offered.length) { expect(new Set(offered).size).toBe(3); offered.forEach((o) => seen.add(o)); }
    }
    for (const n of Object.values(SKIN_NAME)) expect(seen.has(n)).toBe(true);
  }, 600_000);
  it("분식집을 고르면 가게 기록과 줄에 분식집 이야기가 붙고 수입 계산은 치킨집 숫자다", () => {
    let found = 0;
    for (let s = 1; s <= 300 && found < 3; s++) {
      const { life, offered } = pickKind(s, SKIN_NAME.bunsik);
      if (!offered.includes(SKIN_NAME.bunsik)) continue;
      found++;
      const shop = life.shops.find((x) => x.skin === "bunsik")!;
      expect(shop.path).toBe("chicken");
      expect(life.rows.flatMap((r) => r.story).some((x) => x.text.includes("분식집"))).toBe(true);
    }
    expect(found).toBeGreaterThan(0);
  }, 600_000);
  it("학원을 고르면 가게 기록과 줄에 학원 이야기가 붙고 수입 계산은 카페 숫자다", () => {
    let found = 0;
    for (let s = 1; s <= 300 && found < 3; s++) {
      const { life, offered } = pickKind(s, SKIN_NAME.academy);
      if (!offered.includes(SKIN_NAME.academy)) continue;
      found++;
      const shop = life.shops.find((x) => x.skin === "academy")!;
      expect(shop.path).toBe("cafe");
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
