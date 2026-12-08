// 집 갈림길(2026-11-13 2차 플레이 11번): 학교 앞, 혼자 살 집, 노년의 집.
// 신혼집은 결혼 다음 해 줄기(events.ts newlywed_home), 재계약은 events.ts rent_renewal이다. 집을 사는 결정(simulate.ts)은 따로 두고,
// 여기 카드는 소유율 통계에 손대지 않는 생활 선택이다. 노년 카드는 소유 여부와 자녀 유무에 맞는 선택지만 보인다(EventOption.when).
// 보증금과 월세 같은 돈은 통계가 없는 게임 가정(D 등급)이다.
import type { LifeEvent } from "../events";

export const HOME_EVENTS: LifeEvent[] = [
  {
    id: "home_campus", title: "학교 앞에서 살까요?", body: "집에서 학교까지 길이 멀어 통학이 하루를 다 가져갑니다. 지낼 곳을 정해야 합니다.", p: 0.25,
    when: (c) => c.status === "college" && c.age >= 20 && c.age <= 25,
    options: [
      { label: "집에서 통학한다", line: "새벽 첫 버스를 타고 두 시간씩 오가며 지하철에서 전공 책을 읽었습니다.", tone: "plain", fx: { bond: 2, health: -1 }, desc: "생활비는 아끼지만 하루가 길고 저녁 약속이 줄어듭니다." },
      { label: "기숙사에 들어간다", line: "기숙사 방 열쇠를 받고 모르는 룸메이트와 서랍장을 반씩 나눠 썼습니다.", tone: "plain", fx: { bond: 2, mind: -1 }, cash: -200, desc: "돈은 적게 들지만 규칙이 있고 방을 고를 수 없습니다." },
      { label: "학교 앞 원룸을 얻는다", line: "학교 앞 원룸 계약서에 도장을 찍고 열쇠 두 개를 내 주머니에 처음 넣었습니다.", tone: "plain", fx: { skill: 2, mind: -1 }, cash: -600, desc: "시간은 아끼지만 보증금과 월세가 나갑니다." },
    ], def: 0, tags: ["돈", "집", "학교앞"], cooldown: 99, layer: "L2",
  },
  {
    id: "home_alone", title: "혼자 살 집을 정할 때", body: "직장에 다닌 지 몇 해가 지났습니다. 부모님 집에서 계속 지낼지, 나가서 혼자 살지 정해야 합니다.", p: 0.12,
    when: (c) => (c.status === "job" || c.status === "selfemp") && c.marital === "single" && !c.owner && c.age >= 25 && c.age <= 35 && (c.parents ?? 2) >= 2, // "부모님 집"이라 두 분이 다 계실 때만(가족 깊이 M)
    options: [
      { label: "부모님 집에서 계속 지낸다", line: "출근길마다 부모님이 챙겨 주신 도시락 가방을 한 번 더 확인하고 현관을 나섰습니다.", tone: "plain", fx: { bond: 2, mind: -1 }, desc: "돈은 모이지만 마음 놓고 쉴 내 공간이 없습니다." },
      { label: "월세 원룸에서 독립한다", line: "월세 원룸 열쇠를 받고 첫날 밤 냉장고 소리만 들리는 방에서 라면을 끓였습니다.", tone: "plain", fx: { mind: 2, bond: -1 }, cash: -400, desc: "내 공간이 생기지만 월세와 외로움이 따라옵니다." },
      { label: "친구와 방을 나눠 쓴다", line: "친구와 월세를 반씩 나누고 거실에 빨래 건조대를 번갈아 펴며 살기 시작했습니다.", tone: "plain", fx: { bond: 2, skill: -1 }, cash: -200, desc: "월세는 줄지만 생활 습관을 맞춰야 합니다." },
    ], def: 0, tags: ["돈", "집", "독립"], cooldown: 99, layer: "L2",
  },
  {
    id: "home_senior", title: "나이 든 몸에 맞는 집", body: "계단과 관리비가 점점 버거워집니다. 앞으로 어디서 어떻게 살지 정해야 합니다.", p: 0.25,
    when: (c) => c.status === "retired" && c.age >= 66 && c.age <= 84,
    options: [
      { label: "지금 집에 계속 산다", line: "익숙한 계단을 난간을 잡고 오르내리며 지금 집에 계속 살기로 했습니다.", tone: "plain", fx: { mind: 2, health: -1 }, desc: "익숙함은 지키지만 집이 점점 몸에 버거워집니다." },
      { when: (c) => c.owner, label: "작은 집으로 줄여 간다", line: "관리하기 쉬운 작은 집으로 줄여 이사하며 오래된 가구 몇 개를 내놓았습니다.", tone: "plain", fx: { health: 2, mind: -1 }, desc: "관리와 비용은 줄지만 정든 집과 물건을 정리해야 합니다." },
      { when: (c) => c.children > 0, label: "자녀와 한 집에서 산다", line: "자녀 가족과 한 집에서 살기로 하고 방 하나를 내 짐으로 채웠습니다.", tone: "plain", fx: { bond: 3, mind: -2 }, desc: "곁에 사람이 있지만 생활 방식을 서로 맞춰야 합니다." },
      { label: "실버타운에 들어간다", line: "실버타운을 둘러보고 식당과 병원이 가까운 곳에 들어가기로 했습니다.", tone: "plain", fx: { health: 2, bond: -1 }, desc: "돌봄과 편의는 좋지만 보증금과 생활비가 큽니다." },
      { when: (c) => c.owner, label: "주택연금에 가입한다", line: "집을 담보로 주택연금에 가입하고 매달 들어오는 돈을 가계부 첫 줄에 적었습니다.", tone: "plain", fx: { mind: 2, bond: -1 }, desc: "집에 살면서 매달 돈이 나오지만 자녀에게 물려줄 몫이 줄어듭니다." },
    ], def: 0, tags: ["돈", "집", "노년집"], cooldown: 99, layer: "L2",
  },
];
