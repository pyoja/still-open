// 문체 검사기(이야기 개편 0단계). validate.ts가 "깨진 것"을 잡는다면, 여기서는 "어색한 것"을 센다.
// 1) 설명으로 끝나는 끝맺음(배웠습니다·느꼈습니다·마음이 ~습니다 …) — 물건·행동으로 끝내야 한다
// 2) 배우자 낱말인데 결혼 조건이 없음 — 혼자 사는 사람에게 "아내"가 나오면 안 된다
// 4) 선택 직후 줄이 다른 선택지의 이름(라벨)을 담음 — 고른 선택을 이어받지 않고 남의 선택을 말하는 줄(2026-11-11)
// 5) 이름 있는 조연({친구}, {전우} 같은 슬롯)이 한 곳에서만 나옴 — 되불리지 않는 이름은 소개만 하고 사라진다(2026-11-11)
// 6) 업종과 처지 낱말(군대, 공장)이 그 처지 조건 없이 쓰임(2026-11-11)
// 7) 한 줄이 MAX_SENTENCES 문장을 넘거나 한 문장이 MAX_SENTENCE_LEN 글자를 넘음(2026-11-11, 80억분의 1처럼 한 줄은 한 문장이 기본)
// 3) 글 분위기와 칩 부호가 반대 — tone good인데 칩 합이 −, tone bad인데 칩 합이 +(이야기 줄만. 선택지는 대가가 붙는 게 원칙이라 뺀다)
import { CAST_ROLES } from "./cast";
import type { ChoiceDef, Cond, StoryDef, Tone } from "./types";

export const EXPLAIN_END = /(알게 되었습니다|알게 됐습니다|깨달았습니다|배웠습니다|느꼈습니다|한 해였습니다|하루였습니다|시간이었습니다|기억으로 남았습니다|마음이 [가-힣]+(습니다|졌습니다|됐습니다))\.?$/;

/** 슬픈 줄의 위로 반전(2026-11-13): 슬픔을 곧바로 뒤집는 말. 오탐을 피하려 아주 좁게 잡았다 */
export const COMFORT_TWIST = /(눈물|슬픔|아픔|이별|사별|상실) 속에서도|그래도 괜찮았|오히려 좋았|위로가 됐습니다|눈 녹듯 사라졌/;

/** 한 줄(이야기 줄, 선택지 본문과 줄)의 최대 문장 수와 한 문장의 최대 글자 수(2026-11-11, 80억분의 1처럼 한 줄은 한 문장이 기본). 현재 분포: 한 문장 98%, 최장 80자 안쪽 */
export const MAX_SENTENCES = 2;
export const MAX_SENTENCE_LEN = 80;
const sentencesOf = (text: string) => text.split(/(?<=[가-힣)}"”'’][.?!])\s+/);
/** 문장 수나 길이가 상한을 넘는 줄. 어느 파일의 줄이든 글 목록만 넘기면 된다 */
export function longLines(texts: readonly string[]): string[] {
  return texts.filter((t) => { const ss = sentencesOf(t); return ss.length > MAX_SENTENCES || ss.some((x) => x.length > MAX_SENTENCE_LEN); });
}
/** 이야기 줄과 선택지(본문, 선택 직후 줄)의 글 전부 */
export function allLines(stories: readonly StoryDef[], choices: readonly ChoiceDef[]): string[] {
  return [...stories.flatMap((d) => d.variants), ...choices.flatMap((c) => [c.body, ...c.options.map((o) => o.line)])];
}

const SPOUSE = /아내|남편|배우자|(?<!이웃집 |자녀 )부부/;
const SPOUSE_OK = new Set(["married", "widowed", "divorced"]);

export interface StyleReport {
  explainEnd: string[];
  spouseNoCond: string[];
  moodVsChip: string[];
  /** 선택 직후 줄이 다른 선택지의 라벨 전체를 담음 */
  optionEcho: string[];
  /** 한 곳에서만 나오는 조연 슬롯 */
  castOnce: string[];
  /** 처지 조건 없이 쓰인 업종, 군대 낱말 */
  settingWord: string[];
  /** 친구 사이의 단계 낱말(친해졌다, 단짝이 됐다)이 그 단계 기억이 없는 줄에 쓰임(2026-11-13) */
  castStage: string[];
}

/** 친구 사이가 가까워졌다는 낱말은 만난 첫 줄이나 "친해짐, 단짝" 단계 줄에서만 쓴다 */
const STAGE_WORD = /친해(졌|져|지)|단짝이 (됐|되었|된)|가장 친한 친구가/;
const stageOk = (d: StoryDef, v: number) => !!d.sets?.includes("c_friend") || !!d.vsets?.[v]?.includes("c_friend") || !!d.sets?.some((m) => m.startsWith("c_friend_")) || (d.when?.mem !== undefined && d.when.mem.startsWith("c_friend_"));

/** 군대 낱말은 군 복무 중, 남성, 군 메모, 자녀 나이 조건 가운데 하나가 있어야 쓴다. 공장 낱말은 업종이나 가게 조건이 있어야 쓴다 */
const MIL_WORD = /신병|생활관|불침번|훈련소/; // 입대, 입영은 가족과 친구가 겪는 줄에도 쓰여 뺐다
const milOk = (w: Cond | undefined) => !!(w?.status?.includes("military") || w?.sex === "male" || w?.mem?.startsWith("mil_") || w?.kid);
const FACTORY_WORD = /공장|생산 ?라인|납기/;
const factoryOk = (w: Cond | undefined) => !!(w?.industry || w?.shop);
/** 라벨에서 끝의 "~한다/~간다" 같은 서술을 뺀 알맹이. 두 글자 이하면 비교하지 않는다 */
const labelCore = (label: string) => label.replace(/(을|를) ?[가-힣]+(한다|본다|간다|쓴다|만난다|보낸다|넣는다|받는다|있는다|잔다|쉰다)$/, "").trim();

const sum = (fx: Partial<Record<string, number>> | undefined) => Object.values(fx ?? {}).reduce((a: number, b) => a + (b ?? 0), 0);

function moodClash(tone: Tone | undefined, fx: Partial<Record<string, number>> | undefined): boolean {
  const s = sum(fx);
  return (tone === "good" && s < 0) || (tone === "bad" && s > 0);
}

export function styleReport(stories: readonly StoryDef[], choices: readonly ChoiceDef[]): StyleReport {
  const r: StyleReport = { explainEnd: [], spouseNoCond: [], moodVsChip: [], optionEcho: [], castOnce: [], settingWord: [], castStage: [] };
  const castUse = new Map<string, string[]>();
  const useCast = (text: string, at: string) => { for (const role of CAST_ROLES) if (text.includes(`{${role}}`)) castUse.set(role, [...(castUse.get(role) ?? []), at]); };
  for (const d of stories) {
    const married = (d.when?.marital ?? []).length > 0 && d.when!.marital!.every((m) => SPOUSE_OK.has(m));
    d.variants.forEach((v, i) => {
      const at = `${d.id}#${i}`;
      if (EXPLAIN_END.test(v)) r.explainEnd.push(at);
      if (SPOUSE.test(v) && !married) r.spouseNoCond.push(at);
      if (moodClash(d.vtone?.[i] ?? d.tone, d.vfx?.[i] ?? d.fx)) r.moodVsChip.push(at);
      useCast(v, d.id);
      if (v.includes("{친구}") && STAGE_WORD.test(v) && !stageOk(d, i)) r.castStage.push(at);
      if (MIL_WORD.test(v) && !milOk(d.when)) r.settingWord.push(`${at} 군대 낱말`);
      if (FACTORY_WORD.test(v) && !factoryOk(d.when)) r.settingWord.push(`${at} 업종 낱말`);
    });
  }
  for (const d of choices) {
    const married = (d.when?.marital ?? []).length > 0 && d.when!.marital!.every((m) => SPOUSE_OK.has(m));
    if (SPOUSE.test(d.body) && !married) r.spouseNoCond.push(`${d.id}.body`);
    d.options.forEach((o, i) => {
      const at = `${d.id}.o${i}`;
      if (EXPLAIN_END.test(o.line)) r.explainEnd.push(at);
      if (SPOUSE.test(o.line) && !married) r.spouseNoCond.push(at);
      useCast(o.line, d.id);
      d.options.forEach((other, j) => { const core = labelCore(other.label); if (j !== i && core.length >= 4 && o.line.includes(core)) r.optionEcho.push(`${at} (${j}번 선택지 말)`); });
    });
  }
  for (const [role, ids] of castUse) if (new Set(ids).size < 2) r.castOnce.push(`${role}: ${ids[0]}`);
  return r;
}
