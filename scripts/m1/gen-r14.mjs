// G1 R14: 집·돈 — 주택 소유·점유 형태·자산/부채·소득 분포·예금 금리·물가. 실행: node --env-file=.env.local scripts/m1/gen-r14.mjs data/money.json
import fs from "node:fs";
import { fetchRows, num, kosisUrl, round } from "./lib.mjs";

const file = process.argv[2];
const out = [];
const t = (s) => String(s).replace(/\s+/g, " ").trim();
const yearOf = (rows) => Number(String(rows[0].PRD_DE).slice(0, 4));
const SIDO = { 서울: "서울", 부산: "부산", 대구: "대구", 인천: "인천", 광주: "광주", 대전: "대전", 울산: "울산", 세종: "세종", 경기: "경기", 강원: "강원", 충북: "충북", 충남: "충남", 전북: "전북", 전남: "전남", 경북: "경북", 경남: "경남", 제주: "제주" };

function pct(items) {
  const tot = items.reduce((s, x) => s + x.n, 0);
  const v = items.map((x) => ({ label: x.label, value: round((x.n / tot) * 100, 1) }));
  v[v.length - 1].value = round(v[v.length - 1].value + (100 - v.reduce((s, x) => s + x.value, 0)), 1);
  return v;
}

// ───────── 1. 주택 소유(인구 기준): 연령별 소유율, 소유 건수 구성 ─────────
{
  const T = ["101", "DT_1LC0017"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  // 같은 연령 라벨이 남/여 하위 묶음으로 반복되므로 처음 나온 행(전체)을 쓴다
  const cell = (age, kind) => num(rows.find((r) => t(r.C1_NM) === age && t(r.C2_NM) === kind).DT);
  const ages = ["15-29세", "30-34세", "35-39세", "40-44세", "45-49세", "50-54세", "55-59세", "60-64세", "65-69세", "70-74세", "75-79세", "80세 이상"];
  const base = { source: "국가데이터처 주택소유통계 · 주택소유 여부별 인구", year: y, url: kosisUrl(...T), grade: "A" };
  out.push({ id: "money.homeownership.by_age", values: ages.map((a) => ({ label: a.replace("-", "~"), value: round((cell(a, "주택소유") / cell(a, "계")) * 100, 1) })), unit: "%(소유율)", ...base, note: "연령대별로 집을 한 채라도 가진 사람의 비율(가구가 아니라 개인 기준, 공동 소유 포함 여부는 표 정의 확인 필요). 첫 집 마련 나이를 정하는 데 쓴다." });
  const groups = ["청년층 계", "중장년층 계", "노년층 계"];
  const sum = (kind) => groups.reduce((s, g) => s + cell(g, kind), 0);
  out.push({ id: "money.homeownership.count.dist", values: pct([{ label: "1채", n: sum("1건") }, { label: "2채", n: sum("2건") }, { label: "3채 이상", n: sum("3건 이상") }]), unit: "%", ...base, note: "집을 가진 사람 가운데 1채·2채·3채 이상 소유 비중(청년층·중장년층·노년층 합계). 다주택자 장면의 확률에 쓴다." });
  out.push({ id: "money.homeownership.all", value: round((sum("주택소유") / sum("계")) * 100, 1), unit: "%(소유율)", ...base, note: "전체 인구 가운데 집을 가진 사람의 비율(청년층·중장년층·노년층 합계 — 0~14세는 표에 없어 전 연령 평균이 아니다)." });
}

// ───────── 2. 점유 형태(가구): 자가·임차·무상, 소득계층별 ─────────
{
  const T = ["116", "DT_MLTM_6908"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const g = (area, cls, kind) => num(rows.find((r) => t(r.C1_NM) === area && t(r.C2_NM) === cls && t(r.ITM_NM) === kind).DT);
  const base = { source: "국토교통부 주거실태조사 · (일반가구)지역별 소득계층별 점유형태", year: y, url: kosisUrl(...T), grade: "A" };
  const kinds = [["자가", "자가"], ["임차", "임차(전·월세)"], ["무상", "무상(가족 집 등)"]];
  out.push({ id: "money.tenure.dist", values: kinds.map(([k, l]) => ({ label: l, value: g("전국", "전체", k) })), unit: "%", ...base, note: "가구가 사는 집의 점유 형태 비중. 자가 58.4%, 임차 38.0%." });
  for (const [cls, id] of [["저소득층", "low"], ["중소득층", "mid"], ["고소득층", "high"]])
    out.push({ id: `money.tenure.dist.${id}`, values: kinds.map(([k, l]) => ({ label: l, value: g("전국", cls, k) })), unit: "%", ...base, note: `${cls} 가구의 점유 형태 비중. 소득이 높을수록 자가 비중이 크다.` });
}

// ───────── 3. 주택 보급률(시도) ─────────
{
  const T = ["101", "DT_1YL13401E"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const g = (a) => num(rows.find((r) => t(r.C1_NM) === a).DT);
  const base = { source: "국토교통부 주택보급률(시도)", year: y, url: kosisUrl(...T), grade: "A" };
  out.push({ id: "money.housing_supply.national", value: g("전국"), unit: "%(보급률)", ...base, note: "가구 수 대비 주택 수 비율. 100%를 넘어도 내 집이 있다는 뜻은 아니다(자가 58%)." });
  out.push({ id: "money.housing_supply.sido", values: Object.keys(SIDO).map((s) => ({ label: SIDO[s], value: g(s) })), unit: "%(보급률)", ...base, note: "시·도별 주택보급률." });
}

// ───────── 4. 가구 자산·부채(가구주 연령별) ─────────
{
  const T = ["101", "DT_1HDAAD01"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const AGES = [["(가구주 연령) 29세 이하", "29세 이하"], ["(가구주 연령) 30-39세", "30~39세"], ["(가구주 연령) 40-49세", "40~49세"], ["(가구주 연령) 50-59세", "50~59세"], ["(가구주 연령) 60세 이상", "60세 이상"]];
  const cell = (c1, c2, item) => num(rows.find((r) => t(r.C1_NM) === c1 && t(r.C2_NM) === c2 && t(r.ITM_NM) === item).DT);
  const base = { source: "국가데이터처 가계금융복지조사 · 가구특성별 자산·부채", year: y, url: kosisUrl(...T), grade: "A" };
  out.push({ id: "money.asset.avg.by_age", values: AGES.map(([k, l]) => ({ label: l, value: round(cell(k, "자산", "전가구 평균"), 0) })), unit: "만원", ...base, note: "가구주 연령별 가구당 평균 자산(부동산 포함). 50대가 가장 많고 평균이 중앙값보다 훨씬 크다." });
  out.push({ id: "money.asset.median.by_age", values: AGES.map(([k, l]) => ({ label: l, value: round(cell(k, "자산", "보유가구 중앙값"), 0) })), unit: "만원", ...base, note: "가구주 연령별 가구당 자산 중앙값(자산 보유 가구 기준 — 사실상 전 가구)." });
  out.push({ id: "money.debt.avg.by_age", values: AGES.map(([k, l]) => ({ label: l, value: round(cell(k, "부채", "전가구 평균"), 0) })), unit: "만원", ...base, note: "가구주 연령별 가구당 평균 부채(부채 없는 가구 포함). 40대가 가장 많다." });
  out.push({ id: "money.debt.holding_rate.by_age", values: AGES.map(([k, l]) => ({ label: l, value: round(cell(k, "부채", "보유가구 비율"), 1) })), unit: "%(보유율)", ...base, note: "가구주 연령별로 빚이 있는 가구의 비율." });
  out.push({ id: "money.asset.avg.all", value: round(cell("전체", "자산", "전가구 평균"), 0), unit: "만원", ...base, note: "전 가구 평균 자산." });
  out.push({ id: "money.asset.median.all", value: round(cell("전체", "자산", "보유가구 중앙값"), 0), unit: "만원", ...base, note: "전 가구 자산 중앙값." });
  out.push({ id: "money.debt.avg.all", value: round(cell("전체", "부채", "전가구 평균"), 0), unit: "만원", ...base, note: "전 가구 평균 부채(부채 없는 가구 포함)." });
}

// ───────── 5. 가구 소득 구간 분포 ─────────
{
  const T = ["101", "DT_1HDAAB03"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const bands = ["1000만원 미만", "1000~3000만원 미만", "3000~5000만원 미만", "5000~7000만원 미만", "7000~10000만원 미만", "10000만원 이상"];
  const labels = ["1,000만 원 미만", "1,000~3,000만 원", "3,000~5,000만 원", "5,000~7,000만 원", "7,000만~1억 원", "1억 원 이상"];
  const vals = bands.map((b, i) => ({ label: labels[i], value: round(num(rows.find((r) => t(r.C1_NM) === "전체" && t(r.C2_NM) === b).DT), 1) }));
  const drift = round(100 - vals.reduce((s, v) => s + v.value, 0), 1);
  if (Math.abs(drift) > 0.5) throw new Error("소득 분포 합 이상: " + drift);
  vals[vals.length - 1].value = round(vals[vals.length - 1].value + drift, 1);
  out.push({ id: "money.household_income.dist", values: vals, unit: "%", source: "국가데이터처 가계금융복지조사 · 가구특성별 소득구간별 가구분포", year: y, url: kosisUrl(...T), grade: "A", note: "전체 가구의 연 소득 구간별 비중(세전, 전년도 소득 기준 여부는 표 확인 필요)." });
}

// ───────── 6. 예금 금리(은행 정기예금, 신규취급액 기준 연 평균) ─────────
{
  const T = ["301", "DT_121Y002"];
  const rows = await fetchRows(...T, { prdSe: "Y", n: 11 });
  const pts = rows.filter((r) => t(r.C1_NM) === "정기예금").map((r) => ({ y: Number(String(r.PRD_DE).slice(0, 4)), v: num(r.DT) })).sort((a, b) => a.y - b.y);
  if (pts.length < 10) throw new Error("예금 금리 연수 " + pts.length);
  out.push({ id: "money.deposit_rate.annual", values: pts.map((p) => ({ label: `${p.y}년`, value: p.v })), unit: "연리%", source: "한국은행 예금은행 수신금리(신규취급액 기준) · 정기예금 연 평균 (KOSIS 제공)", year: pts[pts.length - 1].y, url: kosisUrl(...T), grade: "A", note: "시중은행 정기예금의 연도별 평균 신규 금리. 저축 이자 계산과 '예금 6%대' 같은 옛 이야기의 보정에 쓴다." });
}

// ───────── 7. 물가: 소비자물가지수로 계산한 연 상승률 ─────────
{
  const T = ["101", "DT_1J22003"];
  const rows = await fetchRows(...T, { prdSe: "Y", n: 14 });
  const idx = new Map(rows.filter((r) => t(r.C1_NM) === "전국").map((r) => [Number(String(r.PRD_DE).slice(0, 4)), num(r.DT)]));
  const years = [...idx.keys()].sort((a, b) => a - b);
  const last = years[years.length - 1];
  const vals = [];
  for (let yr = last - 9; yr <= last; yr++) vals.push({ label: `${yr}년`, value: round((idx.get(yr) / idx.get(yr - 1) - 1) * 100, 1) });
  out.push({ id: "money.inflation.annual", values: vals, unit: "%(상승률)", source: "국가데이터처 소비자물가지수(2020=100) 전국 연 평균 — 전년 대비 상승률은 지수에서 계산", year: last, url: kosisUrl(...T), grade: "A", note: "소비자물가 연 상승률(최근 10년). 지수값에서 직접 계산(전년 지수 대비)." });
  out.push({ id: "money.cpi.2020base", values: years.map((yr) => ({ label: `${yr}년`, value: idx.get(yr) })), unit: "지수(2020=100)", source: "국가데이터처 소비자물가지수(2020=100) 전국 연 평균", year: last, url: kosisUrl(...T), grade: "A", note: "연도별 물가 수준. 옛 월급·집값을 오늘 돈으로 환산할 때 쓴다." });
}

for (const d of out) if (!/^[0-9]{4}$/.test(String(d.year))) throw new Error("연도 이상: " + d.id);
fs.writeFileSync(file, JSON.stringify(out, null, 2) + "\n");
console.log("쓴 항목", out.length, "→", file);
for (const d of out) console.log(d.id, d.year, d.values ? d.values.map((v) => `${v.label} ${v.value}`).join(", ").slice(0, 150) : d.value);
