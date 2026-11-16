// 상태 효과(2026-11-17 D4 "약하게"): 막대가 확률을 조금 바꾼다. 중심값과 세기는 params.ts(D 등급 게임 가정).
// 중심값은 자동 인생의 평균 막대라, 높은 사람과 낮은 사람의 효과가 서로 지워져 평균(사망 나이, 이혼율)은 통계 그대로다.
import { P } from "./params";
import type { States } from "./events";

const clampMult = (m: number) => Math.min(P.stateMultClamp[1], Math.max(P.stateMultClamp[0], m));

/** 체력 → 그해 사망 확률 배율 */
export const mortMultOf = (health: number) => clampMult(1 - P.healthMortK * (health - P.healthCenter));

/** 관계와 행복 → 그해 이혼 확률, 연애 이별 확률 배율 */
export const sepMultOf = (bond: number, mind: number) => clampMult(1 - P.bondDivK * (bond - P.bondCenter) - P.mindDivK * (mind - P.mindCenter));

/** 해마다 행복이 50 쪽으로 돌아오는 몫(소수점 버림) */
export const mindPull = (mind: number) => Math.trunc((50 - mind) * (mind < 50 ? P.mindPull[0] : P.mindPull[1]));

/** 왼쪽 상태 칸 막대 설명(위 효과와 같은 내용, 한 줄씩) */
export const STATE_HELP: Record<keyof States, string> = {
  health: "낮을수록 큰 병으로 일찍 떠날 위험이 조금 오르고, 높을수록 조금 내립니다.",
  mind: `해마다 50 쪽으로 조금씩 돌아옵니다. ${P.mindLow} 아래면 번아웃이 더 잦고, 높으면 결혼과 연애가 조금 더 오래 갑니다.`,
  skill: "합격, 이직 같은 확률 선택과 수능 성적이 오릅니다.",
  bond: "높을수록 연애가 이어지고 이혼 위험이 조금 줄며, 낮으면 조금 늘어납니다.",
};
