// 플레이 점검(npm run audit:play). REPORT=1 일 때만 돈다. 한 사람의 인생 로그에서 반복, 사귄 직후 이별, 투자 서술 편향, 반려동물 모순을 센다.
// 2026-11-19 play-round 스킬에서 호출. 숫자만 찍고 판정은 play-auditor 에이전트나 사람이 한다.
import { describe, it } from "vitest";
import { simulateLife } from "./simulate";

const N = Number(process.env.AUDIT_N ?? 1000);
const norm = (t: string) => t.replace(/[0-9,.]+/g, "#").replace(/\{[^}]*\}/g, "{}");

describe.skipIf(!process.env.REPORT)("플레이 점검", () => {
  it("로그에서 이상 징후를 센다", () => {
    const sameInLife = new Map<string, number>();
    const acrossLives = new Map<string, number>();
    let quickBreak = 0, loveStart = 0, riseNarr = 0, fallNarr = 0, petBad = 0, dupAmount = 0;
    for (let s = 1; s <= N; s++) {
      const life = simulateLife(s);
      const seen = new Set<string>();
      let lastStart = -99;
      for (const row of life.rows) {
        for (const l of row.story) {
          const k = norm(l.text);
          if (seen.has(k)) sameInLife.set(k, (sameInLife.get(k) ?? 0) + 1);
          seen.add(k);
          acrossLives.set(k, (acrossLives.get(k) ?? 0) + 1);
          if (/사귀(기|게)\s*시작|사귀기로|연애를 시작/.test(l.text)) { loveStart++; lastStart = row.age; }
          if (/헤어졌|헤어지(?!기 아쉬)/.test(l.text) && row.age - lastStart <= 1 && lastStart > 0) quickBreak++;
          if (/값이 크게 올라/.test(l.text)) riseNarr++;
          if (/값이 (크게 )?(떨어|내려|줄)/.test(l.text) && /(주식|펀드|코인|투자|굴린)/.test(l.text)) fallNarr++;
          if (/통장 [−-]?\d+만 원/.test(l.text) && /\d+만 원/.test(l.text.replace(/통장 [−-]?\d+만 원/, ""))) dupAmount++;
        }
      }
      const txt = life.rows.flatMap((r) => r.story.map((l) => l.text)).join("\n");
      if (/강아지를 (들|데려)/.test(txt) && !life.pet) petBad++;
    }
    const top = (m: Map<string, number>, n: number) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([t, c]) => `${c}\t${t.slice(0, 70)}`).join("\n");
    console.log(
      [
        `인생 ${N}판`,
        `사귐 시작 ${loveStart}건, 1년 안 이별 ${quickBreak}건`,
        `투자 크게 오름 서술 ${riseNarr}건, 크게 내림 서술 ${fallNarr}건`,
        `반려 모순(강아지 들였다는 글인데 pet 없음) ${petBad}판`,
        `금액 이중 표기 의심 ${dupAmount}건`,
        `한 인생 안에서 같은 문장이 되풀이된 상위 10:\n${top(sameInLife, 10)}`,
        `전체에서 가장 많이 나온 문장 상위 10:\n${top(acrossLives, 10)}`,
      ].join("\n"),
    );
  }, 1_200_000);
});
