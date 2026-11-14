// 아이 결정 카드와 유산 장면(2026-11-13 2차 플레이 8번).
// 아이를 가질 수 있는 해에 "갖는다 / 조금 더 기다린다 / 난임 상담을 받아 본다 / 당분간 생각하지 않는다" 네 갈래로 묻는다.
// 기본 선택(0번)은 예전 "아이를 맞는다"와 같아 통계 보정(합계출산율, 어머니 나이 분포)은 그대로다.
// 유산 비율과 난임 상담 비용은 통계가 불확실해 게임 가정(D 등급)이다(docs/RESEARCH-SECOND-PLAY.md: 유산과 사산 25%대는 기사 값, 난임 본인부담 30%).
import type { LifeEvent } from "../events";

/** 아이 결정 카드. 첫째와 그다음 아이는 제목과 본문만 다르다 */
export function childEvent(age: number, children: number): LifeEvent {
  const nth = children === 0 ? "첫 아이" : children === 1 ? "둘째" : "다음 아이";
  return {
    id: "child_plan", major: true, p: 0, when: () => true, def: 0, layer: "L3", tags: ["가족", "출산"],
    title: children === 0 ? "아이를 가질까요?" : `${nth}를 맞을까요?`,
    body: `${age}세, ${nth}를 가질 수 있는 때가 왔습니다. 아이가 생기면 돈과 시간이 많이 듭니다. 지금이 아니어도 괜찮고, 마음이 정해지지 않았다면 기다려도 됩니다.`,
    options: [
      { label: "아이를 가져 본다", line: "둘이 오래 이야기한 끝에 아이를 가져 보기로 하고 병원에서 받은 엽산 통을 식탁 위에 올려 두었습니다.", tone: "plain", fx: { bond: 3, skill: -1 }, desc: "가족이 늘지만 돈과 시간과 잠이 줄어듭니다." },
      { label: "조금 더 기다린다", line: "아이는 한두 해 더 기다리기로 하고 통장과 집부터 먼저 정리하기로 했습니다.", tone: "plain", fx: { mind: 2, bond: -1 }, desc: "여유는 생기지만 나이가 들수록 임신이 어려워질 수 있습니다." },
      { label: "난임 상담을 받아 본다", line: "쉽게 소식이 없어 난임 상담을 예약하고 대기실에서 서로 말없이 손을 맞잡았습니다.", tone: "plain", fx: { bond: 3, mind: -2 }, cash: -300, desc: "도움을 받을 길이 열리지만 병원비와 마음의 부담이 따릅니다." },
      { label: "당분간 생각하지 않는다", line: "아이 이야기는 당분간 접어 두고 둘만의 시간과 일에 마음을 쓰기로 했습니다.", tone: "plain", fx: { mind: 3, bond: -2 }, desc: "지금의 삶은 지키지만 마음이 바뀔 때는 늦어질 수 있습니다." },
    ],
  };
}

/**
 * 결혼 결정 카드(2026-11-14 3차 플레이 2번): 결혼한다 / 미루고 함께 산다 / 조금 더 연애한다 / 헤어진다.
 * 기본 선택(0번)은 예전 "결혼한다"와 같아 자동으로 굴린 통계는 그대로다. 미룰 수 있는 횟수(left)가 0이면 미루는 두 갈래는 빠지고 [결혼한다, 헤어진다]만 남는다.
 */
export function marryEvent(age: number, partner: string, years: number, savings: string, left: number): LifeEvent {
  const together = years <= 0 ? "만난 지 얼마 되지 않았고" : `함께한 지 ${years}년이 되었고`;
  const stay = { label: "미루고 함께 산다", line: "결혼식은 미루고 일단 한집에서 함께 살아 보기로 하고 서로의 칫솔을 한 컵에 꽂았습니다.", tone: "plain" as const, fx: { mind: 1, bond: 2 }, desc: "혼인신고와 예식은 두 해 뒤로 미룹니다. 같이 사는 시간이 쌓입니다." };
  const more = { label: "조금 더 연애한다", line: "결혼은 한 해만 더 지켜보기로 하고 주말마다 서로의 동네를 오가며 만났습니다.", tone: "plain" as const, fx: { mind: 1 }, desc: "마음이 더 정해질 시간을 한 해 더 갖습니다." };
  return {
    id: "marry_plan", major: true, p: 0, when: () => true, def: 0, layer: "L3", tags: ["가족", "결혼"],
    title: "결혼할까요?",
    body: `${age}세, 결혼을 정할 때가 왔습니다. 상대는 ${partner}, ${together} 모아 둔 돈은 ${savings}입니다. 결혼은 돈과 살림과 두 집안이 함께 움직이는 일입니다. 지금이 아니어도 괜찮습니다.`,
    options: [
      { label: "결혼한다", line: "", tone: "good", fx: {}, desc: "혼인신고를 하고 함께 살림을 시작합니다." },
      ...(left > 0 ? [stay, more] : []),
      { label: "헤어진다", line: "오래 생각한 끝에 서로 헤어지기로 하고 같이 쓰던 물건을 나눠 담았습니다.", tone: "plain", fx: { mind: -3, bond: -3 }, desc: "관계를 정리합니다. 마음이 아프지만 혼자서 다시 시작합니다." },
    ],
  };
}

/** 유산 장면: 색 없이 존중하는 말투로 사실과 물건 하나만 둔다 */
export const MISCARRIAGE_LINES = [
  "병원에서 아이의 심장이 더는 뛰지 않는다는 말을 들었습니다. 돌아오는 길에 둘 다 말이 없었습니다.",
  "임신 소식을 알린 지 얼마 안 돼 유산을 겪었습니다. 미리 사 두었던 작은 양말을 서랍 깊이 넣었습니다.",
  "초기 진료에서 아이를 잃었다는 말을 들었습니다. 그날 저녁 밥상에는 숟가락 소리만 났습니다.",
];
