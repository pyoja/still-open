import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// 게임 글의 반복 버릇 상한(2026-11-19 writing-auditor 실측 + 여유). 윤문하며 낮춘다.
const DIR = __dirname;
const FILES = readdirSync(DIR).filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts"));

// 따옴표 한 줄짜리 한글 문자열만 이야기 줄로 본다.
function lines(file: string): { n: number; t: string }[] {
  const out: { n: number; t: string }[] = [];
  readFileSync(join(DIR, file), "utf8").split(/\r?\n/).forEach((raw, i) => {
    const m = raw.match(/^\s*"(.*[가-힣].*)",?\s*$/);
    if (m) out.push({ n: i + 1, t: m[1] });
  });
  return out;
}

const ALL = FILES.map((f) => ({ f, s: lines(f) })).filter((x) => x.s.length >= 20);
const count = (s: { t: string }[], re: RegExp) => (s.map((x) => x.t).join("\n").match(re) || []).length;

const CAPS: [string, RegExp, number][] = [
  ["한참", /한참/g, 0],
  ["지만", /지만/g, 35],
  ["누군가/사람들", /누군가|사람들/g, 12],
  ["어깨", /어깨/g, 6],
  ["결국", /결국/g, 6],
  ["따뜻", /따뜻/g, 5],
  ["마음이/은/을", /마음이|마음은|마음을/g, 5],
  ["말없이", /말없이/g, 4],
  ["어느새", /어느새/g, 4],
  ["조금씩", /조금씩/g, 4],
  ["느껴졌/느꼈", /느껴졌|느꼈/g, 3],
  ["기뻤/뿌듯/서운", /기뻤|뿌듯|서운|설렜|벅찼/g, 3],
];

describe("게임 글 반복 버릇 상한", () => {
  for (const [name, re, cap] of CAPS) {
    it(`한 파일 안의 「${name}」은 ${cap}번 이하`, () => {
      for (const { f, s } of ALL) expect(count(s, re), `${f} ${name}`).toBeLessThanOrEqual(cap);
    });
  }

  it("같은 끝맺음이 4줄 이어지지 않고 3줄 연속은 파일당 7곳 이하", () => {
    const end = (t: string) => t.match(/(\S{1,4})[.?!"]*$/)?.[1] ?? "";
    let total = 0;
    for (const { f, s } of ALL) {
      let runs = 0;
      let i = 0;
      while (i < s.length) {
        let j = i;
        while (j + 1 < s.length && s[j + 1].n === s[j].n + 1 && end(s[j + 1].t) === end(s[i].t)) j++;
        expect(j - i + 1, `${f}:${s[i].n}`).toBeLessThan(4);
        if (j - i + 1 >= 3) runs++;
        i = j + 1;
      }
      expect(runs, f).toBeLessThanOrEqual(7);
      total += runs;
    }
    expect(total).toBeLessThanOrEqual(45);
  });
});
