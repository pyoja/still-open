// 희귀 성장 줄기: 문 닫지 않고 오래 갈 가게가 아주 드물게 직원을 두고 회사로 큰다(simulate.ts가 기억 태그를 남긴다).
// 성장 확률과 소득 배율은 통계가 아닌 게임 가정값(params.ts, D등급)이다. 가게와 사람 이름은 모두 지어낸 것이다.
import { story } from "./define";
import type { StoryDef } from "./types";

const S = { status: ["selfemp" as const] };
/** 단계마다 그해에 반드시 보이도록 가중치를 아주 크게 준다(가게 일 줄이 쌓이면 "일" 영역 감점이 커서 200으로는 밀렸다) */
const W = 1e6;

export const SHOP_GROWTH_STORIES: StoryDef[] = [
  story("shop_grow_hire", ["일", "회사로"], [22, 75], [
    "{가게}에 처음으로 정직원 한 명이 출근했습니다. 첫 월급날 통장을 몇 번이나 들여다봤습니다.",
    "주문이 밀려 처음으로 정직원을 뽑았습니다. 근로계약서에 도장을 찍는 손이 떨렸습니다.",
    "혼자 하던 일을 나눌 첫 직원이 생겨 이름표를 하나 더 주문했습니다.",
  ], { when: { ...S, mem: "grow_hire", memAgo: [0, 0] }, once: true, w: W, tone: "good", fx: { mind: 2, skill: 1 } }),
  story("shop_grow_desk", ["일", "회사로"], [22, 75], [
    "처음 직원을 뽑던 날 책상이 모자랐는데, 이제는 의자까지 모자랍니다.",
    "직원이 다섯으로 늘자 책상이 모자라 접이식 탁자를 펴 놓고 일했습니다.",
    "새 직원이 첫 출근한 날 앉을 책상이 없어 제 자리를 내줬습니다.",
  ], { when: { ...S, mem: "grow_desk", memAgo: [0, 0] }, once: true, w: W, tone: "good", fx: { skill: 2 } }),
  story("shop_grow_corp", ["일", "회사로"], [22, 75], [
    "{가게}(을)를 법인으로 바꾸고 명함에 대표이사라는 말을 처음 새겼습니다.",
    "두 번째 매장을 여는 날 첫 직원이 점장이 되어 테이프를 함께 잘랐습니다.",
    "법인 등기를 마친 날 직원들과 둘러앉아 처음 문을 열던 날 이야기를 했습니다.",
  ], { when: { ...S, mem: "grow_corp", memAgo: [0, 0] }, once: true, w: W, tone: "good", fx: { mind: 3, bond: 1 } }),
];

/** 은퇴로 회사를 넘기는 해의 줄(endShop이 쓴다) */
export const growHandover = (sale: string) => `오래 함께한 직원에게 회사를 맡기고 대표 자리에서 물러났습니다. 지분을 넘기며 ${sale}을 받았습니다.`;
