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
    let leaveYears = 0, farewell = 0, plural = 0, pluralBad = 0, pluralOne = 0;
    const badIds = new Map<string, number>();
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
        for (const t of texts) if (/부모님/.test(t) && !/시부모님|양가|친정|떠나|세상을|장례|남기신|기일/.test(t)) { plural++; if (alive === 1) pluralOne++;
          if (alive < 2) { pluralBad++; const id = row.story.find((l) => l.text === t)?.id ?? "?"; badIds.set(id, (badIds.get(id) ?? 0) + 1); } }
      }
    }
    // 가족 깊이 M 단계 측정: 아이마다 이정표 줄(km_) 수, 아이가 묻는 카드(kq_)를 받았는지, 꿈 카드 대답이 첫 직장 때 되살아났는지
    let kidsLong = 0, kids3 = 0, kidsQd = 0, kidsQ = 0, kidsDream = 0, recalled = 0, kidsAdult = 0, adultNamed = 0;
    for (let s = 1; s <= N; s++) {
      const life = simulateLife(s);
      for (const b of life.births) {
        const nm = b.name.slice(1);
        const lines = life.rows.flatMap((r) => r.story.map((l) => ({ ...l, kidAge: r.age - b.age })));
        const mine = lines.filter((l) => l.text.includes(nm));
        if (life.deathAge - b.age >= 30) {
          kidsLong++;
          if (mine.filter((l) => l.id?.startsWith("km_")).length >= 3) kids3++;
        }
        if (life.deathAge - b.age >= 11) {
          kidsQd++;
          kidsQ += mine.some((l) => l.id?.startsWith("kq_")) ? 1 : 0;
        }
        const dream = mine.some((l) => l.id === "kq_dream");
        if (dream && mine.some((l) => l.id === "km_job" || l.id === "km_pro")) { kidsDream++; if (mine.some((l) => l.id === "km_recall")) recalled++; }
        if (life.deathAge - b.age >= 35) { kidsAdult++; if (mine.filter((l) => l.kidAge >= 19).length >= 3) adultNamed++; }
      }
    }
    const pct = (a: number, b: number) => `${((100 * a) / Math.max(1, b)).toFixed(1)}%`;
    console.log([
      `인생 ${N}판`,
      `아이가 있는 해 ${kidYears}해`,
      `  아이 이름이 나온 해 ${hitName} (${pct(hitName, kidYears)})`,
      `  아이 낱말이나 이름이 나온 해 ${hitLoose} (${pct(hitLoose, kidYears)})`,
      `부모님이 떠난 해 ${leaveYears}해, 작별 줄 ${farewell} (${pct(farewell, leaveYears)})`,
      `[M] 내가 아이 서른 살까지 산 아이 ${kidsLong}명 중 이정표 줄 3줄 이상 ${kids3} (${pct(kids3, kidsLong)})`,
      `[M] 내가 아이 열한 살까지 산 아이 ${kidsQd}명 중 아이 물음 카드를 받은 아이 ${kidsQ} (${pct(kidsQ, kidsQd)})`,
      `[M] 꿈 카드를 받고 첫 일자리까지 간 아이 ${kidsDream}명 중 첫 직장 때 대답이 되살아난 아이 ${recalled} (${pct(recalled, kidsDream)})`,
      `[M] 내가 아이 서른다섯 살까지 산 아이 ${kidsAdult}명 중 열아홉 살 뒤 이름이 3줄 이상 나온 아이 ${adultNamed} (${pct(adultNamed, kidsAdult)})`,
      `"부모님" 복수 줄 ${plural}, 그중 두 분이 다 계시지 않은 해 ${pluralBad} (${pct(pluralBad, plural)}), 한 분만 계신 해 ${pluralOne} (${pct(pluralOne, plural)})`,
      `  어긋난 줄 아이디: ${[...badIds].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => `${k} ${v}`).join(", ")}`,
    ].join("\n"));
  }, 600000);
});
