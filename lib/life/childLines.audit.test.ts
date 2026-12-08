// 가족 깊이 S 단계 측정(REPORT=1 일 때만). "아이가 있는 해(막내가 0~18세) 중 아이 줄이 한 줄 이상 나온 해의 비율"과
// 부모님이 떠난 해에 작별 줄이 나왔는지, 한 분만 계신데 "부모님" 복수 문장이 나온 줄 수를 센다.
// 실행: REPORT=1 npx vitest run lib/life/childLines.audit.test.ts --silent=false
import { describe, it } from "vitest";
import { simulateLife } from "./simulate";
import { familyOf, parentsOf } from "./facts";

const N = Number(process.env.AUDIT_N ?? 1500);
const KID_WORD = /아이|아기|첫째|막내|둘째|셋째|아들|딸|자녀/;

describe.skipIf(!process.env.REPORT)("아이 줄 측정", () => {
  it("아이가 있는 해의 아이 줄 비율", () => {
    let kidYears = 0, hitLoose = 0, hitName = 0;
    let leaveYears = 0, farewell = 0, plural = 0, pluralBad = 0;
    for (let s = 1; s <= N; s++) {
      const life = simulateLife(s);
      const names = life.births.map((b) => b.name.slice(1));
      const fo = familyOf(s, life.sex, life.family);
      const leave = parentsOf(s, life.sex, fo.motherAge, fo.fatherAge).map((p) => p.deathAge - p.ageAtBirth);
      for (const row of life.rows) {
        const kids = life.births.filter((b) => row.age >= b.age && row.age - b.age <= 18);
        const texts = row.story.map((l) => l.text);
        if (kids.length > 0 && row.age < life.deathAge) {
          kidYears++;
          if (texts.some((t) => names.some((n) => t.includes(n)))) hitName++;
          if (texts.some((t) => KID_WORD.test(t) || names.some((n) => t.includes(n)))) hitLoose++;
        }
        if (leave.includes(row.age) && row.age > 0) {
          leaveYears++;
          if (row.story.some((l) => l.id?.startsWith("l1_parent_farewell"))) farewell++;
        }
        const alive = leave.filter((d) => row.age < d).length;
        for (const t of texts) if (/부모님/.test(t) && !/시부모님|양가|친정|떠나|세상을|장례|남기신|기일/.test(t)) { plural++; if (alive < 2) pluralBad++; }
      }
    }
    const pct = (a: number, b: number) => `${((100 * a) / Math.max(1, b)).toFixed(1)}%`;
    console.log([
      `인생 ${N}판`,
      `아이가 있는 해 ${kidYears}해`,
      `  아이 이름이 나온 해 ${hitName} (${pct(hitName, kidYears)})`,
      `  아이 낱말이나 이름이 나온 해 ${hitLoose} (${pct(hitLoose, kidYears)})`,
      `부모님이 떠난 해 ${leaveYears}해, 작별 줄 ${farewell} (${pct(farewell, leaveYears)})`,
      `"부모님" 복수 줄 ${plural}, 그중 두 분이 다 계시지 않은 해 ${pluralBad} (${pct(pluralBad, plural)})`,
    ].join("\n"));
  }, 600000);
});
