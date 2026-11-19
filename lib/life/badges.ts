// 일생 편 훈장·도감 정의. 끝낸 인생 기록(LifeRecord)에서 규칙으로 판정한다. 희귀도는 숫자 없이 "흔한/드문" 정도만 적는다.
import { ENDING_NAMES } from "../engine/simulate";
import { plainLives, type LifeRecord } from "../records/life-store";
import { EVENTS } from "./events";
import { CHOICES, STORIES } from "./content";

export type Rarity = "흔한" | "보통" | "드문";

export interface Badge {
  id: string;
  name: string;
  how: string;
  rarity: Rarity;
  earned: (lives: LifeRecord[]) => boolean;
}

const any = (f: (l: LifeRecord) => boolean) => (lives: LifeRecord[]) => lives.some(f);
const METRO = ["서울", "경기", "인천"];

export const BADGES: Badge[] = [
  { id: "first", name: "첫 인생", how: "한 사람의 일생을 끝까지 본다", rarity: "흔한", earned: (l) => l.length >= 1 },
  { id: "lives5", name: "다섯 번의 삶", how: "인생을 다섯 번 끝낸다", rarity: "보통", earned: (l) => l.length >= 5 },
  { id: "lives20", name: "스무 번의 삶", how: "인생을 스무 번 끝낸다", rarity: "드문", earned: (l) => l.length >= 20 },
  { id: "age100", name: "백수(白壽) 근처", how: "100세 이상 산다", rarity: "드문", earned: any((x) => x.deathAge >= 100) },
  { id: "age90", name: "구순 잔치", how: "90세 이상 산다", rarity: "보통", earned: any((x) => x.deathAge >= 90) },
  { id: "early", name: "짧게 빛난 삶", how: "50세가 되기 전에 떠난다", rarity: "드문", earned: any((x) => x.deathAge < 50) },
  { id: "child", name: "어린 나이의 작별", how: "20세가 되기 전에 떠난다", rarity: "드문", earned: any((x) => x.deathAge < 20) },
  { id: "home", name: "내 집 마련", how: "내 집을 마련한다", rarity: "보통", earned: any((x) => x.ownerYears > 0) },
  { id: "home40", name: "한집에서 마흔 해", how: "내 집에서 40년 넘게 산다", rarity: "보통", earned: any((x) => x.ownerYears >= 40) },
  { id: "renter", name: "평생 세입자", how: "60세 넘게 살면서 내 집을 한 번도 갖지 못한다", rarity: "보통", earned: any((x) => x.deathAge >= 60 && x.ownerYears === 0) },
  { id: "shop1", name: "첫 가게", how: "가게를 연다", rarity: "보통", earned: any((x) => x.shops.length > 0) },
  { id: "shop3", name: "가게 세 번 폐업", how: "한 인생에서 가게 문을 세 번 닫는다", rarity: "드문", earned: any((x) => x.shops.filter((s) => s.closed).length >= 3) },
  { id: "shopCorp", name: "회사가 된 가게", how: "가게가 직원을 둔 회사로 크는 드문 인생을 본다(게임 가정값)", rarity: "드문", earned: any((x) => x.title === "작은 가게가 회사가 된 사람") },
  { id: "shopLong", name: "가게 20년", how: "가게 하나로 20년 넘게 버틴다", rarity: "드문", earned: any((x) => x.shops.some((s) => s.years >= 20)) },
  { id: "noSeek", name: "구직 없는 인생", how: "일을 하면서 평생 한 번도 구직 중인 해가 없다", rarity: "보통", earned: any((x) => x.workedYears > 0 && x.seekingYears === 0) },
  { id: "longSeek", name: "기다림의 시간", how: "구직 중인 해가 8년 이상이다", rarity: "드문", earned: any((x) => x.seekingYears >= 8) },
  { id: "remarry", name: "이혼 뒤 재혼", how: "이혼하고 다시 결혼한다", rarity: "드문", earned: any((x) => x.divorces > 0 && x.remarried) },
  { id: "divorce", name: "갈라선 길", how: "이혼을 겪는다", rarity: "보통", earned: any((x) => x.divorces > 0) },
  { id: "widow", name: "홀로 남은 사람", how: "배우자와 사별한다", rarity: "보통", earned: any((x) => x.widowed) },
  { id: "kids3", name: "북적이는 식탁", how: "자녀 3명 이상을 둔다", rarity: "드문", earned: any((x) => x.children >= 3) },
  { id: "kids1", name: "부모가 되다", how: "자녀를 한 명 이상 둔다", rarity: "흔한", earned: any((x) => x.children >= 1) },
  { id: "sangkyung", name: "상경한 사람", how: "수도권 밖에서 수도권으로 옮겨 간다", rarity: "보통", earned: any((x) => x.movedToMetro === true) },
  { id: "gohyang", name: "고향으로 돌아온 사람", how: "태어난 곳으로 돌아가 산다", rarity: "드문", earned: any((x) => x.returnedHome === true) },
  { id: "mover", name: "옮겨 다닌 삶", how: "사는 곳을 두 번 이상 옮긴다", rarity: "드문", earned: any((x) => (x.moves ?? 0) >= 2) },
  { id: "military", name: "군 복무", how: "군 복무를 마친다", rarity: "보통", earned: any((x) => x.militaryYears > 0) },
  { id: "college", name: "대학 졸업장", how: "대학에 다닌다", rarity: "흔한", earned: any((x) => x.collegeYears > 0) },
  { id: "work50", name: "일한 해 50년", how: "평생 일한 해가 50년 이상이다", rarity: "드문", earned: any((x) => x.workedYears >= 50) },
  { id: "idle", name: "일하지 않은 해들", how: "일한 해가 한 해도 없는 인생을 본다", rarity: "드문", earned: any((x) => x.workedYears === 0 && x.deathAge >= 20) },
  { id: "solo", name: "혼자서 끝까지", how: "결혼도 출산도 없이 60세 넘게 산다", rarity: "보통", earned: any((x) => x.marriages === 0 && x.children === 0 && x.deathAge >= 60) },
  { id: "rich", name: "넉넉한 말년", how: "마지막 자산이 10억 원 이상이다", rarity: "드문", earned: any((x) => x.finalAssetsMan >= 100000) },
  { id: "earn20", name: "평생 소득 20억", how: "평생 번 소득이 20억 원 이상이다", rarity: "드문", earned: any((x) => x.lifetimeIncomeMan >= 200000) },
  { id: "star", name: "마음에 남은 줄", how: "☆ 표시한 줄이 있는 인생을 남긴다", rarity: "보통", earned: any((x) => x.stars.length > 0) },
  { id: "star6", name: "여섯 개의 별", how: "한 인생에 ☆ 줄을 여섯 개 남긴다", rarity: "드문", earned: any((x) => x.stars.length >= 6) },
  { id: "bottom", name: "하위 20%에서 시작", how: "가정 형편 하위 20%에서 태어난 인생을 끝낸다", rarity: "보통", earned: any((x) => x.quintile === 1) },
  { id: "top", name: "상위 20%에서 시작", how: "가정 형편 상위 20%에서 태어난 인생을 끝낸다", rarity: "보통", earned: any((x) => x.quintile === 5) },
  { id: "metro", name: "수도권의 아이", how: "서울·경기·인천에서 태어난 인생을 끝낸다", rarity: "흔한", earned: any((x) => METRO.some((m) => x.region.startsWith(m))) },
  { id: "local", name: "지방의 아이", how: "수도권 밖에서 태어난 인생을 끝낸다", rarity: "흔한", earned: any((x) => !METRO.some((m) => x.region.startsWith(m))) },
  { id: "regions5", name: "전국 일주", how: "다섯 곳 이상의 시·군·구에서 태어난 인생을 끝낸다", rarity: "보통", earned: (l) => new Set(l.map((x) => x.region)).size >= 5 },
  { id: "both", name: "남녀 모두", how: "남성과 여성의 인생을 모두 끝낸다", rarity: "보통", earned: (l) => new Set(l.map((x) => x.sex)).size === 2 },
];

/** 인생 제목 도감: ending.ts 의 lifeTitle 이 내는 제목 전부(시험으로 일치를 확인한다) */
export const LIFE_TITLES = [
  "너무 이른 작별",
  "일찍 저문 해",
  "일하지 않은 인생",
  "작은 가게가 회사가 된 사람",
  "내 가게의 주인",
  "두 번째 봄",
  "혼자 다시 선 부모",
  "혼자서도 충분했던 삶",
  "일로 채운 인생",
  "북적이던 집",
  "한 번 문을 닫은 사람",
  "기다림이 길었던 인생",
  "백세를 바라본 사람",
  "내 집에서 오래 산 사람",
  "평생 세입자",
  "사람 곁의 인생",
  "마음이 편안했던 사람",
  "평범해서 특별한 한 사람",
] as const;

export const SHOP_ENDINGS: readonly string[] = ENDING_NAMES;

/** 이야기·사건 id 전체(도감 분모) */
export const CONTENT_IDS: ReadonlySet<string> = new Set([...STORIES.map((s) => s.id), ...CHOICES.map((c) => c.id), ...EVENTS.map((e) => e.id)]);

export interface Progress { name: string; have: number; total: number }

export function lifeBook(all: LifeRecord[], totalNotes: number) {
  const lives = plainLives(all); // 커스텀 판은 훈장과 도감에 넣지 않는다
  const earned = BADGES.filter((b) => b.earned(lives)).map((b) => b.id);
  const titles = new Set(lives.map((l) => l.title));
  const endings = new Set(lives.flatMap((l) => l.shops.map((s) => s.ending)));
  const events = new Set(lives.flatMap((l) => l.eventIds).filter((id) => CONTENT_IDS.has(id)));
  const notes = new Set(lives.flatMap((l) => l.seenNoteIds));
  const progress: Progress[] = [
    { name: "인생 제목", have: LIFE_TITLES.filter((t) => titles.has(t)).length, total: LIFE_TITLES.length },
    { name: "가게 결말", have: SHOP_ENDINGS.filter((e) => endings.has(e)).length, total: SHOP_ENDINGS.length },
    { name: "이야기·사건", have: events.size, total: CONTENT_IDS.size },
    { name: "만난 통계", have: Math.min(notes.size, totalNotes), total: totalNotes },
  ];
  return { earned, titles, endings, events, notes, progress };
}
