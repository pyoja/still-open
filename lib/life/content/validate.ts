// 콘텐츠 검사기: 문장 모양·숫자·슬롯·효과 범위·근거 data id·무거운 주제 규칙을 한꺼번에 본다. 문제 목록을 돌려준다(빈 배열이면 통과).
import { cite } from "../../engine/data";
import { SLOTS } from "./pick";
import type { ChoiceDef, NoteDef, StoryDef } from "./types";

const FX_MAX = 10;
const SCENE = /피가|피를|때렸|맞았|폭행|칼|자해|목숨|죽이|죽었/;

function checkText(where: string, text: string, probs: string[]) {
  if (/\d/.test(text)) probs.push(`${where}: 문장에 숫자가 있음(통계처럼 보임) — "${text.slice(0, 20)}…"`);
  for (const m of text.matchAll(/\{([^}]*)\}/g)) if (!SLOTS.includes(m[1])) probs.push(`${where}: 모르는 슬롯 {${m[1]}}`);
  if (/\([가-힣]+\)/.test(text.replace(/\((이)\)가|\((은)\)는|\((을)\)를|\((과)\)와|\((으)\)로|\((이)\)라고/g, ""))) probs.push(`${where}: 처리되지 않는 괄호 조사 — "${text.slice(0, 20)}…"`);
}

function checkNote(where: string, n: NoteDef | undefined, probs: string[]) {
  if (!n) return;
  try {
    cite(n.id);
  } catch {
    probs.push(`${where}: note data id 없음 ${n.id}`);
    return;
  }
  try {
    if (n.text().length < 4) probs.push(`${where}: note 문장이 비어 있음`);
  } catch (e) {
    probs.push(`${where}: note 문장 생성 실패 ${(e as Error).message}`);
  }
}

function checkFx(where: string, fx: Partial<Record<string, number>> | undefined, probs: string[]) {
  for (const [k, v] of Object.entries(fx ?? {})) if (!["health", "mind", "skill", "bond"].includes(k) || Math.abs(v ?? 0) > FX_MAX) probs.push(`${where}: 효과 범위 밖 ${k}=${v}`);
}

export function validateContent(stories: readonly StoryDef[], choices: readonly ChoiceDef[]): string[] {
  const probs: string[] = [];
  const ids = new Set<string>();
  for (const d of [...stories, ...choices]) {
    if (ids.has(d.id)) probs.push(`${d.id}: id 중복`);
    ids.add(d.id);
    if (d.tags.length === 0) probs.push(`${d.id}: 태그 없음`);
    if (d.ages[0] > d.ages[1]) probs.push(`${d.id}: 나이 범위가 거꾸로`);
    if (d.at !== undefined && (d.at < d.ages[0] || d.at > d.ages[1])) probs.push(`${d.id}: at이 나이 범위 밖`);
  }
  for (const d of stories) {
    if (d.variants.length < 3) probs.push(`${d.id}: 변주 ${d.variants.length}개(3개 이상 필요)`);
    d.variants.forEach((v, i) => {
      checkText(`${d.id}#${i}`, v, probs);
      if (d.heavy) {
        if (SCENE.test(v)) probs.push(`${d.id}#${i}: heavy인데 장면 표현이 있음`);
      }
    });
    checkFx(d.id, d.fx, probs);
    checkNote(d.id, d.note, probs);
  }
  for (const d of choices) {
    if (d.options.length < 2 || d.options.length > 4) probs.push(`${d.id}: 선택지 ${d.options.length}개(2~4개)`);
    if (!d.options[d.def]) probs.push(`${d.id}: def가 선택지 밖`);
    checkText(`${d.id}.title`, d.title, probs);
    checkText(`${d.id}.body`, d.body, probs);
    d.options.forEach((o, i) => {
      checkText(`${d.id}.o${i}.label`, o.label, probs);
      checkText(`${d.id}.o${i}.line`, o.line, probs);
      checkFx(`${d.id}.o${i}`, o.fx, probs);
      if (d.heavy && SCENE.test(o.line)) probs.push(`${d.id}.o${i}: heavy인데 장면 표현이 있음`);
      // 기본 선택의 나중 일은 효과와 돈이 없는 메아리 줄(echo.ts)만 허용한다. 줄만 늘고 자동 인생(통계)은 그대로다(2026-11-12)
      const laterMoves = !!o.later && (o.later.cash !== undefined || Object.keys(o.later.fx ?? {}).length > 0);
      if (i === d.def && (o.cash !== undefined || o.chance || laterMoves || o.out)) probs.push(`${d.id}.o${i}: 기본 선택에 돈·확률·나중 일·처지 변화가 붙음`);
      if (o.desc) checkText(`${d.id}.o${i}.desc`, o.desc, probs);
      if (o.chance) { checkText(`${d.id}.o${i}.fail`, o.chance.fail.line, probs); checkFx(`${d.id}.o${i}.fail`, o.chance.fail.fx, probs); }
      if (o.later) { checkText(`${d.id}.o${i}.later`, o.later.line, probs); checkFx(`${d.id}.o${i}.later`, o.later.fx, probs); if (o.later.after < 1) probs.push(`${d.id}.o${i}: 나중 일은 한 해 뒤부터`); }
    });
    checkNote(d.id, d.note, probs);
  }
  return probs;
}
