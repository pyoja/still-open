// 시대의 큰 사건(intent/era-events.md). 누구나 2026년에 태어나므로 1997년 외환위기, 2008년 금융위기, 코로나는
// 겪을 수 없다. 부모의 기억으로만 들려주고, 태풍과 폭염은 본인 인생에서 나이에 맞춰 겪는다.
// 줄에는 효과(fx)가 없어 돈, 건강, 사망 나이를 바꾸지 않는다. 난수는 era 줄기만 쓴다.
import { dist, num } from "../../engine/data";
import type { Rng } from "../../engine/rng";
import type { Status } from "../simulate";
import type { ParentWork } from "./types";

export type EraLine = { text: string; tone: "plain" | "bad"; note?: { text: string; id: string }; id: string; tags: string[] };

/** 부모에게 그 이야기를 듣는 나이 */
export const ERA_AGE = { covid: 6, imf: 12, gfc: 17 } as const;
type Past = keyof typeof ERA_AGE;
const YEAR: Record<Past, number> = { covid: 2020, imf: 1997, gfc: 2008 };
const START_YEAR = 2026;

const rate = (id: string, year: number): number => dist(id).find((d) => d.label === String(year))!.value;
const jobless = (id: string, a: number, b: number) => `실업률은 ${a}년 ${rate(id, a).toFixed(1)}%에서 ${b}년 ${rate(id, b).toFixed(1)}%가 됐습니다(경제활동인구조사)`;
const PAST_NOTE: Record<Past, () => { text: string; id: string }> = {
  imf: () => ({ text: jobless("era.unemployment.imf", 1997, 1998), id: "era.unemployment.imf" }),
  gfc: () => ({ text: jobless("era.unemployment.gfc", 2008, 2009), id: "era.unemployment.gfc" }),
  covid: () => ({ text: jobless("era.unemployment.covid", 2019, 2020), id: "era.unemployment.covid" }),
};
const hitShare = (label: string) => dist("era.game.hit_share").find((d) => d.label === label)!.value;

interface Who { p: string; gf: string; gm: string }
type Pair = { hit: ((w: Who) => string)[]; safe: ((w: Who) => string)[] };

/** 그해 부모가 학생이었거나 아주 어렸을 때(집안 분위기) */
const CHILD: Record<Past, Pair> = {
  imf: {
    hit: [
      (w) => `${w.p}가 1997년 외환위기 때를 이야기했습니다. ${w.gf} 회사가 문을 닫자 학원을 끊었고, 도시락 반찬은 두 가지가 됐답니다.`,
      (w) => `1997년 구조조정으로 회사를 나온 ${w.gf}는 한동안 아침마다 넥타이를 매고 나갔다고, ${w.p}가 저녁상에서 말했습니다.`,
    ],
    safe: [
      (w) => `${w.p}에게 1997년은 아나바다 장터의 해였습니다. ${w.gm}가 옆집에서 얻어 온 교복을 줄여 입혔답니다.`,
      (w) => `장롱을 정리하던 ${w.p}가 1997년 금 모으기를 이야기했습니다. ${w.gm}는 돌 반지를 들고 은행 줄에 섰답니다.`,
    ],
  },
  gfc: {
    hit: [
      (w) => `${w.p}는 2008년 금융위기 때 ${w.gf}가 대출 서류를 식탁에 펴 놓고 계산기를 두드리던 소리를 아직 기억했습니다.`,
      (w) => `2008년에 ${w.gf} 가게 셔터가 내려간 날을 ${w.p}가 이야기했습니다. 그해 겨울에 집도 좁은 곳으로 옮겼답니다.`,
    ],
    safe: [
      (w) => `${w.p}에게 2008년 금융위기는 용돈이 반으로 준 해였습니다.`,
      (w) => `2008년 뉴스에는 아래로 꺾인 화살표만 나왔다고 ${w.p}가 말했습니다. ${w.gm}는 그때 가계부를 처음 샀답니다.`,
    ],
  },
  covid: {
    hit: [
      (w) => `2020년에 ${w.p}는 학생이었습니다. 원격 수업을 듣는 동안 일자리를 잃은 ${w.gf}가 옆방에서 이력서를 고쳤답니다.`,
      (w) => `${w.p}가 코로나 때를 꺼냈습니다. 2020년에 ${w.gm} 일이 끊겨 저녁마다 라면 냄비 하나를 놓고 앉았답니다.`,
    ],
    safe: [
      (w) => `${w.p}는 2020년 입학식을 화면으로 했습니다. 교복은 위에만 입었다고 합니다.`,
      (w) => `2020년 급식 시간에는 칸막이 너머로 눈인사만 했다고 ${w.p}가 알려 주었습니다.`,
    ],
  },
};

type Trade = "salary" | "shop" | "farm";
/** 그해 부모가 어른이었을 때(일터, 대출, 폐업) */
const ADULT: Record<"gfc" | "covid", Record<Trade, Pair>> = {
  gfc: {
    salary: {
      hit: [
        (w) => `${w.p}가 2008년 금융위기 때 희망퇴직 신청서를 쓴 이야기를 했습니다. 사원증을 반납한 날은 비가 왔답니다.`,
        (w) => `2008년에 계약 연장이 끊긴 ${w.p}는 이력서를 서른 통 넘게 보냈다고 했습니다.`,
      ],
      safe: [
        (w) => `${w.p}는 2008년에 입사 동기 둘이 짐 싸는 것을 옆자리에서 봤다고 했습니다.`,
        (w) => `2008년, ${w.p}의 월급은 동결됐고 점심은 도시락으로 바뀌었습니다. 자리는 남았답니다.`,
      ],
    },
    shop: {
      hit: [(w) => `${w.p}가 2008년에 접은 첫 가게 이야기를 했습니다. 폐업 신고를 하고도 남은 대출은 몇 해에 걸쳐 갚았답니다.`],
      safe: [(w) => `${w.p}는 2008년에 대출 이자 고지서를 달력 옆에 붙여 놓고 가게 문을 열었다고 했습니다.`],
    },
    farm: {
      hit: [(w) => `2008년에 도시 일자리를 잃은 ${w.p}는 고향 밭일을 거들며 한 해를 보냈다고 했습니다.`],
      safe: [(w) => `${w.p}가 2008년 공책을 보여 주었습니다. 비료값과 대출 이자가 나란히 적혀 있었습니다.`],
    },
  },
  covid: {
    salary: {
      hit: [
        (w) => `낡은 마스크 상자를 치우던 ${w.p}가 2020년 이야기를 했습니다. 코로나로 일감이 줄어 몇 달을 무급으로 쉬었답니다.`,
        (w) => `2020년에 무급 휴직 통보를 받은 ${w.p}는 저녁마다 자전거로 배달을 했다고 했습니다.`,
      ],
      safe: [
        (w) => `${w.p}는 2020년에 식탁에서 노트북으로 회의를 했습니다. 화면 아래로는 잠옷 바지였답니다.`,
        (w) => `앨범 속 마스크 쓴 사진을 가리키며 ${w.p}가 말했습니다. 2020년에는 회사 엘리베이터도 네 명씩 탔답니다.`,
      ],
    },
    shop: {
      hit: [(w) => `${w.p}가 2020년 코로나 때 접은 가게 사진을 보여 주었습니다. 문에는 밤 아홉 시까지만 영업한다는 종이가 붙어 있었습니다.`],
      safe: [(w) => `2020년에 ${w.p}는 가게 의자를 절반 치우고 하루에 포장 봉투를 백 장씩 접었다고 했습니다.`],
    },
    farm: {
      hit: [(w) => `2020년에 급식 납품이 끊기자 ${w.p}는 채소를 상자째 길가에 내놓고 팔았다고 했습니다.`],
      safe: [(w) => `${w.p}는 2020년에 일손이 구해지지 않아 새벽부터 혼자 모종을 옮겼다고 했습니다.`],
    },
  },
};

export interface EraParent { ageAtBirth: number; deathAge: number }
export interface EraPlan {
  /** 사건을 들려줄 부모(0 어머니, 1 아버지)를 고를 값, 힘들었던 쪽인지 가를 값, 변주 번호 */
  past: Record<Past, { who: number; roll: number; v: number }>;
  /** 태풍과 폭염을 겪는 나이 */
  heat: number[];
  typhoon: number[];
}

export function eraPlan(r: Rng): EraPlan {
  const one = () => ({ who: r.next(), roll: r.next(), v: r.int(0, 99) });
  return { past: { covid: one(), imf: one(), gfc: one() }, heat: [r.int(8, 12), r.int(22, 60), r.int(66, 85)], typhoon: [r.int(8, 12), r.int(22, 60)] };
}

function pastLine(ev: Past, plan: EraPlan, age: number, parents: EraParent[], work: ParentWork): EraLine | null {
  const alive = [0, 1].filter((i) => age < parents[i].deathAge - parents[i].ageAtBirth);
  if (!alive.length) return null;
  const x = plan.past[ev];
  const i = alive[Math.floor(x.who * alive.length)];
  const mom = i === 0;
  const grown = age >= 20;
  const w: Who = { p: mom ? (grown ? "어머니" : "엄마") : grown ? "아버지" : "아빠", gf: mom ? "외할아버지" : "할아버지", gm: mom ? "외할머니" : "할머니" };
  const then = YEAR[ev] - (START_YEAR - parents[i].ageAtBirth); // 그해 부모 나이(음수면 태어나기 전)
  const adult = ev !== "imf" && then >= 19;
  const trade: Trade = work === "shop" ? "shop" : work === "farm" ? "farm" : "salary";
  const hit = x.roll < hitShare(adult && ev === "covid" && trade === "shop" ? "covid_shop" : ev);
  const lines = (adult ? ADULT[ev as "gfc" | "covid"][trade] : CHILD[ev])[hit ? "hit" : "safe"];
  let text = lines[x.v % lines.length](w);
  // 그해가 부모가 태어나기 전이거나 갓난아기 때면 본인 기억이 아니다
  if (then < 6) text = `${w.p}도 ${w.gm}에게 들은 이야기라고 했습니다. ${YEAR[ev]}년 ${hit ? `${w.gf}가 퇴직금 봉투를 들고 평일 낮에 집에 왔답니다` : `${w.gm}는 금 모으기 줄에 서려고 돌 반지를 챙겼답니다`}.`;
  return { text, tone: hit ? "bad" : "plain", note: PAST_NOTE[ev](), id: `era_${ev}_${hit ? "hit" : "safe"}`, tags: ["가족", "시대"] };
}

const TYPHOON = {
  child: ["태풍 예보에 학교가 문을 닫았습니다. 창문에 테이프를 붙이는 어른 곁에서 손전등 건전지를 갈아 끼웠습니다.", "태풍이 지나간 아침, 부러진 가지와 뒤집힌 우산을 세며 학교에 갔습니다."],
  job: ["태풍 경보가 떠도 출근 시간은 그대로였습니다. 뒤집힌 우산을 접고 비를 맞으며 걸었습니다.", "태풍으로 버스가 끊겨 일터 의자 두 개를 붙여 놓고 밤을 보냈습니다."],
  selfemp: ["태풍 전날 가게 간판을 끈으로 묶고 유리문에 테이프를 붙였습니다. 다음 날 예약은 모두 미뤘습니다.", "태풍이 지나간 뒤 가게 바닥의 물을 퍼내고 젖은 상자를 하나씩 버렸습니다."],
  military: ["태풍 대비 비상이 걸려 밤새 배수로의 낙엽을 걷어 냈습니다."],
  home: ["태풍이 올라오는 밤, 베란다 화분을 거실에 들이고 휴대전화를 가득 충전했습니다.", "태풍에 전기가 나가 냉장고 속 음식부터 꺼내 저녁을 차렸습니다."],
};
const HEAT = {
  child: ["폭염에 운동장 수업이 취소됐습니다. 선풍기 앞자리를 놓고 가위바위보를 했습니다.", "너무 더워 학교가 일찍 끝난 날, 마룻바닥에 배를 대고 오후를 보냈습니다."],
  job: ["폭염 경보가 내린 점심, 밖에 나가는 사람이 없었고 정수기 물통은 두 번 바뀌었습니다.", "폭염에 에어컨 온도를 두고 옆자리와 리모컨을 번갈아 눌렀습니다."],
  selfemp: ["폭염이 이어져 낮 손님이 끊기고 전기요금 고지서 숫자만 커졌습니다.", "폭염에 가게 냉장고가 멈췄습니다. 수리 기사를 기다리며 얼음 봉지를 사 날랐습니다."],
  military: ["폭염에 한낮 훈련이 멈춰 그늘에서 수통을 채웠습니다."],
  home: ["폭염 경보 문자를 받고 가까운 도서관에서 문 닫을 때까지 있었습니다.", "폭염에 커튼을 다 치고 찬물에 발을 담근 채 낮을 보냈습니다."],
  old: ["폭염 문자가 두 번 연달아 와서, 얼린 물병을 수건에 싸 목에 댔습니다.", "무더위 쉼터가 문 여는 시간에 맞춰 부채를 챙겨 나갔습니다."],
};

function weatherLine(kind: "typhoon" | "heat", age: number, status: Status, v: number): EraLine {
  const key = age <= 12 ? "child" : kind === "heat" && age >= 66 && status !== "job" && status !== "selfemp" ? "old" : status === "job" || status === "selfemp" || status === "military" ? status : "home";
  const lines = (kind === "typhoon" ? TYPHOON : HEAT)[key as keyof typeof TYPHOON];
  const note = kind === "typhoon"
    ? { text: `우리나라에 영향을 주는 태풍은 평년(1991~2020년) 한 해 ${num("era.typhoon.affect_normal")}개입니다(기상청)`, id: "era.typhoon.affect_normal" }
    : { text: `2025년 전국 폭염일수는 ${num("era.heat.days_2025")}일로 평년(${num("era.heat.days_normal")}일)보다 많았습니다(기상청)`, id: "era.heat.days_2025" };
  return { text: lines[v % lines.length], tone: "bad", note, id: `era_${kind}`, tags: ["시대", kind === "heat" ? "폭염" : "태풍"] };
}

/** 이 해에 더할 시대 줄. 같은 해에 이미 폭염이나 태풍 이야기가 있으면 겹쳐 넣지 않는다 */
export function eraLines(plan: EraPlan, x: { age: number; status: Status; parents: EraParent[]; work: ParentWork; story: { text: string }[] }): EraLine[] {
  const out: EraLine[] = [];
  for (const ev of ["covid", "imf", "gfc"] as const) {
    if (x.age !== ERA_AGE[ev]) continue;
    const l = pastLine(ev, plan, x.age, x.parents, x.work);
    if (l) out.push(l);
  }
  for (const [kind, ages, word] of [["heat", plan.heat, "폭염"], ["typhoon", plan.typhoon, "태풍"]] as const) {
    const n = ages.indexOf(x.age);
    if (n >= 0 && !x.story.some((s) => s.text.includes(word))) out.push(weatherLine(kind, x.age, x.status, plan.past.covid.v + n));
  }
  return out;
}
