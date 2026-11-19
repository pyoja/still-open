// 연애 줄기 이어짐(2026-11-06 이야기 공감 고치기 포크 2).
// 소개팅 선택(fmc_blind_date), 썸과 사내 연애 줄(fm_some 등)이 만남(fm_met)을 남기면 여기서 두 번째 만남과 그 뒤 갈림길이 이어진다.
// 만남이 끝나거나(fm_end) 만난 지 세 해가 지나면 엔진이 기억을 지우고, 다음 상대는 새 이름이다.
import { choice, story } from "./define";
import type { ChoiceDef, StoryDef } from "./types";

const SINGLE = { marital: ["single" as const] };

export const ROMANCE_CHOICES: ChoiceDef[] = [
  choice("L2", "fmc_second_date", ["사람", "두번째만남"], [22, 46], "{연인}과 한 번 더 만날까요?", "{연인}에게서 다시 만나자는 연락이 왔고, 답장 창을 열었다 닫기를 반복합니다.", [
    { label: "한 번 더 만난다", line: "{연인}(과)와 같은 골목의 식당에서 다시 만나 서로 메뉴를 먼저 골라 주었고, 헤어질 때 다음 주말 약속이 잡혔습니다.", tone: "good", fx: { mind: 2, bond: 1, health: -1 }, mem: ["dating"] },
    { label: "정중하게 거절한다", line: "{연인}에게 고마웠다는 문자를 보내고 마음을 접었고, 돌아온 답장은 짧고 다정했습니다.", tone: "plain", fx: { skill: 1, mind: 1, bond: -1 }, mem: ["fm_end", "fm_after"] },
    { label: "친구로 지내자고 한다", line: "{연인}에게 연인보다 친구로 지내 보면 좋겠다고 솔직하게 말했고, 읽음 표시가 뜨고 한나절이 지나 괜찮다는 답이 왔습니다.", tone: "plain", fx: { bond: 2, mind: -1 }, mem: ["fm_end", "fm_after"] },
  ], 0, { when: { ...SINGLE, mem: "fm_met", memAgo: [1, 2], noMem: "dating" }, p: 0.7, cooldown: 1 }),
  choice("L2", "fmc_dating_fork", ["마음", "연애갈림길"], [26, 62], "{연인}과의 앞날", "{연인}(과)와 만난 지 몇 해가 지나, 이 관계를 어떻게 이어 갈지 생각할 때가 됐습니다.", [
    { label: "지금처럼 계속 만난다", line: "지금처럼 {연인}(과)와 주말을 보내기로 했는데, 서두르지 않아도 편한 사이였습니다.", tone: "plain", fx: { bond: 1, mind: 1 } },
    { label: "함께 살기로 한다", line: "{연인}(과)와 한집에 살기로 해서, 칫솔 두 개가 놓인 욕실이 낯설다가 금세 익숙해졌습니다.", tone: "good", fx: { bond: 2, mind: -1 }, mem: ["fm_live"] },
    { label: "이쯤에서 정리한다", line: "{연인}(과)와 오래 이야기한 끝에 서로 다른 길을 가기로 하고 서로 고개를 끄덕였습니다.", tone: "bad", fx: { skill: 2, mind: -1 }, mem: ["fm_end", "fm_after"] },
  ], 0, { when: { ...SINGLE, mem: "dating", memAgo: [3, 15], noMem: ["fm_live", "fm_prop"] }, p: 0.3, cooldown: 8 }),
];

export const ROMANCE_STORIES: StoryDef[] = [
  story("fm_live_together", ["가족", "동거"], [26, 70], [
    "{연인}(과)와 함께 산 지 몇 해가 지나, 아침에 먼저 일어난 사람이 커피를 내리는 순서가 저절로 생겼습니다.",
    "{연인}의 가족 모임에 처음 같이 갔는데, 서먹하던 자리가 {연인}의 어머니가 건넨 반찬 이야기로 풀렸습니다.",
    "{연인}(과)와 장을 보다 같은 것을 두 번 샀지만, 냉장고가 가득 차는 것도 둘이 사는 맛이었습니다.",
  ], { when: { ...SINGLE, mem: "fm_live" }, tone: "good", fx: { bond: 2 }, cooldown: 4 }),
];
