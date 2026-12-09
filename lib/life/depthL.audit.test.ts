// 가족 깊이 L 단계 측정(REPORT=1 일 때만). 사이 이름표 갈림, 부모님 오용, 손주 줄, 남은 사람들, 부모 시점 군대, 자녀가 먼저 떠난 비율.
// 실행: REPORT=1 npx vitest run lib/life/depthL.audit.test.ts --silent=false
import { describe, it } from "vitest";
import { simulateLife } from "./simulate";
import { tieLabel } from "./ties";
import { familyOf, parentsOf } from "./facts";
import { remaining } from "./remaining";
import { QX } from "./tables";

const N = Number(process.env.AUDIT_N ?? 1500);
const AT = process.env.AUDIT_AT ?? "50";
const pct = (a: number, b: number) => `${((100 * a) / Math.max(1, b)).toFixed(1)}%`;

describe.skipIf(!process.env.REPORT)("가족 깊이 L 측정", () => {
  it("사이 이름표", () => {
    let homes = 0, split = 0;
    const dist = new Map<string, number>();
    const allDist = new Map<string, number>();
    for (let s = 1; s <= N; s++) {
      const life = simulateLife(s);
      const row = AT === "end" ? [...life.rows].reverse().find((r) => r.ties) : life.rows.find((r) => r.age === Number(AT));
      if (!row?.ties) continue;
      for (const [k, v] of Object.entries(row.ties)) allDist.set(k.split(":")[0] + " " + tieLabel(v), (allDist.get(k.split(":")[0] + " " + tieLabel(v)) ?? 0) + 1);
      const kids = Object.entries(row.ties).filter(([k]) => k.startsWith("kid:")).map(([, v]) => tieLabel(v));
      if (kids.length < 2) continue;
      homes++;
      kids.forEach((l) => dist.set(l, (dist.get(l) ?? 0) + 1));
      if (new Set(kids).size > 1) split++;
    }
    console.log([`인생 ${N}판, ${AT === "end" ? "마지막 해" : AT + "살"}에 아이 둘 이상 ${homes}집, 아이마다 이름표가 갈린 집 ${split} (${pct(split, homes)})`,
      `  아이 이름표 분포: ${[...dist].map(([k, v]) => `${k} ${v}`).join(", ")}`,
      `  모든 사람 이름표: ${[...allDist].sort().map(([k, v]) => `${k} ${v}`).join(", ")}`].join("\n"));
  }, 600000);

  // 한 분만(또는 아무도) 안 계신 해에 "부모님" 복수 줄. 옛 측정(childLines.audit)과 같은 거름에, 바르게 쓴 줄을 따로 뺀다:
  // 두 분 다 떠난 뒤의 유산 줄, 지난 선택지 이름을 되짚는 줄, 친구의 부모님
  it("부모님 오용", () => {
    const OK = new Set(["l1_parent_inheritance", "recall_money", "y_c_friend_help"]);
    let plural = 0, bad = 0, badStrict = 0;
    const ids = new Map<string, number>();
    for (let s = 1; s <= N; s++) {
      const life = simulateLife(s);
      const fo = familyOf(s, life.sex, life.family);
      const leave = parentsOf(s, life.sex, fo.motherAge, fo.fatherAge).map((p) => p.deathAge - p.ageAtBirth);
      for (const row of life.rows) {
        const alive = leave.filter((d) => row.age < d).length;
        for (const l of row.story) {
          if (!/부모님/.test(l.text) || /시부모님|양가|친정|떠나|세상을|장례|남기신|기일|부모님 집/.test(l.text)) continue;
          plural++;
          if (alive >= 2) continue;
          bad++;
          const id = (l.id ?? "?").replace(/_\d+$/, "");
          if (OK.has(id) || OK.has(l.id ?? "")) continue;
          badStrict++; ids.set(l.id ?? "?", (ids.get(l.id ?? "?") ?? 0) + 1);
        }
      }
    }
    console.log([`"부모님" 복수 줄 ${plural}, 두 분이 다 계시지 않은 해 ${bad} (${pct(bad, plural)}), 바르게 쓴 줄을 뺀 오용 ${badStrict} (${pct(badStrict, plural)})`,
      `  오용 줄: ${[...ids].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(", ") || "없음"}`].join("\n"));
  }, 600000);

  it("2부: 손주, 남은 사람들, 부모 시점 군대, 아이가 먼저 떠난 비율, 내 운동부", () => {
    let long = 0, longG = 0, longGNew = 0, res = 0, sons = 0, sonLeave = 0, sonDis = 0, kids = 0, gone = 0, expGone = 0, old = 0, oldLines = 0, ath = 0;
    for (let s = 1; s <= N; s++) {
      const life = simulateLife(s);
      const ids = life.rows.flatMap((r) => r.story.map((l) => l.id ?? ""));
      if (life.deathAge >= 80 && life.births.length > 0) {
        long++;
        if (ids.includes("km_grand")) longG++;
        if (ids.some((x) => x === "km_gschool" || x === "km_gwed")) longGNew++;
      }
      if (remaining(life).length > 0) res++;
      if (life.deathAge >= 74 && life.births.some((b) => b.diedAt === undefined || b.age + b.diedAt > 74)) { old++; if (ids.includes("km_old")) oldLines++; }
      if (ids.includes("my_athlete")) ath++;
      const armyN = ids.filter((x) => x === "km_army").length;
      sons += armyN; sonLeave += ids.filter((x) => x === "km_leave").length; sonDis += ids.filter((x) => x === "km_discharge").length;
      for (const b of life.births) {
        kids++;
        if (b.diedAt !== undefined) gone++;
        const end = b.diedAt ?? life.deathAge - b.age;
        for (let a = 1; a <= end; a++) expGone += QX[b.sex][Math.min(a, 100)];
      }
    }
    console.log([`인생 ${N}판`,
      `  여든 넘게 산 부모 ${long}명: 손주 탄생 줄 ${longG} (${pct(longG, long)}), 손주 입학이나 결혼 줄 ${longGNew} (${pct(longGNew, long)})`,
      `  남은 사람들 칸이 보이는 결과 ${res} (${pct(res, N)})`,
      `  아들 입대 줄 ${sons}, 첫 휴가 ${sonLeave} (${pct(sonLeave, sons)}), 전역 ${sonDis} (${pct(sonDis, sons)})`,
      `  아이 ${kids}명 가운데 나보다 먼저 떠난 아이 ${gone} (${pct(gone, kids)}), 생명표 기댓값 ${expGone.toFixed(1)} (관측/기댓값 ${(gone / Math.max(1e-9, expGone)).toFixed(2)})`,
      `  74세 넘게 산 부모 ${old}명 가운데 노년 자녀 줄 ${oldLines} (${pct(oldLines, old)}), 내 운동부 줄이 나온 인생 ${ath} (${pct(ath, N)})`].join("\n"));
  }, 900000);
});
