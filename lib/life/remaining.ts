// 결과 화면 "남은 사람들"(가족 깊이 L): 내가 떠난 뒤에도 사는 배우자, 자녀, 손주, 형제자매를 한 사람에 한 줄씩.
// 형제자매가 나보다 오래 사는지는 형제마다 따로 줄기로 생명표(QX)를 굴린다. 표시용이라 인생 결과와 지문에는 영향이 없다.
import { createRng } from "../engine/rng";
import { familyOf } from "./facts";
import type { Life } from "./simulate";
import { QX, type Sex } from "./tables";

export interface Remaining { key: string; text: string }

const ORDER = ["첫째", "둘째", "셋째", "넷째", "다섯째"];

/** 형제자매가 sibAgeAtMyDeath까지 살아 있는지. 내가 태어날 때 나이(from)부터 생명표를 굴린다 */
function outlives(seed: number, key: string, sex: Sex, from: number, sibAgeAtMyDeath: number): boolean {
  const r = createRng(seed).fork("sibend" + key);
  for (let a = Math.max(0, from); a <= sibAgeAtMyDeath; a++) if (r.chance(QX[sex][Math.min(a, 100)])) return false;
  return true;
}

export function remaining(life: Life): Remaining[] {
  const out: Remaining[] = [];
  const last = life.rows[life.rows.length - 1];
  const m = life.marriages[life.marriages.length - 1];
  if (last?.marital === "married" && m) {
    const years = life.deathAge - m.age;
    out.push({ key: "spouse", text: life.seed % 2 === 0 || years < 1 ? `${m.spouseName}, 배우자. 마지막 날까지 곁을 지켰습니다.` : `${m.spouseName}, 배우자. 같이 산 해를 세면 ${years}년입니다.` });
  }
  life.births.forEach((b, i) => {
    if (b.diedAt !== undefined) return;
    out.push({ key: `kid${i}`, text: `${b.name}, ${ORDER[i] ?? "자녀"}. 지금 ${Math.max(0, life.deathAge - b.age)}세입니다.` });
  });
  for (const g of life.grands ?? []) out.push({ key: `grand:${g.name}`, text: `${g.name}, 손주. 지금 ${Math.max(0, life.deathAge - g.bornAt)}세입니다.` });
  const fo = familyOf(life.seed, life.sex, life.family, life.custom?.name);
  fo.older.forEach((o, i) => {
    if (outlives(life.seed, "older" + i, o.sex, o.age, o.age + life.deathAge)) out.push({ key: `older${i}`, text: `${o.name}, ${o.term}. 장례에 와서 끝까지 자리를 지켰습니다.` });
  });
  const f = life.family;
  if (f.youngerAt !== null && f.youngerAt <= life.deathAge && outlives(life.seed, "younger", f.youngerSex, 0, life.deathAge - f.youngerAt))
    out.push({ key: "younger", text: `${f.youngerName}, ${f.youngerSex === "male" ? "남동생" : "여동생"}. 장례에 와서 끝까지 자리를 지켰습니다.` });
  return out;
}
