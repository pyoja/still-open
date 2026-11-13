// 인생 기록의 색 규칙(2026-11-13 사용자: 80억분의 1처럼 특별한 날에만 색, 초록/빨강 도배 금지).
// 색은 특별한 날(결혼, 출산, 사별, 이혼, 창업, 폐업, 합격, 해고, 큰 돈 변동, 사망)에만 붙고,
// 색 줄이 이어지지 않으며, 최근 10줄 안에 많아야 2줄이다. 나머지는 기본색.
import type { LogLine } from "@/lib/life/narrate";

export type Color = "good" | "bad" | null;
type Row = Pick<LogLine, "text" | "tone" | "cash" | "help"> & { pick?: boolean };

const SPECIAL = /결혼|혼인|출산|아이를 낳|아이가 태어|첫 아이|태어났|사별|세상을 떠|숨을 거|이혼|창업|개업|가게를 (?:열|냈|닫)|폐업|합격|첫 직장|해고|실직|집을 샀|내 집|전역|사망|생을 마/;
/** 슬픈 일. 좋은 톤으로 잘못 붙어 있어도 초록이 되지 않고, 특별한 날이면 빨강 */
const SAD_BIG = /사별|세상을 떠|숨을 거|이혼|폐업|해고|실직|사망|생을 마/;
const SAD = /퇴사|떠났|이별|헤어|비어 있|쓸쓸|그리워|눈물|쪽지/;
/** 사망 줄은 간격 규칙과 상관없이 늘 칠한다 */
const DEATH = /세상을 떠|숨을 거|사망|생을 마/;
const BIG_CASH = 3000; // 만원. 이 이상 변동이면 큰 돈

export const isSpecial = (l: Pick<LogLine, "text" | "cash" | "help">) =>
  SPECIAL.test(l.text) || Math.abs(l.cash ?? 0) >= BIG_CASH || !!l.help;

/** 특별한 날이라면 어떤 색인지. 슬픈 말이 든 줄은 좋은 색을 받지 않는다 */
export function rawColor(l: Pick<LogLine, "text" | "tone" | "cash" | "help">): Color {
  if (!isSpecial(l) || l.tone === "plain") return null;
  if (l.tone === "good" && SAD_BIG.test(l.text)) return "bad";
  if (l.tone === "good" && SAD.test(l.text)) return null;
  return l.tone;
}

/** 시간 순서 줄(고른 줄 pick은 건너뜀)에 색을 붙인다. 결과 배열은 입력과 같은 길이 */
export function colorFlags(lines: Row[]): Color[] {
  const out: Color[] = [];
  const recent: boolean[] = []; // 최근 줄들이 칠해졌는지(pick 제외)
  for (const l of lines) {
    if (l.pick) { out.push(null); continue; }
    let c = rawColor(l);
    if (c && !DEATH.test(l.text)) {
      const prev9 = recent.slice(-9).filter(Boolean).length; // 이번 줄 포함 10줄 창
      if (recent[recent.length - 1] || prev9 >= 2) c = null;
    }
    recent.push(!!c);
    out.push(c);
  }
  return out;
}
