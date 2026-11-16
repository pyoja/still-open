// 일생 편 기록: 끝낸 인생 요약을 내 브라우저에만 남긴다. 추모관·도감·훈장은 이 기록에서 계산한다.
// 이름은 게임이 지어 준 가상의 이름이다. 커스텀 판만 직접 적은 이름이 들어가며 이 브라우저 밖으로 나가지 않는다.
import type { Life } from "../life/simulate";
import { lifeTitle } from "../life/ending";
import { narrate, type LogLine } from "../life/narrate";
import { randomName } from "../life/names";
import { customKey } from "../life/custom";
import type { StorageLike } from "./store";

export const LIVES_KEY = "born-in-korea:lives";
export const MAX_LIVES = 200;
export const MAX_STARS = 6;

export interface LifeShop { name: string; ending: string; closed: boolean; years: number }

/** 리드가 saveLife 에 넘기는 값(저장 때 id·at 이 붙는다) */
export interface FinishedLife {
  seed: number;
  basis: "births" | "pop";
  name: string;
  sex: "male" | "female";
  region: string;
  birthYear: number;
  deathAge: number;
  cause: string;
  title: string;
  titleWhy: string;
  quintile: number;
  workedYears: number;
  lifetimeIncomeMan: number;
  finalAssetsMan: number;
  marriages: number;
  children: number;
  shops: LifeShop[];
  /** ☆ 표시한 줄(최대 6개) */
  stars: LogLine[];
  /** 만난 통계 id */
  seenNoteIds: string[];
  /** 만난 사건·이야기 id */
  eventIds: string[];
  // 훈장 판정용 요약
  seekingYears: number;
  ownerYears: number;
  militaryYears: number;
  /** 사는 곳을 옮긴 횟수(상경·이사·귀향·귀촌) */
  moves?: number;
  /** 수도권으로 옮겨 간 적이 있는가 */
  movedToMetro?: boolean;
  /** 태어난 곳으로 돌아간 적이 있는가 */
  returnedHome?: boolean;
  collegeYears: number;
  divorces: number;
  remarried: boolean;
  widowed: boolean;
  /** 커스텀 모드 판(이름, 성별, 지역, 형편을 정함). 훈장, 도감, 첫 화면 통계에 넣지 않는다. 값은 기록 id 구분용 */
  custom?: string;
}

export interface LifeRecord extends FinishedLife {
  id: string;
  at: number;
}

const BIRTH_YEAR = 2026;
const cnt = (l: Life, f: (r: Life["rows"][number]) => boolean) => l.rows.filter(f).length;

/** 엔진이 끝낸 Life 를 저장용 요약으로 바꾼다. stars 는 화면에서 ☆ 한 줄들(없으면 빈 배열) */
export function toFinishedLife(life: Life, opts: { basis?: "births" | "pop"; stars?: LogLine[]; name?: string } = {}): FinishedLife {
  const t = lifeTitle(life);
  const notes = new Set<string>();
  const ids = new Set<string>();
  let prev: Life["rows"][number] | null = null;
  let hadJob = false;
  for (const r of life.rows) {
    for (const l of narrate(prev, r, hadJob)) if (l.note) notes.add(l.note.id);
    for (const s of r.story) {
      if (s.note) notes.add(s.note.id);
      if (s.id) ids.add(s.id);
    }
    if (r.status === "job") hadJob = true;
    prev = r;
  }
  return {
    seed: life.seed,
    basis: opts.basis ?? "births",
    name: opts.name ?? life.custom?.name ?? randomName(life.seed, life.sex),
    sex: life.sex,
    region: life.region,
    birthYear: BIRTH_YEAR,
    deathAge: life.deathAge,
    cause: life.cause,
    title: t.title,
    titleWhy: t.why,
    quintile: life.quintile,
    workedYears: cnt(life, (r) => r.status === "job" || r.status === "selfemp"),
    lifetimeIncomeMan: life.rows.reduce((s, r) => s + r.income * 12, 0),
    finalAssetsMan: life.rows[life.rows.length - 1]?.assets ?? 0,
    marriages: life.marriages.length,
    children: life.births.length,
    shops: life.shops.map((s) => ({ name: s.name, ending: s.ending, closed: s.closed, years: s.years })),
    stars: (opts.stars ?? []).slice(0, MAX_STARS),
    seenNoteIds: [...notes],
    eventIds: [...ids],
    seekingYears: cnt(life, (r) => r.status === "seeking"),
    ownerYears: cnt(life, (r) => r.owner),
    militaryYears: cnt(life, (r) => r.status === "military"),
    moves: life.moves?.length ?? 0,
    movedToMetro: (life.moves ?? []).some((m) => ["서울", "경기", "인천"].includes(m.to.split(" ")[0]) && !["서울", "경기", "인천"].includes(m.from.split(" ")[0])),
    returnedHome: (life.moves ?? []).some((m) => m.to === life.region),
    collegeYears: cnt(life, (r) => r.status === "college"),
    divorces: life.divorces.length,
    remarried: life.marriages.some((m) => m.remarriage),
    widowed: life.rows.some((r) => r.events.includes("사별")),
    ...(life.custom ? { custom: customKey(life.custom) } : {}),
  };
}

export const lifeId = (seed: number, basis: string, custom?: string) => `${basis}:${seed}${custom ? `:${custom}` : ""}`;

/** 훈장, 도감, 통계에 넣는 기록(커스텀 판 뺌) */
export const plainLives = <T extends { custom?: string }>(lives: T[]): T[] => lives.filter((l) => !l.custom);

export function parseLives(raw: string | null): LifeRecord[] {
  try {
    const v = JSON.parse(raw ?? "[]");
    return Array.isArray(v) ? (v as LifeRecord[]).filter((x) => x && typeof x.seed === "number" && typeof x.deathAge === "number") : [];
  } catch {
    return [];
  }
}

/** 브라우저 저장소(없거나 막혀 있으면 null) */
export function browserStorage(): StorageLike | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export function listLives(s: StorageLike | null = browserStorage()): LifeRecord[] {
  try {
    return s ? parseLives(s.getItem(LIVES_KEY)) : [];
  } catch {
    return [];
  }
}

/** 저장한다. 같은 seed·basis 는 다시 저장하지 않는다. 실패하면 false(게임은 계속된다) */
export function saveLife(f: FinishedLife, s: StorageLike | null = browserStorage(), now: number = Date.now()): boolean {
  if (!s) return false;
  try {
    const id = lifeId(f.seed, f.basis, f.custom);
    const lives = listLives(s);
    if (lives.some((x) => x.id === id)) return false;
    const rec: LifeRecord = { ...f, stars: f.stars.slice(0, MAX_STARS), id, at: now };
    let kept = [rec, ...lives].slice(0, MAX_LIVES);
    // 용량 초과면 오래된 것부터 줄여 다시 시도한다
    for (;;) {
      try {
        s.setItem(LIVES_KEY, JSON.stringify(kept));
        return true;
      } catch {
        if (kept.length <= 1) return false;
        kept = kept.slice(0, Math.ceil(kept.length / 2));
      }
    }
  } catch {
    return false;
  }
}

export function clearLives(s: StorageLike | null = browserStorage()): void {
  try {
    s?.removeItem(LIVES_KEY);
  } catch {
    /* 저장소가 막혀 있으면 지울 것도 없다 */
  }
}

export function lifeStats(all: LifeRecord[]) {
  const lives = plainLives(all);
  const titles: Record<string, number> = {};
  for (const l of lives) titles[l.title] = (titles[l.title] ?? 0) + 1;
  return {
    count: lives.length,
    avgAge: lives.length ? Math.round((lives.reduce((s, l) => s + l.deathAge, 0) / lives.length) * 10) / 10 : 0,
    titles,
    longest: lives.reduce<LifeRecord | null>((a, l) => (!a || l.deathAge > a.deathAge ? l : a), null),
    noteIds: new Set(lives.flatMap((l) => l.seenNoteIds)),
    eventIds: new Set(lives.flatMap((l) => l.eventIds)),
  };
}
