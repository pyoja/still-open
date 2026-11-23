// 연애 카드(2026-11-17 C단계, D3: 「80억분의 1」을 최대한 따라 함).
// 혼자이고 사귀는 사람이 없을 때 20~40세 약 4년에 한 번, 41~60세 한두 번 나온다. 선택지는 "만나 본다"와 평범한 거절 둘뿐이다.
// 상대의 이름, 나이, 직업, 성격은 엔진이 한 번 정해 그 판 내내 그대로 쓴다. 모두 지어낸 사람이다.
import type { LifeEvent } from "../events";
import { nativeAge } from "./pick";

export type LoveKind = "match" | "chance" | "office" | "old" | "late" | "again";

/** 상대 직업(지어낸 보통 직업). 한 번 정하면 바뀌지 않는다 */
export const LOVE_JOBS = [
  "간호사", "초등학교 교사", "디자이너", "개발자", "회계사무소 직원", "약사", "은행원", "마케터", "물리치료사",
  "건축 설계사", "영양사", "번역가", "구청 공무원", "편집자", "물류회사 직원", "연구원", "카페 사장", "방송국 작가",
];
/** 상대 성격 한 구절("~ 사람입니다" 앞) */
export const LOVE_TRAITS = [
  "다정하고 말수가 적은", "잘 웃고 계획이 많은", "꼼꼼하고 무던한", "솔직하고 털털한",
  "책임감이 강하고 조용한", "호기심이 많고 이야기를 좋아하는", "느긋하고 배려가 깊은", "부지런하고 고집이 있는",
];

export interface LoveWho { /** 성 뺀 이름 */ name: string; age: number; job: string; trait: string }

const jong = (w: string) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 !== 0; };
const wa = (n: string) => n + (jong(n) ? "과" : "와");
const ga = (n: string) => n + (jong(n) ? "이" : "가");
const eul = (n: string) => n + (jong(n) ? "을" : "를");
const ira = (n: string) => n + (jong(n) ? "이라는" : "라는");

/**
 * 연애 카드 한 장. def가 0이면 기본이 "만나 본다"(자동 인생에서 결혼할 운명인 사람의 만남), 1이면 "이번엔 넘긴다".
 * by: 소개해 주는 사람(중매나 소개), prev: 옛 인연과의 사이(옛 인연), scene: 그해 이야기에 붙이는 한 문장(없으면 빈 문자열)
 */
export function loveEvent(kind: LoveKind, who: LoveWho, scene: string, def: 0 | 1, by = "오랜 친구", prev = "예전에 잠깐 알던"): LifeEvent {
  const n = who.name;
  const info = `${nativeAge(who.age)} ${who.job}이고 ${who.trait} 사람입니다.`;
  const T: Record<LoveKind, { title: string; lead: string; yes: string; yesLine: string; noLine: string }> = {
    match: { title: "소개가 들어왔습니다", lead: `${ga(by)} ${eul(n)} 소개해 주겠다고 합니다.`, yes: "한번 만나 본다", yesLine: [`${wa(n)} 카페에서 마주 앉았고, 헤어질 때 다음 약속을 잡았습니다. 그렇게 사귀기 시작했습니다.`, `${wa(n)} 저녁을 먹으며 시간 가는 줄 모르고 이야기했고, 며칠 뒤 먼저 연락이 왔습니다. 그렇게 사귀기 시작했습니다.`, `${wa(n)} 영화를 보고 근처 공원을 함께 걸었고, 헤어지기 아쉬워 다음 주말을 약속했습니다. 그렇게 사귀기 시작했습니다.`][(n.charCodeAt(0) + n.length) % 3], noLine: ["고맙지만 이번 소개는 정중히 넘기고, 그 주말엔 혼자 극장에 갔습니다.", "소개는 마음만 받기로 하고 그 주말에는 밀린 빨래를 하고 낮잠을 잤습니다.", "이번에는 소개를 사양했고 주말에 오랜만에 혼자 산책을 길게 했습니다."][(n.charCodeAt(0) * 7 + n.length) % 3] },
    chance: { title: "사랑이 찾아왔습니다", lead: `요즘 ${ira(n)} 사람과 자꾸 마주칩니다.`, yes: "만나 본다", yesLine: `${n}에게 먼저 밥을 먹자고 했고, 몇 번의 저녁 끝에 사귀는 사이가 됐습니다.`, noLine: `${n}에게 인사만 건네고, 마음은 서랍에 넣어 두었습니다.` },
    office: { title: "같은 회사에 마음이 가는 사람이 있습니다", lead: `다른 팀 ${wa(n)} 점심을 같이 먹는 날이 늘었습니다.`, yes: "마음을 전해 본다", yesLine: `퇴근길에 ${n}에게 마음을 전했고, 둘만 아는 사내 연애가 시작됐습니다.`, noLine: "일과 마음은 섞지 않기로 하고, 점심은 다시 동료들과 먹었습니다." },
    old: { title: "옛 인연에게서 연락이 왔습니다", lead: `${prev} ${n}에게서 오랜만에 연락이 왔습니다.`, yes: "다시 만나 본다", yesLine: `${wa(n)} 예전에 자주 가던 골목에서 다시 만났고, 그 뒤로 주말마다 연락이 이어졌습니다.`, noLine: `${n}에게 반가웠다는 답장만 보내고, 옛 일은 옛 일로 두었습니다.` },
    late: { title: "늦은 인연", lead: `동네 모임에서 ${ira(n)} 사람을 알게 됐습니다.`, yes: "천천히 만나 본다", yesLine: `${wa(n)} 저녁 산책길을 함께 걷기 시작했고, 서두르지 않는 만남이 이어졌습니다.`, noLine: ["혼자인 지금의 생활이 편해, 다음 모임에는 나가지 않았습니다.", "다음 모임에는 나가지 않았고 저녁은 집에서 혼자 먹는 쪽이 편했습니다.", "그 모임은 한 번으로 그쳤고 혼자 보내는 저녁이 그대로 이어졌습니다."][(n.charCodeAt(0) * 7 + n.length) % 3] },
    again: { title: "다시 찾아온 인연", lead: `지인이 ${eul(n)} 소개해 주었습니다.`, yes: "조심스럽게 만나 본다", yesLine: `${wa(n)} 조심스럽게 만나기 시작했고, 서로의 지난 이야기를 천천히 들었습니다.`, noLine: "아직은 마음의 자리가 없어, 소개는 고맙게 넘겼습니다." },
  };
  const t = T[kind];
  return {
    id: "love_card", major: false, p: 0, when: () => true, def, layer: "L3", tags: ["사람", "연애"],
    title: t.title,
    body: `${scene ? scene + " " : ""}${t.lead} ${info}`,
    options: [
      { label: t.yes, line: t.yesLine, tone: "good", fx: { mind: 2, bond: 2 }, desc: "사귀기 시작합니다. 몇 년 뒤 결혼 이야기가 나올 수 있고, 그 전에 헤어질 수도 있습니다." },
      { label: "이번엔 넘긴다", line: t.noLine, tone: "plain", fx: { mind: 1 }, desc: "이번 인연은 지나갑니다. 다음 인연은 또 옵니다." },
    ],
  };
}
