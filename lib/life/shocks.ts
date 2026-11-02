// 큰 충격과 큰 행운(2026-11-02 D13·D14: 나쁜 해도, 아주 좋은 해도 있어야 한다).
// 화면에 줄로 나오고 칩이 그대로 막대를 바꾼다. 허구의 사건이고 통계가 아니다. 별도 난수 줄기(root.fork("shock"))만 쓴다.
import type { States } from "./events";
import type { Marital, Status } from "./simulate";
import { P } from "./params";

export interface ShockCtx { age: number; status: Status; marital: Marital; children: number }
export interface Shock {
  id: string;
  text: string;
  tone: "good" | "bad";
  fx: Partial<States>;
  w: number;
  when?: (c: ShockCtx) => boolean;
}

const working = (c: ShockCtx) => c.status === "job" || c.status === "selfemp";

export const SHOCKS: Shock[] = [
  // ── 나쁜 일 ──
  { id: "illness", tone: "bad", w: 2, when: (c) => c.age >= 25, text: "큰 병을 얻어 한동안 병원 신세를 졌습니다. 몸도 마음도 크게 상했습니다.", fx: { health: -10, mind: -4 } },
  { id: "accident", tone: "bad", w: 1, when: (c) => c.age >= 10, text: "뜻밖의 사고를 당해 오래 회복해야 했습니다.", fx: { health: -9, mind: -3 } },
  { id: "betrayal", tone: "bad", w: 2, when: (c) => c.age >= 20, text: "믿었던 사람에게 배신당했습니다. 한동안 사람을 믿기 어려웠습니다.", fx: { mind: -8, bond: -6 } },
  { id: "breakup", tone: "bad", w: 2, when: (c) => c.age >= 17, text: "오래 가까웠던 사람과 멀어졌습니다. 빈자리가 오래 갔습니다.", fx: { bond: -8, mind: -5 } },
  { id: "bereave", tone: "bad", w: 2, when: (c) => c.age >= 25, text: "가까운 사람을 떠나보냈습니다. 한동안 아무 일도 손에 잡히지 않았습니다.", fx: { mind: -8, bond: -3 } },
  { id: "layoff", tone: "bad", w: 3, when: (c) => c.status === "job" && c.age >= 24, text: "회사 사정으로 일자리를 잃을 뻔한 한 해를 보냈습니다. 쌓아 둔 것이 흔들렸습니다.", fx: { skill: -6, mind: -6 } },
  { id: "burnout", tone: "bad", w: 2, when: working, text: "일에 치여 몸과 마음이 한꺼번에 무너졌습니다.", fx: { mind: -9, health: -4 } },
  { id: "fail", tone: "bad", w: 3, when: (c) => c.age >= 17 && c.age <= 32 && c.status !== "baby", text: "준비하던 일이 뜻대로 되지 않았습니다. 자신감이 많이 꺾였습니다.", fx: { mind: -7, skill: -2 } },
  { id: "scam", tone: "bad", w: 2, when: (c) => c.age >= 24, text: "그럴듯한 말에 속아 큰 손해를 봤습니다. 오래 자책했습니다.", fx: { mind: -8, bond: -2 } },
  { id: "slump", tone: "bad", w: 2, when: (c) => c.age >= 14, text: "이유 없이 모든 게 무겁게 느껴지는 한 해였습니다.", fx: { mind: -6, skill: -3 } },
  { id: "fall", tone: "bad", w: 1, when: (c) => c.age >= 55, text: "넘어져 크게 다친 뒤로 몸이 예전 같지 않습니다.", fx: { health: -10, mind: -3 } },
  { id: "lonely", tone: "bad", w: 2, when: (c) => c.age >= 60, text: "함께하던 사람들이 하나둘 곁을 떠나 집이 부쩍 조용해졌습니다.", fx: { bond: -8, mind: -4 } },
  // ── 좋은 일 ──
  { id: "chance", tone: "good", w: 3, when: (c) => c.age >= 20 && c.age <= 60, text: "뜻밖의 기회가 찾아왔고, 용기 내어 붙잡았습니다. 한 단계 뛰어올랐습니다.", fx: { skill: 8, mind: 3 } },
  { id: "recover", tone: "good", w: 2, when: (c) => c.age >= 20, text: "몸이 눈에 띄게 좋아졌습니다. 오랜만에 가볍게 하루를 보냈습니다.", fx: { health: 8, mind: 2 } },
  { id: "reunion", tone: "good", w: 2, when: (c) => c.age >= 18, text: "오래 소식이 끊겼던 사람과 다시 만났습니다. 마음이 환해졌습니다.", fx: { bond: 8, mind: 3 } },
  { id: "praise", tone: "good", w: 2, when: (c) => c.age >= 8, text: "애쓴 일이 크게 인정받았습니다. 스스로가 대견했습니다.", fx: { mind: 8, skill: 3 } },
  { id: "love", tone: "good", w: 2, when: (c) => c.age >= 18 && c.age <= 55, text: "좋은 인연을 만났습니다. 하루하루가 달라졌습니다.", fx: { bond: 8, mind: 4 } },
  { id: "grandkid", tone: "good", w: 2, when: (c) => c.age >= 55 && c.children > 0, text: "집안에 좋은 소식이 이어져 오랜만에 웃음이 끊이지 않았습니다.", fx: { bond: 7, mind: 5 } },
];

/** 해마다 쌓이고 닳는 것(일하며 역량이 쌓이고, 바쁘면 사람과 멀어지고, 나이 들면 몸이 닳는다)을 줄 하나로 보인다 */
export function yearFlow(c: { age: number; status: Status; marital: Marital }): { text: string; tone: "good" | "bad" | "plain"; fx: Partial<States> } | null {
  const learning = c.status === "school" || c.status === "college" || c.status === "military" || c.status === "job" || c.status === "selfemp";
  const skill = learning ? (c.age < 25 ? P.flowSkillYoung : c.age < 35 ? P.flowSkillMid : 0) : 0;
  const bond = c.age >= 20 ? -P.flowBond + (c.marital === "married" ? 1 : 0) : c.age >= 13 ? -1 : 0;
  const health = c.age < 30 ? 1 : c.age >= 75 ? -2 : c.age >= 60 ? (c.age % 2 === 0 ? -1 : 0) : c.age >= 40 ? (c.age % 4 === 0 ? -1 : 0) : 0;
  const mind = c.age >= 40 && c.age < 60 ? 1 : 0;
  if (!skill && !bond && !health && !mind) return null;
  const k = (skill > 0 ? 4 : 0) + (bond < 0 ? 2 : 0) + (health < 0 ? 1 : 0);
  const text = [
    "한 해가 무탈하게 지났습니다.", "나이 들며 몸이 예전 같지 않습니다.", "사람들과 조금씩 멀어졌습니다.", "사람도 몸도 챙기지 못한 한 해였습니다.",
    "일과 배움이 손에 익어 갔습니다.", "일은 늘었지만 몸이 따라 주지 않았습니다.", "일에 매달리는 사이 사람들과 조금 멀어졌습니다.", "일에 쫓겨 사람도 몸도 챙기지 못했습니다.",
  ][k];
  return { text, tone: k === 4 ? "good" : k === 0 ? "plain" : "plain", fx: { skill, bond, health, mind } };
}
