// 선택지 균형 시험(기획: intent/balance-and-causality.md R1~R3). 한 번에 못 고치므로 "위반 수가 기준선보다 늘지 않는다"로 조인다.
// 2단계에서 선택지를 하나씩 고쳐 기준선을 0으로 내린다. 기준선을 올리는 변경은 허용하지 않는다.
import { describe, expect, it } from "vitest";
import { ARC_EVENTS, EVENTS, RETIRE_EVENT, STARTUP_EVENT, TRACK_EVENT, type EventOption } from "../events";
import { CHOICES, STORIES } from "./index";

type Fx = Partial<Record<"health" | "mind" | "skill" | "bond", number>>;
const sum = (fx: Fx) => Object.values(fx).reduce((a, b) => a + (b ?? 0), 0);
const plus = (fx: Fx) => Object.values(fx).reduce((a, b) => a + Math.max(b ?? 0, 0), 0);
const minus = (fx: Fx) => Object.values(fx).reduce((a, b) => a + Math.min(b ?? 0, 0), 0);

interface Opt { fx: Fx }
function violations(where: string, options: Opt[]): string[] {
  const out: string[] = [];
  const nets = options.map((o) => sum(o.fx));
  options.forEach((o, i) => {
    if (Object.keys(o.fx).length === 0 && options.length > 1) out.push(`${where}.o${i}: R1 효과 없음`);
    else if (plus(o.fx) === 0 && minus(o.fx) < 0) out.push(`${where}.o${i}: R2 −만 있음`);
  });
  const free = options.filter((o) => minus(o.fx) === 0 && plus(o.fx) > 0).length;
  if (free > 1) out.push(`${where}: R2 대가 없는 +가 ${free}개`);
  if (nets.some((n) => n < 0 || n > 2)) out.push(`${where}: R3 순이익 범위 밖 ${nets.join(",")}`);
  if (Math.max(...nets) - Math.min(...nets) > 1) out.push(`${where}: R3 선택지 차이 ${nets.join(",")}`);
  return out;
}

const all = (): string[] => {
  const v: string[] = [];
  for (const c of CHOICES) v.push(...violations(c.id, c.options));
  for (const e of [...EVENTS, ...Object.values(ARC_EVENTS), TRACK_EVENT, STARTUP_EVENT, RETIRE_EVENT]) v.push(...violations(`event:${e.id}`, e.options as EventOption[]));
  return v;
};

// 현재 기준선(2026-11-02 측정). 고칠 때마다 이 숫자를 내린다.
const BASELINE_CHOICE_VIOLATIONS = 0;

describe("선택지 균형 규칙 기준선", () => {
  it("위반 수가 기준선보다 늘지 않는다", () => {
    const v = all();
    console.log(`[balance] 선택 ${CHOICES.length}개 + 사건 ${EVENTS.length}개, 위반 ${v.length}건`);
    expect(v.length).toBeLessThanOrEqual(BASELINE_CHOICE_VIOLATIONS);
  });

  it("이야기 줄 가운데 효과 부호가 문장과 정반대인 알려진 쌍이 없다(T3 일부)", () => {
    const bad: string[] = [];
    // 부정 낱말이 있는데 모든 효과가 +, 또는 긍정 낱말만 있는데 모든 효과가 −
    const NEG = /거짓말|들켰|고장|다쳤|아팠|혼났|싸웠|잃어|떨어졌|망했|울었|무서/;
    const POS = /시원|웃었|칭찬|기뻤|행복|따뜻|친절|고마/;
    for (const s of STORIES) {
      if (!s.fx) continue;
      const net = sum(s.fx as Fx);
      if (net > 0 && s.variants.every((x) => NEG.test(x))) bad.push(`${s.id}: 부정 문장인데 효과가 +`);
      if (net < 0 && s.variants.every((x) => POS.test(x))) bad.push(`${s.id}: 긍정 문장인데 효과가 −`);
    }
    console.log(`[balance] T3 문장-효과 방향 어긋남 ${bad.length}건`);
    expect(bad.length).toBeLessThanOrEqual(BASELINE_T3);
  });
});

const BASELINE_T3 = 0;
