// 결과 화면 v2에 쓰는 계산. 화면과 분리한 순수 함수 — 통계 숫자는 data에서만 읽는다(id 와 함께 돌려줘 화면이 출처를 붙인다).
import { dist, num } from "../engine/data";
import { sameDay } from "./cohort";
import { QUINTILE_NAME } from "./facts";
import { formatMan, STATUS_NAME, type LogLine } from "./narrate";
import type { BirthOptions, Life, YearRow } from "./simulate";
import { bandTable, LE } from "./tables";

const MEDIAN_ASSET = bandTable("money.asset.median.by_age");
const MEDIAN_WAGE = bandTable("work.wage.median.by_age");
const DEBT_RATE = bandTable("money.debt.holding_rate.by_age");
const UNEMPLOY = bandTable("work.unemployment.by_age");

const isWork = (r: YearRow) => r.status === "job" || r.status === "selfemp";
const signed = (man: number) => `${man >= 0 ? "+" : "−"}${formatMan(Math.round(Math.abs(man)))}`;
const lastRow = (l: Life) => l.rows[l.rows.length - 1];
export const lifetimeIncome = (l: Life) => Math.round(l.rows.reduce((s, r) => s + r.income * 12, 0));

// ───────── 1. 장례 한 줄 ─────────
export function funeralLine(l: Life): string {
  const r = lastRow(l);
  const kids = l.births.filter((b) => b.diedAt === undefined).length; // 먼저 떠난 아이는 세지 않는다(가족 깊이 L)
  const tail = "마지막 길을 배웅했습니다. 3일 동안 빈소가 열렸습니다.";
  const spouse = r?.marital === "married";
  if (spouse && kids > 0) return `배우자와 자녀 ${kids}명이 ${tail}`;
  if (kids > 0) return `${r?.marital === "widowed" ? "먼저 떠난 배우자를 기억하는 " : ""}자녀 ${kids}명이 ${tail}`;
  if (spouse) return `배우자가 ${tail}`;
  return `${l.deathAge < 20 ? "가족과 친구들" : "친구와 이웃들"}이 ${tail}`;
}

/** 마지막 길에 곁에 있던 사람을 이름으로 부른 한 줄(2026-11-17 5차: 마지막 장면을 더 뭉클하게). 씨앗으로 문장을 고른다 */
export function farewellLine(l: Life): string {
  const r = lastRow(l);
  const spouse = l.marriages[l.marriages.length - 1]?.spouseName;
  const kid = l.births.find((b) => b.diedAt === undefined)?.name;
  if (r?.marital === "married" && spouse) return `배우자 ${spouse}의 손은 오래도록 놓이지 않았습니다.`;
  if (kid) return `${kid}의 어릴 적 이야기가 빈소에서 오래 이어졌습니다.`;
  const friend = l.cast.find((c) => c.role === "친구")?.name;
  if (friend) return `친구 ${friend}의 손에는 오래된 사진이 들려 있었습니다.`;
  return "조용한 방에 오래 불이 켜져 있었습니다.";
}

/** 살아온 날수(대략) */
export const daysLived = (l: Life) => l.deathAge * 365 + Math.floor(l.deathAge / 4);

const BIG_GOOD = new Set(["n_marry", "n_remarry", "n_kid", "n_firstjob", "house_buy", "sal_promo", "shop_open", "date_start", "partner"]);
/** 스쳐 지나가는 좋은 날들: 나이가 고르게 퍼지도록 좋은 줄 4~6개(2026-11-17 5차) */
export function goodMoments(l: Life, max = 5): { age: number; text: string }[] {
  const all: { age: number; text: string }[] = [];
  const big: { age: number; text: string }[] = [];
  for (const r of l.rows) {
    const g = r.story.find((s) => s.tone === "good" && s.text.length <= 60) ?? r.story.find((s) => s.tone === "good");
    if (g) all.push({ age: r.age, text: g.text });
    const b = r.story.find((s) => s.tone === "good" && BIG_GOOD.has((s as { id?: string }).id ?? ""));
    if (b) big.push({ age: r.age, text: b.text });
  }
  // 큰 장면(결혼, 출생, 첫 직장, 집, 승진, 가게 열기 등)이 3개 이상이면 그것들로 고른다
  if (big.length >= 3) return big.length <= max ? big : Array.from({ length: max }, (_, i) => big[Math.round((i * (big.length - 1)) / (max - 1))]);
  if (all.length <= max) return all;
  return Array.from({ length: max }, (_, i) => all[Math.round((i * (all.length - 1)) / (max - 1))]);
}

export function lastYearLine(l: Life): string {
  const r = lastRow(l);
  const st = r?.status;
  const how = st === "retired" ? "일에서 물러난 채" : st === "job" ? "일터에 나가던 중에" : st === "selfemp" ? "가게를 지키던 중에" : st === "seeking" ? "일자리를 찾던 중에" : st === "school" || st === "baby" ? "어린 나이에" : "";
  return `${l.deathAge}세. ${how ? how + " " : ""}마지막 해를 맞았습니다.`;
}

// ───────── 2. 특징 칩 3개 ─────────
export function traitChips(l: Life): string[] {
  const seeking = l.rows.filter((r) => r.status === "seeking").length;
  const owned = l.rows.filter((r) => r.owner).length;
  const shop = l.rows.filter((r) => r.status === "selfemp").length;
  const first = l.marriages.find((m) => !m.remarriage)?.age;
  const avgHealth = l.rows.reduce((s, r) => s + r.state.health, 0) / l.rows.length;
  const c: string[] = [];
  if (first !== undefined && first <= 27) c.push("일찍 결혼한 사람");
  if (first !== undefined && first >= 35) c.push("늦게 결혼한 사람");
  if (l.shops.some((s) => s.closed)) c.push("문을 닫은 사람");
  if (shop >= 10) c.push("가게를 지킨 사람");
  if (l.shops.length > 0 && !l.shops.some((s) => s.closed)) c.push("가게를 연 사람");
  if (seeking >= 5) c.push("오래 일자리를 찾은 사람");
  if (l.divorces.length > 0) c.push("이별을 겪은 사람");
  if (l.births.length >= 3) c.push("아이가 많았던 사람");
  if (l.marriages.length === 0) c.push("혼자 걸은 사람");
  if (owned >= 30) c.push("내 집에서 오래 산 사람");
  if (owned === 0 && l.deathAge >= 40) c.push("끝내 집이 없던 사람");
  if (l.rows.some((r) => r.status === "college")) c.push("대학을 다닌 사람");
  if (l.rows.some((r) => r.status === "military")) c.push("군에 다녀온 사람");
  if (avgHealth < 45) c.push("몸이 약했던 사람");
  if (l.deathAge >= 90) c.push("오래 산 사람");
  if (l.deathAge < 50) c.push("일찍 떠난 사람");
  c.push(`${l.region.split(" ").slice(1).join(" ")}에서 태어난 사람`, "평범한 하루를 쌓은 사람", `${l.deathAge}세를 산 사람`);
  return [...new Set(c)].slice(0, 3);
}

// ───────── 3. 인생을 가른 일 3개 ─────────
export interface Turning { age: number; text: string; chips: string[]; score: number }

export function turningPoints(l: Life, n = 3): Turning[] {
  const scored: Turning[] = [];
  for (let i = 1; i < l.rows.length; i++) {
    const p = l.rows[i - 1];
    const r = l.rows[i];
    const dAsset = p.assets > 0 ? r.assets - p.assets : 0;
    const dMonth = r.income - p.income;
    const statusChange = r.status !== p.status;
    const dHealth = r.state.health - p.state.health;
    const score =
      Math.abs(dAsset) / Math.max(1000, MEDIAN_ASSET(r.age)) +
      Math.abs(dMonth * 12) / Math.max(1000, MEDIAN_WAGE(r.age) * 12) +
      (statusChange ? 0.6 : 0) +
      Math.abs(dHealth) / 40 +
      r.events.length * 0.15 +
      r.story.filter((s) => s.tone !== "plain").length * 0.1 +
      (r.story.some((s) => s.roll) ? 0.3 : 0);
    if (score <= 0.15) continue;
    const pick = r.story.find((s) => s.roll) ?? r.story.find((s) => s.tone === "bad") ?? r.story.find((s) => s.tone === "good") ?? r.story[0];
    const text = pick?.text ?? (r.events.length ? r.events.join(" · ") : statusChange ? `${STATUS_NAME[p.status]}에서 ${STATUS_NAME[r.status]}으로 넘어갔습니다.` : "큰 변화가 있었습니다.");
    const chips: string[] = [];
    if (Math.abs(dAsset) >= 500) chips.push(`자산 ${signed(dAsset)}`);
    if (Math.abs(dMonth) >= 10) chips.push(`월소득 ${signed(dMonth)}`);
    if (statusChange) chips.push(`${STATUS_NAME[p.status]} → ${STATUS_NAME[r.status]}`);
    if (Math.abs(dHealth) >= 10) chips.push(`건강 ${dHealth > 0 ? "+" : "−"}${Math.round(Math.abs(dHealth))}`);
    if (pick?.roll) chips.push(`🎲 ${pick.roll.pct}% ${pick.roll.ok ? "성공" : "실패"}`);
    scored.push({ age: r.age, text, chips, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, n).sort((a, b) => a.age - b.age);
}

/** 게임 속 확률을 굴린 횟수와 성공 수 */
export function rollSummary(l: Life): { n: number; ok: number } {
  const rolls = l.rows.flatMap((r) => r.story).filter((s) => s.roll);
  return { n: rolls.length, ok: rolls.filter((s) => s.roll!.ok).length };
}

// ───────── 4. 재산 곡선 ─────────
export interface CurvePoint { age: number; mine: number; median: number }

export function assetCurve(l: Life): CurvePoint[] {
  return l.rows.filter((r) => r.age >= 20).map((r) => ({ age: r.age, mine: r.assets, median: MEDIAN_ASSET(r.age) }));
}

// ───────── 5. 평생 가계부 ─────────
export interface Ledger {
  totalIncome: number;
  workYears: number;
  seekYears: number;
  shopCount: number;
  shopClosed: number;
  homeYears: number;
  lastAssets: number;
  lastStatus: string;
  avgState: { health: number; mind: number; skill: number; bond: number };
  /** 같은 나이대 통계 문장(출처 id 와 함께) */
  notes: { key: string; text: string; id: string }[];
}

export function ledger(l: Life): Ledger {
  const n = Math.max(1, l.rows.length);
  const avg = (f: (r: YearRow) => number) => Math.round(l.rows.reduce((s, r) => s + f(r), 0) / n);
  const last = lastRow(l);
  const workAge = l.rows.find(isWork)?.age ?? 30;
  const shopClosed = l.shops.filter((s) => s.closed).length;
  return {
    totalIncome: lifetimeIncome(l),
    workYears: l.rows.filter(isWork).length,
    seekYears: l.rows.filter((r) => r.status === "seeking" || r.status === "prep").length,
    shopCount: l.shops.length,
    shopClosed,
    homeYears: l.rows.filter((r) => r.owner).length,
    lastAssets: last?.assets ?? 0,
    lastStatus: last ? STATUS_NAME[last.status] : "—",
    avgState: { health: avg((r) => r.state.health), mind: avg((r) => r.state.mind), skill: avg((r) => r.state.skill), bond: avg((r) => r.state.bond) },
    notes: [
      { key: "income", text: `${workAge + 10}세 무렵 임금근로자의 월 중위소득은 ${formatMan(MEDIAN_WAGE(workAge + 10))}입니다`, id: "work.wage.median.by_age" },
      { key: "shop", text: `새로 연 사업체의 5년 뒤 생존율은 ${num("survival.firm.5y")}%입니다`, id: "survival.firm.5y" },
      { key: "home", text: `전국 가구의 ${dist("money.tenure.dist").find((d) => d.label === "자가")!.value}%가 자기 집에 삽니다`, id: "money.tenure.dist" },
      { key: "asset", text: `${last?.age ?? l.deathAge}세 가구의 자산 중앙값은 ${formatMan(MEDIAN_ASSET(l.deathAge))}입니다`, id: "money.asset.median.by_age" },
    ],
  };
}

/** 평생 번 돈 나누기(2026-11-17 E): 근로(직장, 휴직 등), 가게, 국민연금, 학생 수입과 병 봉급, 투자와 예금 이자. total은 다섯의 합이다.
 *  근로와 가게는 세전 월 소득 x 12(lifetimeIncome과 같은 셈), 투자는 굴린 몫의 손익과 양수인 예금 이자(오늘 돈 가치) */
export interface Earnings { work: number; shop: number; pension: number; side: number; invest: number; total: number }
export function earnings(l: Life): Earnings {
  const e = { work: 0, shop: 0, pension: 0, side: 0, invest: 0 };
  for (const r of l.rows) {
    if (r.status === "selfemp") e.shop += r.income * 12; else e.work += r.income * 12;
    e.pension += r.money?.pension ?? 0;
    e.side += r.money?.side ?? 0;
    e.invest += (r.money?.invest ?? 0) + Math.max(0, r.money?.interest ?? 0);
  }
  const out = { work: Math.round(e.work), shop: Math.round(e.shop), pension: Math.round(e.pension), side: Math.round(e.side), invest: Math.round(e.invest) };
  return { ...out, total: out.work + out.shop + out.pension + out.side + out.invest };
}

/** 결혼, 이혼, 자녀를 말로: "결혼 1번, 이혼 없음, 자녀 2명" */
export function familyWords(l: Life): string {
  const m = l.marriages.length, d = l.divorces.length, k = l.births.length;
  return [m ? `결혼 ${m}번` : "결혼하지 않음", d ? `이혼 ${d}번` : m ? "이혼 없음" : "", k ? `자녀 ${k}명` : "자녀 없음"].filter(Boolean).join(", ");
}

/** 다닌 회사(다닌 차례대로): 이름, 일한 해, 처음과 마지막 직급. 같은 회사로 돌아가면 해를 더한다 */
export interface Workplace { name: string; years: number; from: number; to: number; firstRank?: string; lastRank?: string }
export function workplaces(l: Life): Workplace[] {
  const out: Workplace[] = [];
  for (const r of l.rows) {
    if (r.status !== "job" || !r.company) continue;
    let w = out.find((x) => x.name === r.company);
    if (!w) { w = { name: r.company, years: 0, from: r.age, to: r.age, firstRank: r.rank }; out.push(w); }
    w.years++; w.to = r.age;
    if (r.rank) { w.lastRank = r.rank; w.firstRank ??= r.rank; }
  }
  return out;
}

/** 결과 화면 10년 결산 표(2026-11-05 사용자, 랜덤입사게임의 해마다 결산을 10년씩 묶음). 큰 지출은 그 10년에 한 번에 나간 가장 큰 돈 */
export interface Decade { from: number; earn: number; spent: number; assets: number; big?: string }
const BIG_NAME: Record<string, string> = { wedding_cost: "결혼 비용", house_buy: "집 장만", jeonse_in: "전세 보증금", shop_open: "가게 창업", divorce_split: "이혼 재산 분할" };
export function decades(l: Life): Decade[] {
  const out: Decade[] = [];
  for (const r of l.rows) {
    if (!r.money) continue;
    const from = Math.floor(r.age / 10) * 10;
    let d = out[out.length - 1];
    if (!d || d.from !== from) { d = { from, earn: 0, spent: 0, assets: 0 }; out.push(d); }
    d.earn += r.money.earn;
    d.spent += r.money.tax + r.money.spend;
    d.assets = r.assets;
    const big = r.story.filter((x) => x.id && BIG_NAME[x.id] && (x.cash ?? 0) < 0).map((x) => BIG_NAME[x.id!]);
    if (big.length) d.big = [...new Set([...(d.big ? d.big.split(", ") : []), ...big])].join(", ");
  }
  return out;
}

// ───────── 6. 같은 날 태어난 사람들과 비교 ─────────
export interface PeerResult { name: string; title: string; deathAge: number; income: number }
export interface PeerRank { incomeRank: number; ageRank: number; total: number }

/** 번 돈·수명 등수(1등이 가장 많이·오래). 동점은 먼저 나온 쪽(나)이 앞선다 */
export function rankAmong(l: Life, peers: { deathAge: number; income: number }[]): PeerRank {
  const mineIncome = lifetimeIncome(l);
  return {
    incomeRank: 1 + peers.filter((p) => p.income > mineIncome).length,
    ageRank: 1 + peers.filter((p) => p.deathAge > l.deathAge).length,
    total: peers.length + 1,
  };
}

export function peerResults(seed: number, basis: BirthOptions["basis"], titleOf: (l: Life) => string): PeerResult[] {
  return sameDay(seed, { basis }).map((p) => ({ name: p.name, title: titleOf(p.life), deathAge: p.life.deathAge, income: lifetimeIncome(p.life) }));
}

// ───────── 7. 이 인생이 진 것 ─────────
export interface Lost { title: string; years: number; text: string; note?: { text: string; id: string } }

export function lostThings(l: Life): Lost[] {
  const out: Lost[] = [];
  const seek = l.rows.filter((r) => r.status === "seeking" || r.status === "prep");
  if (seek.length > 0) {
    const a = seek[0].age;
    out.push({ title: "일자리를 찾던 해", years: seek.length, text: `${seek.length}년을 일자리를 찾으며 보냈습니다.`, note: { text: `${a}세 무렵 실업률은 ${UNEMPLOY(a)}%입니다`, id: "work.unemployment.by_age" } });
  }
  const sick = l.rows.filter((r) => r.age >= 20 && r.state.health < 40);
  if (sick.length > 0) out.push({ title: "몸이 아팠던 해", years: sick.length, text: `건강이 많이 나빴던 해가 ${sick.length}년 있었습니다. 그만큼 일과 관계도 힘들었을 것입니다.` });
  const broke = l.rows.filter((r) => r.age >= 30 && r.assets > 0 && r.assets < MEDIAN_ASSET(r.age) * 0.15);
  if (broke.length > 0) {
    const a = broke[0].age;
    out.push({ title: "돈이 막힌 해", years: broke.length, text: `같은 나이대 중간 가구의 15%에도 못 미치는 자산으로 ${broke.length}년을 났습니다.`, note: { text: `${a}세 무렵 가구의 ${DEBT_RATE(a)}%는 빚이 있습니다`, id: "money.debt.holding_rate.by_age" } });
  }
  const closed = l.shops.filter((s) => s.closed);
  if (closed.length > 0) out.push({ title: "닫은 가게", years: closed.length, text: `가게 ${closed.length}곳이 문을 닫았습니다. 애쓴 시간이 있었습니다.`, note: { text: `새로 연 사업체의 5년 생존율은 ${num("survival.firm.5y")}%입니다`, id: "survival.firm.5y" } });
  if (l.divorces.length > 0) out.push({ title: "헤어진 사이", years: l.divorces.length, text: `${l.divorces.length}번의 이별을 겪었습니다.`, note: { text: `조이혼율은 인구 1천 명당 ${num("family.divorce.rate")}건입니다`, id: "family.divorce.rate" } });
  if (l.deathAge < LE[l.sex] - 10) out.push({ title: "못 채운 시간", years: Math.round(LE[l.sex] - l.deathAge), text: `기대수명보다 ${Math.round(LE[l.sex] - l.deathAge)}년 일찍 떠났습니다.`, note: { text: `${l.sex === "male" ? "남성" : "여성"}의 기대수명은 ${LE[l.sex]}세입니다`, id: `life.expectancy.${l.sex}` } });
  return out;
}

// ───────── 8. 이 게임 vs 실제 통계 ─────────
export interface CompareLine { k: string; mine: string; national: string; id: string }

export function compareTable(l: Life): CompareLine[] {
  const first = l.marriages.find((m) => !m.remarriage)?.age;
  const fm = dist("family.first_marriage_age.national");
  const nat = (l.sex === "male" ? fm[0] : fm[1]).value;
  const last = lastRow(l);
  const own = dist("money.tenure.dist").find((d) => d.label === "자가")!.value;
  return [
    { k: "수명", mine: `${l.deathAge}세`, national: `기대수명 ${LE[l.sex]}세`, id: `life.expectancy.${l.sex}` },
    { k: "초혼 나이", mine: first !== undefined ? `${first}세` : "결혼하지 않음", national: `평균 ${nat}세`, id: "family.first_marriage_age.national" },
    { k: "자녀 수", mine: `${l.births.length}명`, national: `합계출산율 ${num("region.tfr.national")}명`, id: "region.tfr.national" },
    { k: "마지막 해 집", mine: last?.owner ? "자기 집" : "자기 집 없음", national: `가구의 ${own}%가 자가`, id: "money.tenure.dist" },
    { k: "마지막 가구 자산", mine: formatMan(last?.assets ?? 0), national: `같은 나이대 중앙값 ${formatMan(MEDIAN_ASSET(l.deathAge))}`, id: "money.asset.median.by_age" },
  ];
}

// ───────── 공유 후크: 출발선 → 도착선 → 희귀도 ─────────
/** 마지막 순자산을 전 가구 순자산 5분위에 견준다. 표에는 분위별 평균만 있고 경계값이 없어서,
 *  이웃한 두 분위 평균의 기하평균을 경계로 어림한다(어림 방식은 게임 가정, 평균값은 출처 있는 통계) */
export const NETWORTH_ID = "start.household.networth_dist";
const NETWORTH_CUTS = (() => {
  const m = dist(NETWORTH_ID).map((d) => d.value / 10000); // 원 → 만 원
  return m.slice(1).map((v, i) => Math.sqrt(Math.max(1, m[i]) * v));
})();
/** 1(하위 20%) ~ 5(상위 20%) */
export const assetQuintile = (assets: number) => 1 + NETWORTH_CUTS.filter((c) => assets >= c).length;

/** 결말(인생 제목)별 비율(%). 자동 선택으로 1만 판(씨앗 1~10000)을 굴려 잰 게임 안 비율이다. 실제 통계가 아니다.
 *  결말 규칙이 바뀌면 result.test.ts 의 측정 시험이 어긋남을 알려 준다. 표에 없는 결말은 1% 미만으로 본다 */
export const ENDING_RATE: Record<string, number> = {
  "일로 채운 인생": 14.4, "한 번 문을 닫은 사람": 13.9, "두 번째 봄": 10.3, "혼자 다시 선 부모": 8.9, "평생 세입자": 8.8,
  "내 집에서 오래 산 사람": 8.6, "내 가게의 주인": 7.8, "평범해서 특별한 한 사람": 7.2, "사람 곁의 인생": 6.0, "백세를 바라본 사람": 4.8,
  "혼자서도 충분했던 삶": 4.0, "일찍 저문 해": 2.4, "북적이던 집": 2.1, "너무 이른 작별": 0.4, "작은 가게가 회사가 된 사람": 0.4,
}; // 2026-12-09 다시 측정(직업 다양성으로 이직과 은퇴 뒤 일자리가 늘어 일한 해가 길어짐, 가장 흔한 결말 15% 이하)

export interface Hook { start: string; end: string; rare: string; text: string }

export function endingRarity(title: string): string {
  const n = Math.round(ENDING_RATE[title] ?? 0);
  return n >= 1 ? `이 결말은 게임 속 100판 중 ${n}판` : "이 결말은 게임 속 100판 중 1판도 안 됨";
}

export function shareHook(l: Life, title: string): Hook {
  const place = l.region.split(" ").slice(1).join(" ") || l.region;
  const start = `${place} ${QUINTILE_NAME[l.quintile - 1]} 집에서 태어나`;
  const last = lastRow(l);
  const end = l.deathAge < 20 || !last ? `${l.deathAge}세에 떠남` : `${last.owner ? "내 집에서 " : ""}자산 ${QUINTILE_NAME[assetQuintile(last.assets) - 1]}로 마침`;
  const rare = endingRarity(title);
  return { start, end, rare, text: `${start} → ${end} → ${rare}` };
}

// ───────── 9. 떠오른 장면 ─────────
export function pickScenes(log: LogLine[], max = 10, min = 8): LogLine[] {
  const strong = log.filter((x) => x.tone !== "plain");
  const sample = (a: LogLine[], k: number) => (a.length <= k ? a : Array.from({ length: k }, (_, i) => a[Math.floor((i * a.length) / k)]));
  let out = sample(strong, max);
  if (out.length < min) {
    const rest = sample(log.filter((x) => x.tone === "plain" && x.age >= 7), min - out.length);
    out = [...out, ...rest];
  }
  return out.sort((a, b) => a.age - b.age);
}

// ───────── 10. 아직 살아 보지 않은 삶 ─────────
export function unlivedLives(l: Life, n = 3): string[] {
  const first = l.marriages.find((m) => !m.remarriage)?.age;
  const c: string[] = [];
  if (l.shops.length === 0) c.push("내 가게를 열어 보는 삶 — 손님을 기다리는 하루를 살아 봅니다.");
  if (l.sex === "male" && !l.rows.some((r) => r.status === "military")) c.push("군에 다녀오는 삶 — 입대와 전역 사이의 시간을 살아 봅니다.");
  if (!l.rows.some((r) => r.status === "college")) c.push("대학에 가 보는 삶 — 다른 출발선에서 시작해 봅니다.");
  if (l.marriages.length === 0) c.push("가정을 꾸려 보는 삶 — 결혼과 육아의 시간을 지나 봅니다.");
  if (first !== undefined && first <= 30) c.push("늦게 결혼하는 삶 — 혼자 보내는 시간이 더 긴 서른을 살아 봅니다.");
  if (first !== undefined && first > 30) c.push("일찍 결혼하는 삶 — 이른 나이에 가족을 이루는 시간을 살아 봅니다.");
  if (l.sido !== "서울") c.push("서울에서 태어나는 삶 — 다른 동네의 출발선에 서 봅니다.");
  if (l.sido === "서울") c.push("지방에서 태어나는 삶 — 서울 밖의 출발선에 서 봅니다.");
  if (!l.rows.some((r) => r.owner)) c.push("내 집을 마련하는 삶 — 집이 있는 노년을 살아 봅니다.");
  if (l.deathAge < 80) c.push("백세 가까이 사는 삶 — 아주 긴 노년을 살아 봅니다.");
  c.push("다른 성별로 태어나는 삶 — 같은 동네, 다른 길을 걸어 봅니다.", "전혀 다른 동네에서 태어나는 삶 — 새 출발선에서 시작합니다.", "평범한 하루를 한 번 더 — 같은 씨앗, 다른 선택을 해 봅니다.");
  const k = l.seed % c.length;
  return [...c.slice(k), ...c.slice(0, k)].slice(0, n);
}
