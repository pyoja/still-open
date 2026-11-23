// 남는 돈을 어디에 둘까(2026-11-15, intent/career-money-realism.md 제안 B2). 첫 월급 카드에서 고른다.
// 해마다 지난 실제 연도 하나를 씨앗값으로 뽑아 그해 수익률을 쓴다(data/money.json money.return.*).
// 예금은 지금처럼 P.depositRate. 기본 선택(예금과 적금)이면 아무것도 바뀌지 않아 자동 인생(통계)은 그대로다.
// 게임이며 투자 조언이 아니다.
import { dist } from "../engine/data";
import type { Rng } from "../engine/rng";

export type Asset = "deposit" | "index" | "stock" | "global" | "crypto";
export const ASSET_NAME: Record<Asset, string> = { deposit: "예금과 적금", index: "지수 펀드", stock: "국내 주식", global: "해외 주식", crypto: "가상자산" };

/** 첫 월급 카드 선택지 번호 → 통장 중 투자 비중(나머지는 예금). 비중은 게임 가정(D): 하나를 고르면 남는 돈의 절반, 나눠 담기는 예금 40, 지수 30, 해외 20, 가상자산 10 */
export const MIXES: Partial<Record<Asset, number>>[] = [
  {},
  { index: 0.5 },
  { stock: 0.5 },
  { global: 0.5 },
  { crypto: 0.5 },
  { index: 0.3, global: 0.2, crypto: 0.1 },
];

const yearMap = (id: string) => new Map(dist(id).map((d) => [Number(d.label), d.value / 100]));
let cache: { kospi: Map<number, number>; global: Map<number, number>; crypto: Map<number, number>; years: number[]; cryptoYears: number[] } | null = null;
function tables() {
  if (cache) return cache;
  const kospi = yearMap("money.return.kospi");
  const global = yearMap("money.return.sp500_krw");
  const crypto = yearMap("money.return.bitcoin");
  const years = [...kospi.keys()].filter((y) => global.has(y)).sort((a, b) => a - b);
  cache = { kospi, global, crypto, years, cryptoYears: [...crypto.keys()].sort((a, b) => a - b) };
  return cache;
}

/** 가상자산 한 해 수익률의 상한(+50%). 실제 비트코인에는 +1000%를 넘는 해가 있어 그대로 복리로 쌓으면 말년 재산이 수천억 원이 된다(2026-11-19 8차 사용자 결정 추천대로, 게임 가정, D 등급) */
export const CRYPTO_CAP = 0.5;

/** 해외 주식 한 해 수익률에 얹는 흔들림(표준편차 15%p, 게임 가정 D 등급). 지난 실제 연도 하나만 뽑으면 장기 성적이 늘 가장 좋아 첫 월급 카드의 정답이 되어 버린다(2026-11-19 10차 8순위 사용자 결정 A). 환율과 종목 선택의 운이 해마다 얹힌다고 본다. */
export const GLOBAL_NOISE = 0.15;
/** 해외 주식 양도차익에 붙는 세금(양도소득세 22%, 연 250만 원 공제는 무시한 간이 가정 D 등급). 오른 해 수익에서만 뗀다. */
// 해외 주식: 오른 해 수익에 22%를 떼고(실제 양도세 구조를 단순화한 게임 가정, D 등급, 손실 상계는 하지 않아 실제보다 무겁다) 해마다 ±15% 운을 더한다.
export const GLOBAL_TAX = 0.22;

/** 이 해 각 자산의 수익률(소수). 지난 실제 연도 하나를 뽑는다(가상자산은 값이 있는 해에서 따로) */
export function yearReturns(r: Rng): { year: number; ret: Record<Exclude<Asset, "deposit">, number> } {
  const t = tables();
  const year = t.years[Math.floor(r.next() * t.years.length)];
  const cy = t.crypto.has(year) ? year : t.cryptoYears[Math.floor(r.next() * t.cryptoYears.length)];
  const k = t.kospi.get(year)!;
  // 지수 펀드 = 코스피 수익률에서 보수를 뺀 값, 국내 주식 직접 = 코스피에 종목 운(평균은 조금 낮고 흔들림이 큼, D)
  const z = r.normal(0, 1);
  const z2 = r.normal(0, 1); // 해외 주식 흔들림(뒤에 뽑아 다른 자산의 난수 순서를 바꾸지 않는다)
  return { year, ret: { index: k - 0.005, stock: k - 0.03 + 0.2 * z, global: ((g) => (g > 0 ? g * (1 - GLOBAL_TAX) : g))(Math.max(-0.6, t.global.get(year)! + GLOBAL_NOISE * z2)), crypto: Math.min(CRYPTO_CAP, Math.max(-0.95, t.crypto.get(cy)!)) } };
}

// 오늘 돈 가치(2026-11-16 15차, D1): 해마다 뽑은 같은 해의 소비자물가 상승률을 수익률, 예금 이자, 집값 변동에서 빼 모두 실질 값으로 쓴다
const CPI = yearMap("money.cpi.yearly");
/** 그해 소비자물가 상승률(소수) */
export const cpiOf = (year: number): number => CPI.get(year) ?? 0;
// 집값 변동률(시도, 연도). 값이 없는 시도(광주, 전남)와 해(세종 2013년 전)는 전국 값
const HOUSE = new Map(dist("money.house_price.change").map((d) => [d.label, d.value / 100]));
/** 그해 이 시도의 실질 집값 변화율(명목 변동률 - 물가 상승률, 소수) */
export const houseRealChange = (sido: string, year: number): number => (HOUSE.get(`${sido} ${year}`) ?? HOUSE.get(`전국 ${year}`) ?? 0) - cpiOf(year);

/** 통장(양수일 때만) 중 투자한 몫이 예금 대비 더 번(잃은) 돈(만 원) */
export function investGain(bank: number, mix: Partial<Record<Asset, number>>, ret: Record<Exclude<Asset, "deposit">, number>, depositRate: number): number {
  if (bank <= 0) return 0;
  let g = 0;
  for (const [a, w] of Object.entries(mix) as [Exclude<Asset, "deposit">, number][]) g += bank * w * (ret[a] - depositRate);
  return Math.round(g);
}

/** 선택지 설명 줄에 쓰는 통계(지난 해들에서 계산): 연평균 수익률(복리, 실제로 돈이 불어난 속도), 가장 나빴던 해, 떨어진 해 수.
 * 2026-11-15 사용자 결정(추천대로): 해마다 수익률의 단순 평균은 가상자산처럼 출렁임이 큰 자산을 실제보다 크게 보이게 해서 복리로 바꿨다 */
export function assetStats(a: Exclude<Asset, "deposit">): { avg: number; worst: number; worstYear: number; best: number; bestYear: number; down: number; n: number; from: number; to: number } {
  const t = tables();
  const m = a === "global" ? t.global : a === "crypto" ? t.crypto : t.kospi;
  const ys = a === "crypto" ? t.cryptoYears : t.years;
  const vs = ys.map((y) => (a === "crypto" ? Math.min(CRYPTO_CAP, m.get(y)!) : a === "global" ? (m.get(y)! > 0 ? m.get(y)! * (1 - GLOBAL_TAX) : m.get(y)!) : m.get(y)!));
  let wi = 0;
  let bi = 0;
  vs.forEach((v, i) => { if (v < vs[wi]) wi = i; if (v > vs[bi]) bi = i; });
  return { avg: vs.reduce((g, v) => g * (1 + v), 1) ** (1 / vs.length) - 1, worst: vs[wi], worstYear: ys[wi], best: vs[bi], bestYear: ys[bi], down: vs.filter((v) => v < 0).length, n: vs.length, from: ys[0], to: ys[ys.length - 1] };
}
