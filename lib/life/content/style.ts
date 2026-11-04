// 문체 검사기(이야기 개편 0단계). validate.ts가 "깨진 것"을 잡는다면, 여기서는 "어색한 것"을 센다.
// 1) 설명으로 끝나는 끝맺음(배웠습니다·느꼈습니다·마음이 ~습니다 …) — 물건·행동으로 끝내야 한다
// 2) 배우자 낱말인데 결혼 조건이 없음 — 혼자 사는 사람에게 "아내"가 나오면 안 된다
// 3) 글 분위기와 칩 부호가 반대 — tone good인데 칩 합이 −, tone bad인데 칩 합이 +(이야기 줄만. 선택지는 대가가 붙는 게 원칙이라 뺀다)
import type { ChoiceDef, StoryDef, Tone } from "./types";

export const EXPLAIN_END = /(알게 되었습니다|알게 됐습니다|깨달았습니다|배웠습니다|느꼈습니다|한 해였습니다|하루였습니다|시간이었습니다|기억으로 남았습니다|마음이 [가-힣]+(습니다|졌습니다|됐습니다))\.?$/;

const SPOUSE = /아내|남편|배우자|(?<!이웃집 |자녀 )부부/;
const SPOUSE_OK = new Set(["married", "widowed", "divorced"]);

export interface StyleReport {
  explainEnd: string[];
  spouseNoCond: string[];
  moodVsChip: string[];
}

const sum = (fx: Partial<Record<string, number>> | undefined) => Object.values(fx ?? {}).reduce((a: number, b) => a + (b ?? 0), 0);

function moodClash(tone: Tone | undefined, fx: Partial<Record<string, number>> | undefined): boolean {
  const s = sum(fx);
  return (tone === "good" && s < 0) || (tone === "bad" && s > 0);
}

export function styleReport(stories: readonly StoryDef[], choices: readonly ChoiceDef[]): StyleReport {
  const r: StyleReport = { explainEnd: [], spouseNoCond: [], moodVsChip: [] };
  for (const d of stories) {
    const married = (d.when?.marital ?? []).length > 0 && d.when!.marital!.every((m) => SPOUSE_OK.has(m));
    d.variants.forEach((v, i) => {
      const at = `${d.id}#${i}`;
      if (EXPLAIN_END.test(v)) r.explainEnd.push(at);
      if (SPOUSE.test(v) && !married) r.spouseNoCond.push(at);
      if (moodClash(d.vtone?.[i] ?? d.tone, d.vfx?.[i] ?? d.fx)) r.moodVsChip.push(at);
    });
  }
  for (const d of choices) {
    const married = (d.when?.marital ?? []).length > 0 && d.when!.marital!.every((m) => SPOUSE_OK.has(m));
    if (SPOUSE.test(d.body) && !married) r.spouseNoCond.push(`${d.id}.body`);
    d.options.forEach((o, i) => {
      const at = `${d.id}.o${i}`;
      if (EXPLAIN_END.test(o.line)) r.explainEnd.push(at);
      if (SPOUSE.test(o.line) && !married) r.spouseNoCond.push(at);
    });
  }
  return r;
}
