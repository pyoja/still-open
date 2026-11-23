// 반려동물 줄기(2026-11-13): 들어온 해(fm_pet 기억) → 함께 사는 해 → 떠난 해(pet_gone 기억) → 떠난 뒤.
// 2026-11-14: 들이는 줄, 떠나는 줄, 종류와 이름 선택은 pet_cards.ts와 simulate.ts의 반려동물 카드가 맡는다(종류 기억 pet_dog 등).
// 여기 세 줄은 털, 병원 수첩, 밥그릇, 목줄 같은 개와 고양이 말이라 앵무새, 토끼, 물고기에게는 나오지 않는다.
import { story } from "./define";
import { NOT_DOGCAT } from "./pet_cards";
import type { StoryDef } from "./types";

export const PET_STORIES: StoryDef[] = [
  // ── 들어온 첫해 ──
  story("pet_first_year", ["가족", "반려첫해"], [20, 70], [
    "{반려종} {반려}(이)가 집에 온 첫 달에 신발장 문짝이 한 짝 상했습니다.",
    "{반려}(은)는 한동안 {이름}의 발소리만 따라다녔고 다른 방에는 들어오지 않았습니다.",
    "{반려}의 밥그릇을 놓을 자리를 못 정해 주방 한쪽에 신문지를 먼저 깔았습니다.",
    "{반려종} {반려}(이)가 쓴 첫 방석은 입던 티셔츠를 접은 것이었습니다.",
  ], { when: { mem: "fm_pet", memAgo: [0, 1], noMem: ["pet_gone", ...NOT_DOGCAT] }, once: true, w: 3, tone: "good", fx: { mind: 1, bond: 1 } }),

  // ── 함께 사는 해 ──
  story("pet_together", ["가족", "반려일상"], [22, 85], [
    "퇴근하면 {반려}(이)가 현관 매트에 먼저 와 앉아 있었습니다.",
    "{반려} 병원 수첩에는 접종 날짜가 해마다 한 줄씩 늘었습니다.",
    "{반려}의 털이 이불에도 외투에도 붙어 있어 사진을 찍으면 늘 같이 나왔습니다.",
    "휴가 계획은 {반려}를 맡길 곳부터 정해야 시작할 수 있었습니다.",
  ], { when: { mem: "fm_pet", memAgo: [2, 12], noMem: ["pet_gone", ...NOT_DOGCAT] }, cooldown: 3, tone: "good", fx: { mind: 1, bond: 1 } }),

  // ── 떠난 뒤(떠나는 줄은 카드 쪽 PET_LEAVE: 위로로 뒤집지 않고 물건으로 닫는다) ──
  story("pet_after", ["마음", "반려빈자리"], [31, 95], [
    "{반려}의 밥그릇은 싱크대 아래 칸에 엎어 둔 채 그대로입니다.",
    "{반려} 이름이 적힌 병원 수첩은 서랍 맨 아래에 있습니다.",
    "현관 신발장 옆에는 {반려}의 담요가 개켜져 있습니다.",
  ], { when: { mem: "pet_gone", memAgo: [3, 12], noMem: NOT_DOGCAT }, once: true, w: 3, tone: "bad", fx: { mind: -1 } }),
];
