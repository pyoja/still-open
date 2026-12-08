// 사람마다 따로 가는 사이(가족 깊이 M4, 2026-12-08). 관계 능력치(bond) 하나로 온 가족의 "사이"를 정하던 것을 사람별로 나눈다.
// 난수를 쓰지 않는다. 그해 이야기 줄 가운데 관계 효과(fx.bond)가 붙은 줄이 이름(또는 엄마, 아빠 호칭)을 부른 사람만 그만큼 움직인다.
// 아무도 부르지 않는 줄은 관계 능력치만 바꾸고 사람별 사이는 그대로 둔다.

/** 사이를 따로 세는 사람. key는 "엄마", "아빠", "배우자", "kid:<이름>", "sib:<이름>" */
export interface TiePerson { key: string; name: string }

const MOM = /엄마|어머니|어머님/;
const DAD = /아빠|아버지|아버님/;
const SPOUSE = /아내|남편|배우자/;

/** 이 글이 부르는 사람들의 key. 부모님은 두 분 다 */
export function tieTargets(text: string, people: TiePerson[]): string[] {
  const out: string[] = [];
  for (const p of people) {
    if (p.key === "엄마" ? MOM.test(text) || text.includes("부모님") : p.key === "아빠" ? DAD.test(text) || text.includes("부모님") : p.key === "배우자" ? SPOUSE.test(text) || (p.name.length >= 2 && text.includes(p.name)) : p.name.length >= 2 && text.includes(p.name)) out.push(p.key);
  }
  return out;
}

/** 관계 효과 1이 사이를 몇 칸 움직이는가 */
const STEP = 3;

/** 관계 효과 없이 그 사람을 부른 줄: 좋은 장면은 2칸, 나쁜 장면은 3칸 */
const TONE_STEP = { good: 2, bad: -3, plain: 0 } as const;

/** 올해 줄들로 사이를 움직인다(새 객체를 돌려준다). 처음 보는 사람은 관계 능력치(base)에서 시작하고, 한 해 동안 아무 줄에도 불리지 않은 사람은 base 쪽으로 2칸 돌아간다 */
export function moveTies(ties: Record<string, number>, lines: { text: string; tone?: "good" | "bad" | "plain"; fx?: { bond?: number } }[], people: TiePerson[], base = 50): Record<string, number> {
  const next = { ...ties };
  for (const p of people) if (next[p.key] === undefined) next[p.key] = Math.round(base);
  const named = new Set<string>();
  for (const l of lines) {
    const ks = tieTargets(l.text, people);
    ks.forEach((k) => named.add(k));
    const d = l.fx?.bond ? l.fx.bond * STEP : TONE_STEP[l.tone ?? "plain"];
    if (d) for (const k of ks) next[k] = Math.max(0, Math.min(100, next[k] + d));
  }
  for (const p of people) if (!named.has(p.key)) { const gap = Math.round(base) - next[p.key]; next[p.key] += Math.max(-2, Math.min(2, gap)); }
  return next;
}

/** 저장된 사이 값의 key로 사람 목록을 되살린다(배우자 이름은 따로 받는다) */
export function peopleOfTies(ties: Record<string, number>, spouse?: string): TiePerson[] {
  return Object.keys(ties).map((key) => ({ key, name: key === "배우자" ? (spouse ?? "") : key.includes(":") ? key.slice(key.indexOf(":") + 1) : "" }));
}

const jong = (w: string) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 !== 0; };

/** 선택지 아래 한 줄: "하늘과 사이 ↑". 관계 효과가 없거나 부르는 사람이 없으면 빈 문자열 */
export function tieHint(text: string, bond: number | undefined, people: TiePerson[], age: number): string {
  if (!bond) return "";
  const who = tieTargets(text, people).map((k) => (k === "엄마" ? (age < 20 ? "엄마" : "어머니") : k === "아빠" ? (age < 20 ? "아빠" : "아버지") : people.find((p) => p.key === k)!.name)).filter(Boolean);
  if (!who.length) return "";
  const last = who[who.length - 1];
  return `${who.join(", ")}${jong(last) ? "과" : "와"} 사이 ${bond > 0 ? "↑" : "↓"}`;
}

export const tieLabel = (v: number) => (v >= 75 ? "각별한 사이" : v >= 60 ? "가까운 사이" : v >= 40 ? "무난한 사이" : "서먹한 사이");
