// 화면이 쓰는 한 판의 진행. 엔진은 20년을 한 번에 굴리므로, 고른 선택을 모아 다시 굴려 현재 상태를 만든다.
import { CARDS_BY_ID } from "../cards/cards";
import { simulateLife, type LifeResult } from "../engine/simulate";
import { PATHS, type Path } from "../engine/params";
import { createRng } from "../engine/rng";

export interface PlayOptions {
  waitYears: number;
  sideJob: boolean;
}
export type Choices = Record<number, number>; // 해 → 고른 선택지 번호

export function runLife(seed: number, path: Path, o: PlayOptions, choices: Choices): LifeResult {
  return simulateLife(seed, path, { waitYears: o.waitYears, sideJob: o.sideJob, choose: (_c, y) => choices[y] ?? 0 });
}

export interface WhatIf {
  year: number;
  cardId: string;
  picked: number;
  instead: number;
  diff: number; // 다른 선택을 했을 때 마지막 통장 − 실제 마지막 통장(원)
}

/** 같은 운(같은 씨앗·같은 카드)에서 선택 하나만 바꿔 마지막 통장이 가장 크게 달라지는 경우. */
export function bestWhatIf(seed: number, path: Path, o: PlayOptions, base: LifeResult): WhatIf | null {
  const made: Choices = {};
  for (const y of base.years) if (y.card) made[y.year] = y.card.choice;
  let best: WhatIf | null = null;
  for (const y of base.years) {
    if (!y.card) continue;
    const n = CARDS_BY_ID[y.card.id].choices.length;
    for (let i = 0; i < n; i++) {
      if (i === y.card.choice) continue;
      const alt = runLife(seed, path, o, { ...made, [y.year]: i });
      const diff = alt.netWorthAtEnd - base.netWorthAtEnd;
      if (!best || Math.abs(diff) > Math.abs(best.diff)) best = { year: y.year, cardId: y.card.id, picked: y.card.choice, instead: i, diff };
    }
  }
  return best;
}

/** 가게 이름은 지어낸 것. 실제 상호를 쓰지 않는다. */
const NAMES: Record<Path, string[]> = {
  cafe: ["골목 모퉁이 커피", "느린 오후 커피", "작은 창가 커피", "비 오는 날 커피"],
  chicken: ["달빛 통닭", "바삭한 저녁 치킨", "한 마리 더 치킨", "야식 정류장 치킨"],
  online: ["작은 상자 생활잡화점", "밤샘 포장 간식몰", "하루 한 박스 반찬몰", "서랍 속 선물 소품점"],
  ai: ["밤샘 앱 스튜디오", "작은 모델 연구소", "한 줄 프롬프트 랩", "새벽 코드 공방"],
  bunsik: ["골목 떡볶이 신호등", "김 오르는 분식", "포장마차 한 칸 분식", "늦은 점심 김밥"],
  academy: ["작은 책상 학원", "골목 끝 공부방", "방과 후 연필 학원", "한 칸 교실 학원"],
};
export function shopName(seed: number, path: Path): string {
  return NAMES[path][seed % NAMES[path].length];
}

/** 길은 고르는 게 아니라 뽑힌다(같은 씨앗이면 같은 길). 네 길의 확률은 같다. */
export function pickPath(seed: number): Path {
  return createRng(seed).fork("path").pickWeighted(PATHS, [1, 1, 1, 1]);
}
