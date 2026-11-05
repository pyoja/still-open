// 큰 충격과 큰 행운(2026-11-02 D13·D14: 나쁜 해도, 아주 좋은 해도 있어야 한다).
// 화면에 줄로 나오고 칩이 그대로 막대를 바꾼다. 허구의 사건이고 통계가 아니다. 별도 난수 줄기(root.fork("shock"))만 쓴다.
import type { States } from "./events";
import type { Marital, Status } from "./simulate";

export interface ShockCtx { age: number; status: Status; marital: Marital; children: number; dating?: boolean }
export interface Shock {
  id: string;
  /** 나이로 고르는 문장들(구체적인 장면) */
  texts: string[] | ((c: ShockCtx) => string[]);
  tone: "good" | "bad";
  fx: Partial<States>;
  w: number;
  when?: (c: ShockCtx) => boolean;
}

const working = (c: ShockCtx) => c.status === "job" || c.status === "selfemp";

export const SHOCKS: Shock[] = [
  // ── 나쁜 일 ──
  { id: "illness", tone: "bad", w: 2, when: (c) => c.age >= 25, fx: { health: -10, mind: -4 }, texts: [
    "건강검진에서 갑상선에 혹이 보인다는 말을 들었습니다. 수술과 입원으로 석 달을 쉬었습니다.",
    "몇 주째 이어진 복통이 맹장염이었습니다. 수술 뒤 회복이 더뎌 한 달을 누워 지냈습니다.",
    "허리 디스크가 터져 걷기도 힘들었습니다. 몇 달 동안 물리치료를 다녔습니다.",
  ] },
  { id: "accident", tone: "bad", w: 1, when: (c) => c.age >= 10, fx: { health: -9, mind: -3 }, texts: (c) => c.age < 20 ? [
    "체육 시간에 농구를 하다 넘어져 팔이 부러졌습니다. 여섯 주 동안 깁스를 하고 다녔습니다.",
    "자전거를 타고 내리막을 내려오다 넘어져 무릎을 크게 다쳤습니다. 한 달 동안 목발을 짚었습니다.",
  ] : [
    "신호를 기다리던 차를 뒤에서 다른 차가 들이받았습니다. 목과 허리를 다쳐 몇 주를 병원에 다녔습니다.",
    "비 오는 날 계단에서 미끄러져 발목 인대가 끊어졌습니다. 두 달 동안 목발을 짚었습니다.",
  ] },
  { id: "betrayal", tone: "bad", w: 2, when: (c) => c.age >= 20, fx: { mind: -8, bond: -6 }, texts: [
    "급하다며 돈을 빌려 간 오랜 친구가 연락을 끊었습니다. 돈보다 그 친구를 잃은 게 더 아팠습니다.",
    "믿고 털어놓은 이야기가 회사 사람들 사이에 퍼져 있었습니다. 한동안 누구에게도 속을 말하지 않았습니다.",
  ] },
  { id: "breakup", tone: "bad", w: 2, when: (c) => c.age >= 17 && c.marital === "single" && !!c.dating, fx: { bond: -8, mind: -5 }, texts: [
    "사귀던 사람이 다른 도시로 떠나며 헤어지자고 했습니다. 같이 듣던 노래를 한동안 듣지 못했습니다.",
    "만날 때마다 다투다 결국 헤어졌습니다. 휴대폰 사진첩을 정리하는 데만 몇 주가 걸렸습니다.",
  ] },
  { id: "bereave", tone: "bad", w: 2, when: (c) => c.age >= 25, fx: { mind: -8, bond: -3 }, texts: [
    "어릴 때 나를 키워 주다시피 한 할머니가 돌아가셨습니다. 장례를 치르고도 한동안 일이 손에 잡히지 않았습니다.",
    "대학 때부터 가깝던 친구가 갑작스러운 병으로 세상을 떠났습니다. 휴대폰에서 그 이름을 지우지 못했습니다.",
  ] },
  { id: "layoff", tone: "bad", w: 3, when: (c) => c.status === "job" && c.age >= 24, fx: { skill: -6, mind: -6 }, texts: [
    "회사가 어려워져 우리 팀이 통째로 없어질 뻔했습니다. 반년 동안 매일 불안한 마음으로 출근했습니다.",
    "맡던 사업이 접히며 다른 부서로 밀려났습니다. 몇 년 쌓은 일을 처음부터 다시 배워야 했습니다.",
  ] },
  { id: "burnout", tone: "bad", w: 2, when: working, fx: { mind: -9, health: -4 }, texts: [
    "석 달 내내 밤 열한 시 퇴근이 이어졌습니다. 어느 아침 출근길 지하철에서 숨이 막혀 내려야 했습니다.",
    "주말에도 일 전화가 울렸습니다. 잠을 자도 피곤이 풀리지 않아 결국 병원에서 쉬라는 말을 들었습니다.",
  ] },
  { id: "fail", tone: "bad", w: 3, when: (c) => c.age >= 17 && c.age <= 32 && c.status !== "baby", fx: { mind: -7, skill: -2 }, texts: (c) => c.age < 20 ? [
    "수능 날 첫 교시부터 머리가 하얘졌습니다. 모의고사보다 한참 낮은 점수를 받았습니다.",
    "일 년 내내 준비한 대회 예선에서 떨어졌습니다. 친구들 앞에서 아무렇지 않은 척했습니다.",
  ] : [
    "꼭 붙고 싶던 회사의 최종 면접에서 떨어졌습니다. 불합격 문자를 몇 번이나 다시 읽었습니다.",
    "일 년을 준비한 자격시험에서 두 문제 차이로 떨어졌습니다. 한동안 책을 펴지 못했습니다.",
  ] },
  { id: "scam", tone: "bad", w: 2, when: (c) => c.age >= 24, fx: { mind: -8, bond: -2 }, texts: [
    "은행이라며 걸려 온 전화에 속아 계좌 정보를 알려 주었습니다. 모아 둔 돈 일부가 빠져나갔습니다.",
    "아는 사람이 꼭 오른다던 코인에 돈을 넣었다가 거의 다 잃었습니다. 가족에게 말하지 못하고 오래 자책했습니다.",
  ] },
  { id: "slump", tone: "bad", w: 2, when: (c) => c.age >= 14, fx: { mind: -6, skill: -3 }, texts: (c) => c.age < 20 ? [
    "성적이 계속 떨어지고 친구 사이도 어색해졌습니다. 학교 가는 아침마다 이불 밖으로 나오기 싫었습니다.",
  ] : [
    "좋아하던 일이 하나도 즐겁지 않은 한 해였습니다. 퇴근하면 불도 켜지 않고 누워만 있었습니다.",
    "잠이 들지 않아 새벽까지 천장만 보는 날이 많았습니다. 결국 상담 센터에 처음 전화를 걸었습니다.",
  ] },
  { id: "fall", tone: "bad", w: 1, when: (c) => c.age >= 55, fx: { health: -10, mind: -3 }, texts: [
    "겨울 아침 얼어붙은 골목에서 미끄러져 손목과 고관절을 다쳤습니다. 그 뒤로 외출이 조심스러워졌습니다.",
    "욕실에서 넘어져 갈비뼈에 금이 갔습니다. 몇 달 동안 숨 쉬는 것도 조심스러웠습니다.",
  ] },
  { id: "lonely", tone: "bad", w: 2, when: (c) => c.age >= 60, fx: { bond: -8, mind: -4 }, texts: [
    "매주 같이 등산하던 친구 둘이 이사와 병으로 모임에 나오지 못하게 됐습니다. 일요일 아침이 부쩍 조용해졌습니다.",
    "아이들이 모두 멀리 살게 되어 명절에만 집이 북적였습니다. 평소엔 텔레비전 소리만 났습니다.",
  ] },
  // ── 좋은 일 ──
  { id: "chance", tone: "good", w: 3, when: (c) => c.age >= 20 && c.age <= 60, fx: { skill: 8, mind: 3 }, texts: [
    "아무도 맡지 않으려던 새 일을 손들고 맡았습니다. 일 년 뒤 그 일이 내 이름으로 남았습니다.",
    "예전 동료가 같이 일해 보자며 연락해 왔습니다. 새 자리에서 배울 것이 훨씬 많았습니다.",
  ] },
  { id: "recover", tone: "good", w: 2, when: (c) => c.age >= 20, fx: { health: 8, mind: 2 }, texts: [
    "퇴근길에 한 정거장 일찍 내려 걷기 시작했습니다. 반년 만에 몸무게가 줄고 계단이 가벼워졌습니다.",
    "동네 수영장 새벽반에 등록했습니다. 몇 달 지나자 아침에 눈이 먼저 떠졌습니다.",
  ] },
  { id: "reunion", tone: "good", w: 2, when: (c) => c.age >= 18, fx: { bond: 8, mind: 3 }, texts: [
    "초등학교 단짝에게서 이십 년 만에 연락이 왔습니다. 만나자마자 그때 별명으로 서로를 불렀습니다.",
    "연락이 끊겼던 사촌을 결혼식장에서 다시 만났습니다. 그 뒤로 한 달에 한 번은 밥을 먹었습니다.",
  ] },
  { id: "praise", tone: "good", w: 2, when: (c) => c.age >= 8, fx: { mind: 8, skill: 3 }, texts: (c) => c.age < 20 ? [
    "교내 글짓기 대회에서 상을 받았습니다. 상장을 받은 날 엄마가 냉장고에 붙여 두었습니다.",
    "과학 발표 대회에서 우리 모둠이 일등을 했습니다. 선생님이 반 친구들 앞에서 이름을 불러 주었습니다.",
  ] : [
    "몇 달 매달린 일이 잘 끝나 회사에서 상을 받았습니다. 팀장이 회의에서 내 이름을 먼저 꺼냈습니다.",
    "도와준 일이 고마웠다는 손 편지를 받았습니다. 책상 서랍에 오래 넣어 두었습니다.",
  ] },
  { id: "love", tone: "good", w: 2, when: (c) => c.age >= 18 && c.age <= 55 && c.marital !== "married" && !c.dating, fx: { bond: 8, mind: 4 }, texts: [
    "친구 생일 모임에서 옆자리에 앉은 사람과 말이 잘 통했습니다. 몇 번 만난 끝에 사귀기 시작했습니다.",
    "동호회에서 자주 마주치던 사람이 먼저 밥을 먹자고 했습니다. 그날부터 사귀는 사이가 됐습니다.",
  ] },
  { id: "grandkid", tone: "good", w: 2, when: (c) => c.age >= 55 && c.children > 0, fx: { bond: 7, mind: 5 }, texts: [
    "손주가 태어났다는 전화를 받았습니다. 병원 유리창 너머로 작은 얼굴을 한참 보았습니다.",
    "아이가 오래 준비한 시험에 붙었다는 소식을 전해 왔습니다. 그날 저녁 온 식구가 모여 고기를 구웠습니다.",
  ] },
];

/** 큰 사건 문장: 나이로 골라 이웃한 해에 같은 문장이 반복되지 않게 한다 */
export function shockText(sh: Shock, c: ShockCtx): string { const t = typeof sh.texts === "function" ? sh.texts(c) : sh.texts; return t[c.age % t.length]; }
