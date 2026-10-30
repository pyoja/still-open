// 한 판의 인생. 화면과 분리된 순수 함수 — 같은 씨앗값이면 같은 결과.
import { dist } from "./data";
import { ASSUMED, COMMON, PATHS, GLOBAL_TUNED, pathParams, type Path, type PathParams } from "./params";
import { createRng, type Rng } from "./rng";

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
}

export type Cause = "financial" | "personal" | "horizon";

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
    const margin = p.margin - p.drag * Math.exp(-(y - 1) / p.tauYears) + sim.normal(0, p.sigmaMargin);
    const profit = rev * margin - debt * COMMON.loanRate;
    cash += profit - COMMON.livingCost + (sideNow ? COMMON.salaryYear2529 : 0);
    if (sideNow) stamina -= ASSUMED.sideJobStaminaLoss;
    if (sideNow && stamina <= 0) events.push("quit_side_job");

    const personal = sim.chance(COMMON.pPersonalClosure);
    const quit = profit < 0 && sim.chance(g.pQuit); // 영업 적자인 해에 자금이 바닥나기 전에 스스로 접음
    const broke = cash < -p.liquidity * cost || quit;
    if (personal) events.push("health");
    years.push({ year: y, age: start.age + y, revenue: rev, profit, cash, debt, stamina: Math.max(stamina, 0), events });
    if (personal || broke) {
      closedYear = y;
      cause = personal ? "personal" : "financial";
      break;
    }
  }

  const netWorthAtEnd = cash - debt + (closedYear === null ? 0 : g.recovery * cost);
  const aft = dist("survival.closure.aftermath");
  const aftermath = closedYear === null ? null : sim.fork("aftermath").pickWeighted(aft.map((v) => v.label), aft.map((v) => v.value));
  return { seed, path, start, openedAge: start.age, startupCost: cost, years, closedYear, cause, netWorthAtEnd, ending: endingName(closedYear, cause, netWorthAtEnd), aftermath };
}

/** 첫 버전에서 가능한 결말(나머지 — 2호점·권리금 매각·월천·앱 매각 — 은 M3 선택지와 함께). */
export function endingName(closedYear: number | null, cause: Cause, netWorth: number): string {
  if (closedYear === null) return "20년을 채운 가게";
  if (closedYear >= 10) return "10년 넘게 버틴 가게";
  if (cause === "personal") return "건강 때문에 멈춘 가게";
  return netWorth >= 0 ? "조용히 내린 셔터" : "빚이 남은 셔터";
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
