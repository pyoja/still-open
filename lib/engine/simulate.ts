// 한 판의 인생. 화면과 분리된 순수 함수 — 같은 씨앗값이면 같은 결과.
import { dist } from "./data";
import { ASSUMED, COMMON, PATHS, GLOBAL_TUNED, pathParams, type Path, type PathParams } from "./params";
import { createRng, type Rng } from "./rng";
import type { Card } from "../cards/cards";
import { drawCard } from "../cards/draw";

export const HORIZON_YEARS = 20; // 1턴 = 1년, 최대 20년

export interface Start {
  age: number; // 출발 나이(25~29)
  savings: number; // 모은 돈(원)
  status: string; // 창업 직전 처지(통계 칸 이름 그대로)
  motive: string; // 창업 동기
  region: string; // 시도
  path: Path;
}

export interface YearLog {
  year: number;
  age: number;
  revenue: number;
  profit: number;
  cash: number;
  debt: number;
  stamina: number;
  events: string[];
  card?: { id: string; choice: number }; // 이 해에 나온 카드와 고른 선택지(카드를 켠 판만)
}

export type Cause = "financial" | "personal" | "sold" | "horizon";

export interface LifeResult {
  seed: number;
  path: Path;
  start: Start;
  openedAge: number;
  startupCost: number;
  years: YearLog[];
  closedYear: number | null; // null이면 20년을 채움
  cause: Cause;
  netWorthAtEnd: number; // 현금 − 빚
  ending: string;
  aftermath: string | null; // 폐업 뒤 한 문장(통계 확률로 뽑음)
}

export interface Options {
  sideJob?: boolean; // 회사를 다니며 시작(월급 유지, 체력만 소모)
  waitYears?: number; // "1년 더 모을까?"로 기다린 해 수
  params?: Partial<PathParams>; // 보정 시험용
  global?: Partial<typeof GLOBAL_TUNED>; // 보정 시험용(회수율·접을 확률)
  choose?: (card: Card, year: number) => number; // 주면 사건 카드를 켠다. 고른 선택지 번호(0부터)를 돌려준다
}

function drawStart(rng: Rng, path: Path, waitYears: number): Start {
  const label = (id: string) => {
    const d = dist(id);
    return rng.pickWeighted(d.map((v) => v.label), d.map((v) => v.value));
  };
  const savings0 = COMMON.savingsMedian * Math.exp(rng.normal(0, ASSUMED.savingsSigma));
  return {
    age: rng.int(25, 29) + waitYears,
    savings: savings0 + waitYears * COMMON.salaryYear2529 * ASSUMED.saveRate,
    status: label("start.status.before_founding"),
    motive: label("start.motive.dist"),
    region: label("start.region.dist"),
    path,
  };
}

export function simulateLife(seed: number, path: Path, opts: Options = {}): LifeResult {
  const rng = createRng(seed);
  const p = pathParams(path, opts.params);
  const start = drawStart(rng.fork("start"), path, opts.waitYears ?? 0);
  const sim = rng.fork("life");
  const side = !!opts.sideJob && start.status === "임금근로자";
  const g = { ...GLOBAL_TUNED, ...opts.global };

  const cost = p.startupCost * Math.exp(sim.normal(-(ASSUMED.costSigma ** 2) / 2, ASSUMED.costSigma));
  const own = Math.min(start.savings, p.ownRatio * cost);
  const debt = cost - own;
  let cash = start.savings - own;
  let revenueYear = p.rev0 * 12 * Math.exp(sim.normal(-(p.sigmaRev ** 2) / 2, p.sigmaRev));
  let stamina = 100;
  const cardRng = rng.fork("cards"); // 카드 뽑기는 본 난수와 분리 — 카드를 꺼도 본 결과는 그대로
  const usedCards = new Set<string>();

  const years: YearLog[] = [];
  let closedYear: number | null = null;
  let cause: Cause = "horizon";

  for (let y = 1; y <= HORIZON_YEARS; y++) {
    const events: string[] = [];
    if (y > 1) revenueYear *= 1 + sim.normal(ASSUMED.growthMu, ASSUMED.growthSigma);
    let rev = revenueYear;
    if (sim.chance(COMMON.pRecession)) {
      rev *= 1 + ASSUMED.recessionRevShock;
      events.push("recession");
    }
    const sideNow = side && stamina > 0;
    if (sideNow) rev *= ASSUMED.sideJobRevFactor;
    let cardLog: YearLog["card"];
    let cardClose = false;
    let cardSell = false;
    if (opts.choose) {
      if (y > 1 && !sideNow) stamina = Math.min(100, stamina + ASSUMED.staminaRecovery); // 쉬어 가며 조금씩 돌아온다
      const card = drawCard(cardRng.fork(`y${y}`), path, usedCards, y);
      if (card) {
        usedCards.add(card.id);
        const choice = Math.min(Math.max(opts.choose(card, y), 0), card.choices.length - 1);
        const e = card.choices[choice].effect;
        if (e.rev) {
          rev *= 1 + e.rev;
          revenueYear *= 1 + e.rev / 2; // 바뀐 매출의 절반은 다음 해에도 남는다
        }
        cash += e.cash ?? 0;
        stamina = Math.min(100, stamina + (e.stamina ?? 0));
        cardClose = !!e.close;
        cardSell = !!e.sell;
        cardLog = { id: card.id, choice };
      }
    }
    const margin = p.margin - p.drag * Math.exp(-(y - 1) / p.tauYears) + sim.normal(0, p.sigmaMargin);
    const profit = rev * margin - debt * COMMON.loanRate;
    cash += profit - COMMON.livingCost + (sideNow ? COMMON.salaryYear2529 : 0);
    if (sideNow) stamina -= ASSUMED.sideJobStaminaLoss;
    if (sideNow && stamina <= 0) events.push("quit_side_job");

    // 체력이 바닥나 가면 건강 때문에 접을 위험이 커진다(카드를 켠 판만, 난수는 한 번 그대로 쓴다)
    const tired = opts.choose && stamina < ASSUMED.lowStaminaLine ? 1 + (ASSUMED.lowStaminaLine - Math.max(stamina, 0)) / (ASSUMED.lowStaminaLine / 2) : 1;
    const personal = sim.chance(COMMON.pPersonalClosure * tired);
    const quit = profit < 0 && sim.chance(g.pQuit); // 영업 적자인 해에 자금이 바닥나기 전에 스스로 접음
    const early = y === 1 && !!p.pEarly && sim.chance(p.pEarly); // 첫해에 많이 접는 길의 모양을 맞춘다(난수는 이 길에서만 더 쓴다)
    const broke = cash < -p.liquidity * cost || quit || early || cardClose || cardSell;
    if (personal) events.push("health");
    years.push({ year: y, age: start.age + y, revenue: rev, profit, cash, debt, stamina: Math.max(stamina, 0), events, ...(cardLog ? { card: cardLog } : {}) });
    if (personal || broke) {
      closedYear = y;
      cause = cardSell ? "sold" : personal ? "personal" : "financial"; // 사장님이 직접 넘긴 선택이 우연한 사건보다 먼저
      break;
    }
  }

  const netWorthAtEnd = cash - debt + (closedYear === null ? 0 : (cause === "sold" ? ASSUMED.saleRecovery : g.recovery) * cost);
  const aft = dist("survival.closure.aftermath");
  const aftermath = closedYear === null ? null : sim.fork("aftermath").pickWeighted(aft.map((v) => v.label), aft.map((v) => v.value));
  return { seed, path, start, openedAge: start.age, startupCost: cost, years, closedYear, cause, netWorthAtEnd, ending: endingName(closedYear, cause, netWorthAtEnd, path), aftermath };
}

/** 지금 나올 수 있는 결말 전부(도감용). endingName의 반환값과 같아야 한다 */
export const ENDING_NAMES = [
  "첫해를 못 넘긴 가게",
  "3년 고비에 꺾인 가게",
  "3년 안에 정리한 가게",
  "조용히 내린 셔터",
  "빚이 남은 셔터",
  "오래 버티다 정리한 가게",
  "오래 버텼지만 빚이 남은 가게",
  "넉넉히 마무리한 가게",
  "10년 넘게 버틴 가게",
  "10년 넘게 버텼지만 빚이 남은 가게",
  "건강 때문에 멈춘 가게",
  "권리금을 받고 넘긴 가게",
  "계정째 넘긴 스토어",
  "앱을 팔고 떠난 사람",
  "자리 잡은 가게",
  "20년을 채운 가게",
  "빚을 안고 20년을 채운 가게",
] as const;

const RICH_CLOSE = 150_000_000; // 닫을 때 손에 남은 돈이 이 이상이면 "넉넉히"
const RICH_HORIZON = 300_000_000; // 20년 뒤 이 이상이면 "자리 잡은"
const SOLD_NAME: Record<Path, string> = { cafe: "권리금을 받고 넘긴 가게", chicken: "권리금을 받고 넘긴 가게", online: "계정째 넘긴 스토어", ai: "앱을 팔고 떠난 사람", bunsik: "권리금을 받고 넘긴 가게", academy: "원생과 함께 넘긴 학원" };

/** 결말 이름: 얼마나 버텼나 × 어떻게 끝났나 × 돈이 남았나 */
export function endingName(closedYear: number | null, cause: Cause, netWorth: number, path: Path): string {
  if (cause === "sold") return SOLD_NAME[path];
  if (closedYear === null) return netWorth >= RICH_HORIZON ? "자리 잡은 가게" : netWorth >= 0 ? "20년을 채운 가게" : "빚을 안고 20년을 채운 가게";
  if (cause === "personal") return "건강 때문에 멈춘 가게";
  const clean = netWorth >= 0;
  if (closedYear <= 1) return "첫해를 못 넘긴 가게";
  if (closedYear <= 3) return clean ? "3년 안에 정리한 가게" : "3년 고비에 꺾인 가게";
  if (closedYear <= 6) return clean ? "조용히 내린 셔터" : "빚이 남은 셔터";
  if (closedYear <= 9) return clean ? "오래 버티다 정리한 가게" : "오래 버텼지만 빚이 남은 가게";
  return netWorth >= RICH_CLOSE ? "넉넉히 마무리한 가게" : clean ? "10년 넘게 버틴 가게" : "10년 넘게 버텼지만 빚이 남은 가게";
}

export interface Cohort {
  player: LifeResult;
  peers: LifeResult[]; // 같은 날 창업한 4명
}

/** 같은 해에 창업한 4명이 같은 통계로 다른 길을 간다. 씨앗값이 같으면 같은 4명. */
export function simulateCohort(seed: number, playerPath: Path, opts: Options = {}): Cohort {
  const pick = createRng(seed).fork("peers");
  const peers = [0, 1, 2, 3].map((i) => simulateLife(createRng(seed).fork(`peer${i}`).int(0, 2 ** 31 - 1), pick.pickWeighted(PATHS, [1, 1, 1, 1])));
  return { player: simulateLife(seed, playerPath, opts), peers };
}

/** 3년 이상 살아남았는지(보정 시험용): 3년째 말까지 닫지 않았다 */
export const survivedThrough = (r: LifeResult, years: number): boolean => r.closedYear === null || r.closedYear > years;
