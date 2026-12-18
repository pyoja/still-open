// 이야기 콘텐츠의 모양(선언형). 문장은 이 파일들에 쓰고, 고르는 규칙은 pick.ts, 검사는 validate.ts가 한다.
// 이야기 줄은 허구다. 통계처럼 보이는 숫자는 문장에 직접 쓰지 않고, 필요하면 note로 data id에서 읽는다.
import type { Marital, Status } from "../simulate";
import type { Out, States } from "../events";
import type { Sex } from "../tables";
import type { Cast } from "./cast";
import type { ChanceSpec } from "../chance";
import type { HELP } from "../help";

export const MONEY_SLOTS = ["월급", "통장", "밀린돈", "가게"] as const;
export type MoneySlot = (typeof MONEY_SLOTS)[number];

export type Area = "metro" | "city" | "rural";
export type ParentWork = "dual" | "single" | "shop" | "farm" | "shift";
export type Tone = "good" | "bad" | "plain";

/** 이 사람 집안의 허구 설정(출생 때 한 번 정함). 형제 순서만 통계(birth.order.dist)를 따른다 */
export interface Family {
  /** 1 첫째, 2 둘째, 3 셋째 이상 */
  order: 1 | 2 | 3;
  parent: ParentWork;
  /** 아래 동생이 태어나는 나이(없으면 null) */
  youngerAt: number | null;
  youngerSex: Sex;
  elderSex: Sex;
  /** 바로 위 형제자매와 아래 동생의 이름(성 뺀 이름, 씨앗값으로 정함) */
  elderName: string;
  youngerName: string;
  /** 가까이 사는 조부모가 아이를 돌봐 줄 수 있는가 */
  grand: boolean;
}

/** 이야기를 고를 때 보는 지금의 처지 */
export interface SCtx {
  /** 결혼, 출생, 일터가 바뀐 해 같은 큰 사건이 있는 해(풍경 줄을 쉰다) */
  bigYear?: boolean;
  age: number;
  sex: Sex;
  status: Status;
  marital: Marital;
  children: number;
  owner: boolean;
  sido: string;
  region: string;
  area: Area;
  quintile: number;
  family: Family;
  /** 지금 처지(status)가 된 지 몇 해째인가(0부터) */
  yin: number;
  /** 첫 일터에 들어간 지 몇 해째인가(0부터, 일한 적 없으면 -1). 신입 이야기가 일한 적 있는 사람에게 다시 나오지 않게 한다. 시험용 상황에는 없을 수 있다(없으면 yin으로 본다) */
  career?: number;
  /** 아이 때 쓰는 이름(성 뺀 이름) */
  name: string;
  /** 커스텀 이름 판만: 첫 중대 결정 풀을 고를 때 쓰는 씨앗값 이름과 형제 이름("이름|형|동생"). 이름이 링크에 없어도 같은 인생이 나오게 한다 */
  earlyKey?: string;
  /** 선택·사건이 남긴 기억 태그 → 남긴 나이 */
  mem: ReadonlyMap<string, number>;
  /** 첫 직장(통지서)의 업종·규모·고용형태. 아직 직장이 없으면 null */
  job: { industry: string; size: string; type: string } | null;
  /** 지금 운영 중인 가게의 종류(cafe·chicken·online·ai). 가게가 없으면 null */
  shop: string | null;
  /** 막내 자녀의 나이(자녀가 없으면 null) */
  kidAge: number | null;
  /** 자녀 목록(태어난 순서, 성 뺀 이름과 올해 나이). 시험용 상황에는 없을 수 있다(가족 깊이 S2, 2026-12-08) */
  kidList?: { name: string; age: number }[];
  /** 부모님이 살아 계신가(가족 칸과 같은 값: facts.parentsOf). 없으면(시험용) 가리지 않는다. left: 올해 한 분이 떠났다 */
  par?: { mother: boolean; father: boolean; left: boolean; /** 올해 떠난 분(어머니, 아버지, 둘이면 부모님) */ who: string };
  /** 지금 결혼 생활 몇 해째인가(결혼 중이 아니면 0) */
  mYears: number;
  /** 이름 있는 조연 5종(평생 같은 이름) */
  cast: Cast;
  /** 개인 숫자 자리(S3): 지금 월급·통장·밀린 돈(월급 두 달 치)·가게 이름. 엔진이 글로 만들어 넣는다 */
  money: Record<MoneySlot, string>;
  /** 지금 연봉(만원, 월급 x 12). 연봉 슬롯과 선택지 설명에 쓴다. 시험용 상황에는 없을 수 있다 */
  annual?: number;
  /** 지금 이야기의 주인공인 아이(가족 깊이 M, 2026-12-08). {자녀}와 {꿈} 슬롯이 이 아이를 부른다. 꿈 카드와 이정표 줄에서만 엔진이 잠깐 세운다 */
  focus?: { name: string; dream: string; grand?: string };
  /** 자녀들의 이정표가 지금 어디까지 왔는가(kidlife.ts). 손주, 자녀 결혼, 자녀 입대를 말하는 줄을 실제 기록에 맞춰 거른다. 없으면(시험용) 거르지 않는다 */
  kin?: { grand: boolean; wed: boolean; wedSoon?: boolean; enlist: boolean };
  /** 내년에 입대한다(올해는 군 복무 전). 입대 전날 이야기를 입대 바로 전 해에만 두려고 쓴다. 없으면(시험용) 아니다 */
  enlistNext?: boolean;
}

/** 조건: 적은 것은 모두 맞아야 한다 */
export interface Cond {
  status?: Status[];
  area?: Area[];
  /** 형편 분위 범위(포함) */
  q?: [number, number];
  sex?: Sex;
  /** 1 첫째 · 2 둘째 · 3 셋째 이상 */
  order?: number[];
  parent?: ParentWork[];
  /** now: 올해 동생이 태어남 · has: 동생이 있음 · none: 동생이 없음(아직 포함) */
  younger?: "now" | "has" | "none";
  /** 형제(손위나 이미 태어난 동생)가 있음. {형제} 슬롯을 쓰는 카드에 건다 */
  sib?: boolean;
  grand?: boolean;
  /** 내년에 입대한다 */
  enlistNext?: boolean;
  /** 지금 처지가 된 지 몇 해째(포함) */
  yin?: [number, number];
  /** 첫 일터에 들어간 지 몇 해째(포함). 일한 적 없으면 맞지 않는다 */
  career?: [number, number];
  marital?: Marital[];
  kids?: boolean;
  owner?: boolean;
  /** 이 기억이 있어야 한다 / 없어야 한다 / 기억이 생긴 지 몇 해 안쪽(포함) */
  mem?: string;
  noMem?: string | string[];
  memAgo?: [number, number];
  /** 업종 이름에 이 글자 중 하나가 들어 있다(예: "제조", "정보통신", "숙박", "보건", "교육", "금융", "건설", "도매", "공공") */
  industry?: string[];
  /** 업종 이름에 이 글자가 들어 있으면 안 된다(예: 공기업은 구조조정이 없어 "공공")(2026-11-19 10차) */
  noIndustry?: string[];
  /** 일터 규모("5인 미만" · "5~49인" · "50~299인" · "300인 이상") */
  size?: string[];
  /** 고용 형태("상용" · "임시·일용") */
  jobType?: string[];
  /** 운영 중인 가게 종류 */
  shop?: string[];
  /** 막내 자녀 나이 범위(포함). 자녀가 없으면 맞지 않는다 */
  kid?: [number, number];
  /** 첫째 자녀 나이 범위(포함). {첫째}를 부르는 줄과 아이가 묻는 카드에 쓴다(2026-12-08) */
  kid1?: [number, number];
  /** 결혼 생활 햇수 범위(포함) */
  mYears?: [number, number];
  /** 살아 계신 부모님 수 범위(포함). 적으면 줄 속 "어머니, 아버지, 부모님" 말에 맞춰 자동으로 거른다 */
  parents?: [number, number];
  /** 올해 부모님 한 분이 떠났다 */
  parLeft?: boolean;
  /** 엔진이 이 아이를 주인공으로 세운 해에만(SCtx.focus) */
  focus?: boolean;
  /** 첫 중대 결정 풀(early_pool.ts)에서 이 사람이 받는 번호(0부터). 씨앗에서 정해져 한 판에는 한 가지만 맞는다 */
  early?: number;
  /** 두 번째 걸음마 결정 풀(toddler_pool.ts)의 번호(0부터). 첫 결정 번호와 소금이 달라 독립이다 */
  early2?: number;
  /** early2 와 반대: 이 번호를 받는 사람은 맞지 않는다 */
  notEarly2?: number;
}

export interface NoteDef { id: string; text: () => string }

/** L1 일상 줄: 선택 없이 해마다 자동으로 흐르는 한두 줄 */
export interface StoryDef {
  id: string;
  /** 첫 태그를 영역으로 본다: 가족·건강·돈·사람·학업·일·동네·마음. 같은 태그는 가까운 해에 반복되지 않게 점수를 깎는다 */
  tags: string[];
  /** 나이 범위(포함) */
  ages: [number, number];
  /** 이 나이에 반드시 나오는 마일스톤(평생 한 번) */
  at?: number;
  when?: Cond;
  /** 기본 가중치(기본 1) */
  w?: number;
  /** 같은 줄이 다시 나오지 않는 햇수(기본 8) */
  cooldown?: number;
  /** 평생 한 번만 */
  once?: boolean;
  /** 문장 변주 3개 이상. {이름}{동네}{시도}{집}{동생}{손위} 슬롯과 (이)가·(은)는·(을)를·(과)와 조사를 쓸 수 있다 */
  variants: string[];
  tone?: Tone;
  fx?: Partial<States>;
  /** 문장마다 따로 매기는 효과·말투(변주와 같은 순서). 있으면 fx·tone보다 우선한다. 문장이 좋은 일이면 +, 나쁜 일이면 −가 붙게 하려는 것 */
  vfx?: (Partial<States> | undefined)[];
  vtone?: (Tone | undefined)[];
  note?: NoteDef;
  /** 이 줄이 남기는 기억 태그 */
  sets?: string[];
  /** 변주마다 따로 남기는 기억 태그(변주와 같은 순서). 예: 돌잡이에서 마이크를 쥔 변주만 "dol_mic" */
  vsets?: (string[] | undefined)[];
  /** 되돌아봄 줄: when.mem 이 남은 일을 짧게 적는다. 화면에 회색 꼬리말 "N세 · 이 글"로 붙는다 */
  recall?: string;
  /** 무거운 주제: 장면을 쓰지 않는다 */
  heavy?: boolean; // 도움받을 곳은 본문에 적지 않고 장면 아래 접힘 줄(help.ts)이 붙는다
}

export interface ChoiceOption {
  label: string; line: string; tone: Tone; fx: Partial<States>; mem?: string[];
  /** 통장 변화(만원, 게임 속 가정). 기본 선택에는 붙이지 않는다 */
  cash?: number;
  /** 게임 속 확률. 실패하면 돈·기억·나중 일 없이 실패 줄만 남는다. 기본 선택에는 붙이지 않는다 */
  chance?: ChanceSpec;
  /** 몇 해 뒤에 이어지는 한 줄. 기본 선택에는 붙이지 않는다 */
  later?: { after: number; line: string; tone: Tone; fx?: Partial<States>; cash?: number };
  /** 처지를 바꾸는 효과(소득 배율·구직·창업). 성공했을 때만 걸린다. 기본 선택에는 붙이지 않는다 */
  out?: Out[];
  /** 선택지 아래에 보이는 설명 한 줄(연봉 변화 같은 것을 칩 대신 문장으로). 슬롯 {연봉} {연봉올림} 등을 쓸 수 있다 */
  desc?: string;
  /** 통장 변화를 지금 월급의 몇 달 치로(위로금 등). cash와 더해진다 */
  cashMonths?: number;
}

/** L2 작은 선택 · L3 중대 결정 */
export interface ChoiceDef {
  /** 있으면 해마다 뽑는 풀에서 빠지고, 인생마다 이 확률로 한 번만 정해 둔 나이 뒤에 묻는다(게임 가정) */
  gate?: number;
  id: string;
  layer: "L2" | "L3";
  /** 큰 갈림길이면 true(화면이 모달로 띄운다) */
  major?: boolean;
  tags: string[];
  ages: [number, number];
  at?: number;
  when?: Cond;
  /** 조건이 맞는 해에 올 확률 가중치 */
  p: number;
  cooldown?: number;
  title: string;
  body: string;
  note?: NoteDef;
  heavy?: boolean; // 도움받을 곳은 본문에 적지 않고 장면 아래 접힘 줄(help.ts)이 붙는다
  /** 이 장면 아래 붙일 도움 줄(help.ts의 HELP 키) */
  help?: keyof typeof HELP;
  options: ChoiceOption[];
  /** 자동으로 고르는 선택 */
  def: number;
}
