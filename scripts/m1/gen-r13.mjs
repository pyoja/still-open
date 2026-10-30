// G1 R13: 가족 — 결혼·이혼·재혼·1인 가구·육아휴직. 실행: node --env-file=.env.local scripts/m1/gen-r13.mjs data/family.json
import fs from "node:fs";
import { fetchRows, num, kosisUrl, round } from "./lib.mjs";

const file = process.argv[2];
const out = [];
const t = (s) => String(s).replace(/\s+/g, " ").trim();
const nows = (s) => String(s).replace(/\s+/g, "").replace(/∼/g, "~");
const yearOf = (rows) => Number(String(rows[0].PRD_DE).slice(0, 4));
const SIDO = { 서울특별시: "서울", 부산광역시: "부산", 대구광역시: "대구", 인천광역시: "인천", 광주광역시: "광주", 대전광역시: "대전", 울산광역시: "울산", 세종특별자치시: "세종", 경기도: "경기", 강원특별자치도: "강원", 충청북도: "충북", 충청남도: "충남", 전북특별자치도: "전북", 전라남도: "전남", 경상북도: "경북", 경상남도: "경남", 제주특별자치도: "제주" };

function pct(items) {
  const tot = items.reduce((s, x) => s + x.n, 0);
  const v = items.map((x) => ({ label: x.label, value: round((x.n / tot) * 100, 1) }));
  v[v.length - 1].value = round(v[v.length - 1].value + (100 - v.reduce((s, x) => s + x.value, 0)), 1);
  return v;
}
const sidoVals = (rows, pick) => Object.entries(SIDO).map(([full, s]) => ({ label: s, value: pick(full) }));

// ───────── 1. 평균 초혼·재혼 연령 ─────────
{
  const T = ["101", "DT_1B83A05"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const g = (area, who) => num(rows.find((r) => t(r.C1_NM) === area && r.ITM_NM === who).DT);
  const base = { source: "국가데이터처 인구동향조사 · 시도별 평균초혼연령", year: y, url: kosisUrl(...T), grade: "A" };
  out.push({ id: "family.first_marriage_age.national", values: [{ label: "남편", value: g("전국", "남편") }, { label: "아내", value: g("전국", "아내") }], unit: "세", ...base, note: "초혼 부부의 평균 초혼 연령(혼인신고 기준). 결혼 사건의 시기와 배우자 나이를 정할 때 쓴다." });
  out.push({ id: "family.first_marriage_age.husband.sido", values: sidoVals(rows, (f) => g(f, "남편")), unit: "세", ...base, note: "시·도별 남성(남편)의 평균 초혼 연령. 서울이 가장 높다." });
  out.push({ id: "family.first_marriage_age.wife.sido", values: sidoVals(rows, (f) => g(f, "아내")), unit: "세", ...base, note: "시·도별 여성(아내)의 평균 초혼 연령." });

  const T2 = ["101", "INH_1B83A10"];
  const r2 = await fetchRows(...T2, { n: 1 });
  const g2 = (who) => num(r2.find((r) => t(r.C1_NM) === "전국" && r.ITM_NM === who).DT);
  out.push({ id: "family.remarriage_age.national", values: [{ label: "남편", value: g2("남편") }, { label: "아내", value: g2("아내") }], unit: "세", source: "국가데이터처 인구동향조사 · 평균 재혼연령(시도)", year: yearOf(r2), url: kosisUrl(...T2), grade: "A", note: "재혼 부부의 평균 재혼 연령." });
}

// ───────── 2. 초혼 부부의 혼인 연령 분포(남편·아내) ─────────
{
  const T = ["101", "DT_1B83A36"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const bucket = (label) => {
    const l = nows(label);
    if (l === "미상" || l === "계") return null;
    if (l === "15세미만") return "19세 이하";
    if (l === "75세이상") return "45세 이상";
    const m = /^(\d+)(?:-(\d+))?세$/.exec(l);
    if (!m) throw new Error("연령 라벨 이상: " + label);
    const a = Number(m[1]);
    if (a < 20) return "19세 이하";
    if (a >= 45) return "45세 이상";
    const lo = Math.floor(a / 5) * 5;
    return `${lo}~${lo + 4}세`;
  };
  const order = ["19세 이하", "20~24세", "25~29세", "30~34세", "35~39세", "40~44세", "45세 이상"];
  const dist = (side) => {
    const acc = new Map(order.map((o) => [o, 0]));
    for (const r of rows) {
      const own = t(side === "C1_NM" ? r.C1_NM : r.C2_NM);
      const other = t(side === "C1_NM" ? r.C2_NM : r.C1_NM);
      if (other !== "계") continue;
      const b = bucket(own);
      if (b) acc.set(b, acc.get(b) + num(r.DT));
    }
    return pct(order.map((label) => ({ label, n: acc.get(label) })));
  };
  const base = { source: "국가데이터처 인구동향조사 · 초혼부부의 연령별 혼인", year: y, url: kosisUrl(...T), grade: "A" };
  out.push({ id: "family.first_marriage_age.husband.dist", values: dist("C1_NM"), unit: "%", ...base, note: "초혼 부부 중 남편의 혼인 연령 구간 비중(5세 구간으로 합산, 연령 미상 제외). 결혼 나이를 뽑는 데 쓴다." });
  out.push({ id: "family.first_marriage_age.wife.dist", values: dist("C2_NM"), unit: "%", ...base, note: "초혼 부부 중 아내의 혼인 연령 구간 비중(5세 구간으로 합산, 연령 미상 제외)." });
}

// ───────── 3. 혼인·이혼 건수와 율 ─────────
{
  const T = ["101", "DT_1B8000F"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const g = (k) => num(rows.find((r) => t(r.C1_NM) === k).DT);
  const base = { source: "국가데이터처 인구동향조사 · 인구동태건수 및 동태율 추이", year: y, url: kosisUrl(...T), grade: "A" };
  out.push({ id: "family.marriage.count", value: g("혼인건수(건)"), unit: "건", ...base, note: "혼인신고 건수(전국)." });
  out.push({ id: "family.marriage.rate", value: g("조혼인율(천명당)"), unit: "천명당", ...base, note: "인구 1천 명당 혼인 건수(조혼인율)." });
  out.push({ id: "family.divorce.count", value: g("이혼건수(건)"), unit: "건", ...base, note: "이혼신고 건수(전국)." });
  out.push({ id: "family.divorce.rate", value: g("조이혼율(천명당)"), unit: "천명당", ...base, note: "인구 1천 명당 이혼 건수(조이혼율)." });
}

// ───────── 4. 혼인 종류(초혼·재혼) ─────────
{
  const T = ["101", "DT_1B83A11"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const c = (a, b) => num(rows.find((r) => t(r.C1_NM) === "전국" && t(r.C2_NM) === a && t(r.C3_NM) === b).DT);
  const items = [
    { label: "두 사람 모두 초혼", n: c("초혼", "초혼") },
    { label: "한쪽만 재혼", n: c("초혼", "재혼") + c("재혼", "초혼") },
    { label: "두 사람 모두 재혼", n: c("재혼", "재혼") },
  ];
  out.push({ id: "family.marriage_type.dist", values: pct(items), unit: "%", source: "국가데이터처 인구동향조사 · 시도/부부의 혼인종류별 혼인", year: y, url: kosisUrl(...T), grade: "A", note: "혼인신고 부부를 초혼·재혼 조합별로 나눈 비중(혼인 종류 미상 제외). 한쪽이라도 재혼인 부부가 약 17%다." });
}

// ───────── 5. 이혼: 혼인 지속 기간·미성년 자녀 ─────────
{
  const T = ["101", "DT_1B85006"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const g = (k) => num(rows.find((r) => t(r.C1_NM) === "전국" && nows(r.C2_NM) === k).DT);
  const items = [["0~4년", "0~4년"], ["5~9년", "5~9년"], ["10~14년", "10~14년"], ["15~19년", "15~19년"], ["20년이상", "20년 이상"]].map(([k, l]) => ({ label: l, n: g(k) }));
  out.push({ id: "family.divorce.duration.dist", values: pct(items), unit: "%", source: "국가데이터처 인구동향조사 · 시도/혼인지속기간(동거기간)별 이혼", year: y, url: kosisUrl(...T), grade: "A", note: "이혼한 부부가 함께 산 기간별 비중(미상 제외). 결혼 후 20년 이상 산 뒤의 이혼(황혼 이혼)이 가장 큰 구간이다." });

  const T2 = ["101", "DT_1B85007"];
  const r2 = await fetchRows(...T2, { n: 1 });
  const g2 = (k) => num(r2.find((r) => t(r.C1_NM) === "전국" && nows(r.ITM_NM) === k).DT);
  const items2 = [["미성년자녀-없음", "없음"], ["1명", "1명"], ["2명", "2명"], ["3명이상", "3명 이상"]].map(([k, l]) => ({ label: l, n: g2(k) }));
  out.push({ id: "family.divorce.minor_children.dist", values: pct(items2), unit: "%", source: "국가데이터처 인구동향조사 · 시도/미성년자녀수별 이혼", year: yearOf(r2), url: kosisUrl(...T2), grade: "A", note: "이혼한 부부의 미성년 자녀 수별 비중(미상 제외). 이혼 때 자녀가 있는지 정하는 데 쓴다." });
}

// ───────── 6. 1인 가구·독거노인 가구 ─────────
for (const [tbl, id, name, key, note] of [
  ["DT_1YL21161", "family.single_household.rate", "1인가구비율", "1인가구비율", "전체 일반가구 가운데 혼자 사는 가구의 비율. 전국 값은 national, 시·도별은 sido."],
  ["DT_1YL12701", "family.elderly_alone.rate", "독거노인가구비율", "독거노인가구비율", "전체 일반가구 가운데 65세 이상이 혼자 사는 가구의 비율. 전국 값은 national, 시·도별은 sido."],
]) {
  const T = ["101", tbl];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const g = (area) => num(rows.find((r) => t(r.C1_NM) === area && String(r.ITM_NM).replace(/\s+/g, "").includes(key)).DT);
  const base = { source: `국가데이터처 · ${name}(시도/시/군/구)`, year: y, url: kosisUrl(...T), grade: "A" };
  out.push({ id: id + ".national", value: g("전국"), unit: "%(비율)", ...base, note });
  out.push({ id: id + ".sido", values: sidoVals(rows, g), unit: "%(비율)", ...base, note });
}

// ───────── 7. 육아휴직 사용률 ─────────
{
  const T = ["101", "DT_CC2024D002"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const g = (rs, a, who) => num(rs.find((r) => t(r.C1_NM) === a && t(r.C2_NM) === who).DT);
  const base = { source: "국가데이터처 · 출생아 부모의 육아휴직 사용률", year: y, url: kosisUrl(...T), grade: "A" };
  out.push({ id: "family.parental_leave.rate.by_parent", values: [{ label: "아버지", value: g(rows, "계", "부") }, { label: "어머니", value: g(rows, "계", "모") }, { label: "부모 전체", value: g(rows, "계", "계") }], unit: "%(사용률)", ...base, note: "그 해 태어난 아이의 부모 가운데 육아휴직을 쓴 사람의 비율(분모 정의는 표 확인 필요). 어머니가 아버지의 약 7배." });
  const ages = ["30세 미만", "30~34세", "35~39세", "40세 이상"];
  out.push({ id: "family.parental_leave.rate.by_age.mother", values: ages.map((a) => ({ label: a, value: g(rows, a, "모") })), unit: "%(사용률)", ...base, note: "출생아 어머니의 연령대별 육아휴직 사용률." });
  out.push({ id: "family.parental_leave.rate.by_age.father", values: ages.map((a) => ({ label: a, value: g(rows, a, "부") })), unit: "%(사용률)", ...base, note: "출생아 아버지의 연령대별 육아휴직 사용률." });

  const T2 = ["101", "DT_CC2024D003"];
  const r2 = await fetchRows(...T2, { n: 1 });
  const sizes = ["300명 이상", "200~299명", "100~199명", "50~99명", "5~49명", "4명 이하"];
  const base2 = { source: "국가데이터처 · 기업체 규모별 출생아 부모의 육아휴직 사용률", year: yearOf(r2), url: kosisUrl(...T2), grade: "A" };
  out.push({ id: "family.parental_leave.rate.by_size.mother", values: sizes.map((a) => ({ label: a, value: g(r2, a, "모") })), unit: "%(사용률)", ...base2, note: "직장 규모별 어머니의 육아휴직 사용률. 4명 이하 사업장은 절반 수준이다(겹치지 않는 구간만 사용)." });
  out.push({ id: "family.parental_leave.rate.by_size.father", values: sizes.map((a) => ({ label: a, value: g(r2, a, "부") })), unit: "%(사용률)", ...base2, note: "직장 규모별 아버지의 육아휴직 사용률." });
}

for (const d of out) if (!/^[0-9]{4}$/.test(String(d.year))) throw new Error("연도 이상: " + d.id);
fs.writeFileSync(file, JSON.stringify(out, null, 2) + "\n");
console.log("쓴 항목", out.length, "→", file);
for (const d of out) console.log(d.id, d.year, d.values ? d.values.map((v) => `${v.label} ${v.value}`).join(", ").slice(0, 140) : d.value);
