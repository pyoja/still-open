// 직업 층(2026-12-09, intent/job-diversity.md): 직업마다 글이 있고, 조건이 지켜지고, 일생에서 이직과 은퇴 뒤 일자리가 실제로 나온다
import { describe, expect, it } from "vitest";
import { createRng } from "../engine/rng";
import { BRIDGE_LINES, JOB_MOVE_LINES } from "./content/career_lines";
import { OCC_LINES } from "./content/occupation_lines";
import { longLines } from "./content/style";
import type { Edu } from "./edu";
import { OCCS, perThousand, pickOcc, pickSeniorOcc } from "./occupation";
import { simulateLife } from "./simulate";
import type { Group } from "./workplace";

const GROUPS: Group[] = ["mfg", "it", "fin", "retail", "build", "logi", "food", "pro", "biz", "public", "edu", "health", "art", "svc", "agri"];
const univMed = { tier: 1, major: "의약", degree: "학사" } as unknown as Edu;

describe("직업 목록과 글", () => {
  it("직업마다 첫날, 일하는 장면, 떠나는 날 줄이 있고 남는 줄이 없다", () => {
    expect(OCCS.filter((d) => !OCC_LINES[d.id]).map((d) => d.id)).toEqual([]);
    expect(Object.keys(OCC_LINES).filter((k) => !OCCS.some((d) => d.id === k))).toEqual([]);
  });
  it("직업 줄, 이직 줄, 은퇴 뒤 일자리 줄이 두 문장, 80자를 넘지 않는다", () => {
    const fill = (t: string) => t.replace("{옛}", "한빛종합물류주식회사").replace("{새}", "서해바다정밀공업사").replace("{n}", "12").replace("{회사}", "서해바다정밀공업사").replace("{직업}", "반도체 공정 엔지니어");
    const texts = [...Object.values(OCC_LINES).flatMap((l) => [l.first, l.moment, l.leave]), ...JOB_MOVE_LINES.map(fill), ...BRIDGE_LINES.related.map(fill), ...BRIDGE_LINES.new.map(fill), ...BRIDGE_LINES.seek];
    expect(longLines(texts)).toEqual([]);
  });
  it("모든 직업이 출처 표에 있는 이름을 쓴다(1,000명당 1명 이상)", () => {
    for (const d of OCCS) expect(perThousand(d), d.id).toBeGreaterThanOrEqual(1);
  });
});

describe("직업 고르기 조건", () => {
  it("업종 묶음마다 고를 직업이 있다", () => {
    for (const g of GROUPS) expect(pickOcc(createRng(1), g, null, "서울", "male").g, g).toContain(g);
  });
  it("해녀는 제주 여성, 어부는 바닷가, 농부는 서울 밖에서만 나온다", () => {
    for (let i = 0; i < 400; i++) {
      const a = pickOcc(createRng(i), "agri", null, "서울", "male").id;
      expect(["haenyeo", "fisher", "farmer"]).not.toContain(a);
      expect(pickOcc(createRng(i), "agri", null, "대구", "male").id).not.toBe("haenyeo");
    }
  });
  it("의사, 약사는 의약 전공 대학 졸업자만 된다", () => {
    for (let i = 0; i < 400; i++) expect(["doctor", "pharm"]).not.toContain(pickOcc(createRng(i), "health", null, "서울", "female").id);
    const seen = new Set(Array.from({ length: 400 }, (_, i) => pickOcc(createRng(i), "health", univMed, "서울", "female").id));
    expect(seen.has("doctor")).toBe(true);
  });
  it("은퇴 뒤 다른 일은 하던 직업과 다르다", () => {
    for (let i = 0; i < 200; i++) expect(pickSeniorOcc(createRng(i), "서울", "male", "cleaner").id).not.toBe("cleaner");
  });
});

describe("일생 속 직업", () => {
  const lives = Array.from({ length: 120 }, (_, i) => simulateLife(i + 1));
  const ids = lives.flatMap((l) => l.rows.flatMap((r) => r.story.map((s) => s.id)));
  it("직장인으로 일한 해에는 직업이 붙는다", () => {
    const rows = lives.flatMap((l) => l.rows.filter((r) => r.status === "job" && r.company));
    expect(rows.filter((r) => !r.occ).length).toBe(0);
  });
  it("스스로 옮긴 이직 줄과 은퇴 뒤 일자리 줄이 나온다", () => {
    expect(ids.filter((x) => x === "job_move").length).toBeGreaterThan(50);
    expect(ids.filter((x) => x === "bridge_start").length).toBeGreaterThan(10);
  });
  it("은퇴 뒤 일자리는 70세를 넘기지 않는다", () => {
    for (const l of lives) for (const r of l.rows) if (r.age > 70) expect(r.story.some((s) => s.id === "bridge_start")).toBe(false);
  });
});
