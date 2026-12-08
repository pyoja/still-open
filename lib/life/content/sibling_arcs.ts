// 형제 이야기(가족 깊이 M5, 2026-12-08). {형제}는 손위가 있으면 손위, 없으면 동생을 이름까지 부른다.
// 줄기 1: 돈 부탁 카드 → 몇 해 안에 다툼(빌려줬거나 거절했을 때) → 몇 해 뒤 먼저 걸려 온 전화.
// 줄기 2: 부모 돌봄을 형제와 나누는 카드. 글은 humanize-korean으로 윤문했다.
import { choice, story } from "./define";
import type { ChoiceDef, ChoiceOption, StoryDef, Tone } from "./types";

const ADULT: [number, number] = [32, 70];

export const SIBLING_STORIES: StoryDef[] = [
  story("sib_quarrel_debt", ["가족", "형제다툼"], ADULT, [
    "돈 이야기를 꺼낸 날, {형제}(이)가 언제 갚으라고 한 적 있느냐며 언성을 높였습니다. 그 뒤로 형제 단체방에 둘의 말이 끊겼습니다.",
    "{형제}의 새 차 사진이 단체방에 올라온 날, 빌려준 돈 이야기를 꺼냈다가 크게 다퉜습니다.",
    "갚을 날을 다시 묻자 {형제}(이)가 지금 그 얘기를 하느냐고 했고, 통화는 거기서 끝났습니다.",
  ], { when: { sib: true, mem: "sib_lent", memAgo: [2, 5], noMem: "sib_cold" }, once: true, w: 6, sets: ["sib_cold"], tone: "bad", fx: { bond: -2, mind: -1 } }),
  story("sib_quarrel_refuse", ["가족", "형제다툼"], ADULT, [
    "{형제}(이)가 그때 한 번만 도와줬으면 됐다고 했습니다. 대꾸 대신 내가 전화를 먼저 끊었습니다.",
    "명절에 {형제}(과)와 같은 상에 앉았는데, 서로 반대쪽 끝에서 수저만 들었다 놓았습니다.",
    "{형제}(이)가 단체방을 나갔다는 알림이 떴습니다. 나간 날짜는 내 생일 다음 날이었습니다.",
  ], { when: { sib: true, mem: "sib_refused", memAgo: [1, 4], noMem: "sib_cold" }, once: true, w: 6, sets: ["sib_cold"], tone: "bad", fx: { bond: -2, mind: -1 } }),
  story("sib_first_call", ["가족", "형제전화"], ADULT, [
    "몇 해 만에 휴대폰에 {형제}의 이름이 떴습니다. 첫마디는 \"밥은 먹었어?\"였습니다.",
    "{형제}(이)가 먼저 전화를 걸어 와 날씨 이야기만 이십 분을 했습니다. 끊기 전에 다음 달 같이 밥을 먹자고 했습니다.",
    "{형제}에게 먼저 전화를 걸었습니다. 신호가 세 번 가고 {형제}(이)가 내 이름을 불렀습니다.",
  ], { when: { sib: true, mem: "sib_cold", memAgo: [4, 12] }, once: true, w: 6, recall: "{형제}(과)와 다툰 해", tone: "good", fx: { bond: 3, mind: 1 } }),
];

const o = (label: string, line: string, tone: Tone, fx: ChoiceOption["fx"], mem: string, extra: Partial<ChoiceOption> = {}): ChoiceOption => ({ label, line, tone, fx, mem: [mem], ...extra });

export const SIBLING_CHOICES: ChoiceDef[] = [
  choice("L2", "sib_money", ["가족", "형제돈"], [32, 58], "{형제}의 부탁", "{형제}(이)가 밤 열한 시에 전화를 걸어 오백만 원만 빌려 달라고 합니다. 월세가 석 달 밀렸다고 합니다.", [
    o("빌려준다", "다음 날 아침 {형제}의 통장으로 오백만 원을 보냈습니다. 답장은 고맙다는 세 글자였습니다.", "plain", { bond: 2, mind: -1 }, "sib_lent", { cash: -500 }),
    o("반만 보탠다", "이백오십만 원만 보내고 나머지는 어렵다고 했습니다. 수화기 너머로 삼십 초쯤 숨소리만 들리다가 알겠다는 대답이 왔습니다.", "plain", { bond: 1, mind: -1 }, "sib_half", { cash: -250 }),
    o("어렵다고 말한다", "지금은 어렵다고 하자 {형제}(이)가 먼저 전화를 끊었습니다.", "bad", { bond: -2, mind: 2 }, "sib_refused"),
  ], 2, { when: { sib: true, noMem: ["sib_lent", "sib_half", "sib_refused"] }, p: 0.3, cooldown: 40 }),
  choice("L2", "sib_care", ["가족", "형제돌봄"], [42, 70], "누가 모실까", "퇴원하는 {부모}(을)를 누가 모실지, {형제}(이)가 형제 단체방에 이야기를 꺼냈습니다.", [
    o("내가 모신다", "{부모}(을)를 우리 집 작은방으로 모셨습니다. {형제}(은)는 주말마다 반찬통을 들고 왔습니다.", "plain", { bond: 3, health: -1, mind: -1 }, "sib_care_home"),
    o("{형제}(과)와 요일을 나눈다", "{형제}(과)와 달력에 요일을 나눠 적었습니다. 화요일과 목요일, 토요일이 내 차례였습니다.", "plain", { bond: 2, mind: -1 }, "sib_care_split"),
    o("돈으로 보탠다", "요양 보호사 비용을 내가 맡겠다고 했습니다. {형제}의 답장은 \"알았어\" 한 줄뿐이었습니다.", "plain", { bond: -1, mind: 1 }, "sib_care_pay", { cash: -300 }),
  ], 1, { when: { sib: true, parents: [1, 2], noMem: ["sib_care_home", "sib_care_split", "sib_care_pay"] }, p: 0.3, cooldown: 40 }),
];

type Echo = NonNullable<ChoiceOption["later"]>;
const e = (line: string, tone: Tone = "plain"): Echo => ({ after: 1, line, tone });

/** 형제 카드의 메아리(echo.ts의 ECHO_LATERS에 합친다) */
export const SIBLING_ECHO: Record<string, Record<number, Echo>> = {
  sib_money: {
    0: e("{형제}(이)가 갚겠다던 달이 지났습니다. 둘 다 그 이야기를 꺼내지 않았습니다."),
    1: e("명절 상에서 {형제}(은)는 내 쪽으로 반찬 그릇을 말없이 밀어 주었습니다."),
    2: e("그해 명절에 {형제}(은)는 오지 않았고, 상에는 수저 한 벌이 덜 놓였습니다.", "bad"),
  },
  sib_care: {
    0: e("그해 저녁마다 작은방 문틈으로 라디오 소리가 새어 나왔습니다."),
    1: e("{형제}(이)가 자기 차례를 바꿔 달라고 한 날, 달력의 요일 칸에 처음으로 줄을 그었습니다."),
    2: e("{형제}(이)가 보내 준 사진 한 장으로 그 주 안부를 대신했습니다."),
  },
};
