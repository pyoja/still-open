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

// 흐름 줄 문장: 같은 줄이 해마다 반복되지 않게 몸·사람·일 조합마다 여러 문장을 둔다(k = 일 4 + 사람 2 + 몸 1)
const FLOW_BABY = [
  "젖니가 올라오고 하루가 다르게 무거워졌습니다.", "뒤집고 기고 일어서다 넘어지기를 되풀이했습니다.", "걸음마가 늘어 온 집 안이 놀이터가 됐습니다.", "말이 폭발해서 하루 종일 조잘댔습니다.",
  "키가 부쩍 자라 작년 옷이 맞지 않았습니다.", "밥을 흘리지 않고 먹게 됐습니다.", "공을 차다 넘어져도 금방 일어나 뛰었습니다.", "줄넘기를 처음 넘은 날 혼자 몇 번이나 뛰었습니다.",
  "바지 밑단이 짧아져 새로 샀습니다.", "감기 한 번 없이 한 해를 났습니다.", "달리기에서 반에서 앞쪽에 들었습니다.", "자전거 보조 바퀴를 떼고 처음 혼자 탔습니다.", "손발이 커져 신발을 또 바꿨습니다.",
];
const FLOW_TEXT: string[][] = [
  [],
  ["나이 들며 몸이 예전 같지 않습니다.", "계단이 조금 버겁게 느껴졌습니다.", "아침에 일어나면 어딘가 뻐근했습니다.", "무릎이 날씨를 먼저 알아챘습니다.", "안경 도수를 또 올렸습니다."],
  ["사람들과 조금씩 멀어졌습니다.", "연락하려다 미룬 이름이 늘었습니다.", "단체방 알림이 쌓이기만 했습니다.", "만나자던 약속이 몇 번 밀렸습니다.", "오랜 친구 소식을 남의 입으로 들었습니다."],
  ["사람도 몸도 챙기지 못한 한 해였습니다.", "끼니를 거르고 연락도 미룬 채 한 해가 갔습니다.", "바쁘다는 말이 입에 붙은 한 해였습니다.", "아프기 직전까지 달리다 겨우 멈췄습니다.", "쉬는 날에도 몸이 무거웠습니다."],
  ["배운 것이 조금씩 몸에 붙었습니다.", "어제 못 하던 것을 오늘 해냈습니다.", "모르는 게 줄어드는 재미를 알았습니다.", "한 걸음씩 실력이 쌓여 갔습니다.", "처음엔 낯설던 일이 어느새 손에 익었습니다."],
  ["일은 늘었지만 몸이 따라 주지 않았습니다.", "실력은 쌓였는데 몸은 지쳐 갔습니다.", "일이 손에 익는 만큼 피곤도 쌓였습니다.", "배우는 재미에 잠을 줄였습니다.", "잘하게 된 만큼 일도 늘었습니다."],
  ["일과 배움이 손에 익어 가는 사이 사람들과 조금 멀어졌습니다.", "일에 매달리는 사이 친구들과 연락이 뜸해졌습니다.", "실력은 늘었지만 만나는 사람은 줄었습니다.", "배우느라 약속을 몇 번 미뤘습니다.", "일이 재밌어질수록 사람 만날 틈이 줄었습니다."],
  ["일에 쫓겨 사람도 몸도 챙기지 못했습니다.", "일을 따라가다 몸과 사람을 놓친 한 해였습니다.", "퇴근하면 쓰러져 자기 바빴습니다.", "일은 늘었는데 남은 힘이 없었습니다.", "주말도 일 생각에 쉬지 못했습니다."],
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
  const pool = FLOW_TEXT[k] ?? FLOW_TEXT[2];
  const text = k === 0 ? FLOW_BABY[Math.min(c.age, FLOW_BABY.length - 1)] : pool[c.age % pool.length]; // 나이로 고르는 문장이라 이웃한 두 해는 늘 다르다
  return { text, tone: k === 4 ? "good" : "plain", fx: { skill, bond, health, mind } };
}
