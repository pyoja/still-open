// 이름 있는 조연 5종(2026-11-04 결정 S4): 단짝 친구·첫 상사·입사 동기·거래처·반려동물.
// 이름은 지어낸 것이다. 한 판 시작 때 따로 된 난수 줄기("cast")로 한 번 뽑아 평생 같은 이름으로 부른다.
import type { Rng } from "../../engine/rng";

export const CAST_ROLES = ["친구", "상사", "동기", "거래처", "반려", "선배", "전우"] as const;
export type CastRole = (typeof CAST_ROLES)[number];
/** 평생 이어 부르는 가족 이름(2026-11-06 이야기 개편 3단계): 엔진이 결혼, 출생 때 채운다. 아직 없으면 비어 있다 */
export const FAMILY_ROLES = ["배우자", "첫째", "막내"] as const;
export type FamilyRole = (typeof FAMILY_ROLES)[number];
export type Cast = Record<CastRole, string> & Partial<Record<FamilyRole | "연인" | "연인정보", string>>;

/** 결과 화면 「함께한 사람」 표에 쓰는 이름표 */
export const CAST_LABEL: Record<CastRole, string> = { 친구: "단짝 친구", 상사: "첫 상사", 동기: "입사 동기", 거래처: "거래처", 반려: "반려동물", 선배: "일터 선배", 전우: "군대 동기" };

const FRIEND = ["민재", "수아", "하늘", "준호", "다은", "지훈", "예린", "태윤", "서진", "가온", "도윤", "채원", "현우", "보람", "은호", "나연"];
const SURNAME = ["김", "이", "박", "최", "정", "강", "조", "윤", "장", "임", "한", "오"];
const BOSS_TITLE = ["팀장", "과장", "실장", "부장"];
const PEER = ["승민", "유진", "동혁", "지수", "재원", "소희", "민혁", "아름", "경태", "혜인"];
const CLIENT = ["행복상회", "대성식자재", "한빛유통", "새벽청과", "우리포장", "동해수산", "늘봄제과", "제일인쇄"];
/** 일터 선배(사수, 반장 자리의 사람, 2026-11-06 이야기 개편 5단계): 이름 뒤에 선배를 붙여 부른다 */
export const SENIOR = ["영식", "민석", "정훈", "상우", "성철", "은경", "미란", "현주"];
/** 군대 동기(2026-11-11): 군 복무 중 만난 생활관 동기 한 명. 이름만 불리고 계급은 붙이지 않는다 */
const COMRADE = ["재혁", "상민", "용준", "대현", "성호", "찬영", "동건", "우진"];
const PET = ["콩이", "보리", "두부", "나비", "까미", "호두", "모카", "탄이", "솜이", "밤이"];

export function drawCast(r: Rng, name: string, avoid: string[] = []): Cast {
  const pick = (xs: string[]) => xs[r.int(0, xs.length - 1)];
  // 겹치면 목록의 다음 이름으로, 안 겹칠 때까지 넘긴다(2026-11-17 C: 한 칸만 넘겨 동생과 친구가 같은 이름이던 판)
  const next = (xs: string[], x: string, taken: string[]) => { let i = xs.indexOf(x); for (let k = 0; k < xs.length && taken.includes(xs[i]); k++) i = (i + 1) % xs.length; return xs[i]; };
  const friend = next(FRIEND, pick(FRIEND), [name, ...avoid]);
  const peer = next(PEER, pick(PEER), [name, friend, ...avoid]);
  // 뽑는 순서는 그대로 둔다(기존 이름이 바뀌지 않게). 선배와 전우도 나, 형제, 친구, 동기와 이름이 겹치면 다음 이름으로(2026-11-17 C)
  const boss = `${pick(SURNAME)} ${pick(BOSS_TITLE)}`;
  const client = `${pick(CLIENT)} ${pick(SURNAME)} 사장님`;
  const pet = pick(PET);
  const taken = [name, friend, peer, ...avoid];
  const senior = next(SENIOR, pick(SENIOR), taken);
  const comrade = next(COMRADE, pick(COMRADE), [...taken, senior]);
  return {
    친구: friend,
    상사: boss,
    동기: peer,
    거래처: client,
    반려: pet,
    선배: `${senior} 선배`, // 새 역할은 맨 끝에서 뽑아 기존 이름이 바뀌지 않게 한다
    전우: comrade,
  };
}

/** 조연 역할 → 처음 만났다는 기억 이름(2026-11-13: 만나기 전에는 이름으로 부르지 못한다) */
export const CAST_MEM: Partial<Record<CastRole, string>> = { 친구: "c_friend", 상사: "c_boss", 동기: "c_peer", 거래처: "c_client", 선배: "c_senior", 전우: "mil_buddy", 반려: "fm_pet" };

/** 문장 틀에 나오는 조연 */
export const castIn = (template: string): CastRole[] => CAST_ROLES.filter((r) => template.includes(`{${r}}`));
