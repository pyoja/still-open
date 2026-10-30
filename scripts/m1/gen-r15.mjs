// G1 R15: 건강·마음·미래 — 암 유병률·흡연·음주·스트레스·장래인구. 실행: node --env-file=.env.local scripts/m1/gen-r15.mjs data/health.json data/future.json
import fs from "node:fs";
import { fetchRows, num, kosisUrl, round } from "./lib.mjs";

const [healthFile, futureFile] = process.argv.slice(2);
const health = [];
const future = [];
const t = (s) => String(s).replace(/\s+/g, " ").trim();
const nows = (s) => String(s).replace(/\s+/g, "");
const yearOf = (rows) => Number(String(rows[0].PRD_DE).slice(0, 4));
const SIDO = { 서울특별시: "서울", 부산광역시: "부산", 대구광역시: "대구", 인천광역시: "인천", 광주광역시: "광주", 대전광역시: "대전", 울산광역시: "울산", 세종특별자치시: "세종", 경기도: "경기", 강원특별자치도: "강원", 충청북도: "충북", 충청남도: "충남", 전북특별자치도: "전북", 전라남도: "전남", 경상북도: "경북", 경상남도: "경남", 제주특별자치도: "제주" };

// ───────── 1. 암 유병률(5년 유병, 성·연령별) ─────────
{
  const T = ["117", "DT_117N_A00124"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const ages = [...new Set(rows.map((r) => t(r.C3_NM)))].filter((a) => a !== "계");
  const rate = (sex, age) => {
    const r = rows.find((x) => t(x.C1_NM).startsWith("모든 암") && t(x.C2_NM) === sex && t(x.C3_NM) === age && t(x.ITM_NM).includes("조유병률"));
    if (!r) throw new Error(`암 유병률 없음: ${sex}/${age}`);
    return round(num(r.DT), 0);
  };
  const base = { source: "보건복지부·국립암센터 암등록통계 · 24개 암종/성/연령(5세)별 5년 암유병자수, 유병률", year: y, url: kosisUrl(...T), grade: "A" };
  for (const [sx, nm] of [["male", "남자"], ["female", "여자"]])
    health.push({ id: `health.cancer.prevalence_5y.${sx}.by_age`, values: ages.map((a) => ({ label: a.replace("-", "~"), value: rate(nm, a) })), unit: "명/10만 명", ...base, note: `${nm}의 연령대별 모든 암 5년 조유병률(최근 5년 안에 암 진단을 받고 살아 있는 사람, 인구 10만 명당). 나이가 들수록 급격히 커진다. 암 진단 사건의 나이대별 확률에 쓴다.` });
}

// ───────── 2. 흡연(국민건강보험공단 일반건강검진 수검자) ─────────
{
  const T = ["350", "DT_35007_N045"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const ageLabels = [...new Set(rows.map((r) => t(r.C1_NM)))].filter((a) => /세/.test(a) && !/합계/.test(a));
  const cnt = (age, sex, cat) => {
    const r = rows.find((x) => t(x.C1_NM) === age && t(x.C2_NM) === sex && t(x.C3_NM) === cat);
    return r ? num(r.DT) : 0;
  };
  const base = { source: "국민건강보험공단 건강검진통계 · 연령별 성별 흡연 관련 문항 (일반건강검진 수검자)", year: y, url: kosisUrl(...T), grade: "A" };
  for (const [sx, nm] of [["male", "남자"], ["female", "여자"]]) {
    const vals = [];
    for (const a of ageLabels) {
      const tot = cnt(a, nm, "비흡연") + cnt(a, nm, "현재금연") + cnt(a, nm, "현재흡연");
      if (tot < 1000) continue;
      vals.push({ label: a.replace(/\s*~\s*/g, "~"), value: round((cnt(a, nm, "현재흡연") / tot) * 100, 1) });
    }
    if (vals.length < 8) throw new Error("흡연 연령 수 " + vals.length);
    health.push({ id: `health.smoking.current_rate.${sx}.by_age`, values: vals, unit: "%(흡연율)", ...base, note: `${nm}의 연령대별 현재 흡연자 비율. 모집단은 전 국민이 아니라 건강검진을 받은 사람(직장·지역가입자 수검자)이라 실제와 다를 수 있다.` });
  }
}

// ───────── 3. 고위험 음주율·스트레스 인지율(시도) ─────────
for (const [tbl, id, name, note] of [
  ["DT_1YL20291E", "health.high_risk_drinking.sido", "고위험음주율", "월 1회 이상 한 번에 많이(남자 7잔·여자 5잔 이상) 마시는 사람의 비율의 시·도별 값(지역건강통계 기준 정의는 표 확인 필요)."],
  ["DT_1YL21041E", "health.stress_perceived.sido", "스트레스인지율", "평소 스트레스를 '대단히 많이' 또는 '많이' 느낀다고 답한 사람의 비율의 시·도별 값(정의는 표 확인 필요)."],
]) {
  const T = ["101", tbl];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const g = (full) => num(rows.find((r) => t(r.C1_NM) === full).DT);
  health.push({ id, values: Object.entries(SIDO).map(([full, s]) => ({ label: s, value: g(full) })), unit: "%(비율)", source: `질병관리청 지역사회건강조사 · ${name}(시도/시/군/구)`, year: y, url: kosisUrl(...T), grade: "A", note });
}

// ───────── 4. 사회적 지원(OECD 삶의 질 지표, 대한민국) ─────────
{
  const T = ["101", "DT_2KAC003"];
  const rows = await fetchRows(...T, { n: 1 });
  const r = rows.find((x) => t(x.C1_NM) === "대한민국" && nows(x.ITM_NM) === "-사회적지원");
  if (!r) throw new Error("사회적 지원 없음");
  health.push({ id: "health.social_support.korea", value: round(num(r.DT), 1), unit: "%(비율)", source: "국가데이터처 삶의 질 지표 · 사회적 지원 (대한민국)", year: yearOf(rows), url: kosisUrl(...T), grade: "B", note: "표 항목 이름은 '사회적 지원'. 어려울 때 의지할 사람이 있다고 답한 비율로 보이나 정의는 표 해설 확인 필요(그래서 B). 외로움·고립 장면의 배경 숫자." });
}

// ───────── 5. 장래인구추계(중위, 전국) ─────────
{
  const T = ["101", "DT_1BPB003"];
  const first = await fetchRows(...T, { n: 1 });
  const c1 = first.find((r) => t(r.C1_NM).startsWith("중위")).C1;
  const c2 = first.find((r) => t(r.C2_NM) === "전국").C2;
  const rows = await fetchRows(...T, { n: 28, objL: [c1, c2, "ALL"] });
  const years = [...new Set(rows.map((r) => Number(r.PRD_DE)))].sort((a, b) => a - b);
  const first26 = years.indexOf(2026);
  if (first26 < 0) throw new Error("2026년 추계 없음");
  const yrs = years.filter((v) => v >= 2026);
  const g = (yr, k) => num(rows.find((r) => Number(r.PRD_DE) === yr && nows(r.C3_NM) === nows(k)).DT);
  const base = { source: "국가데이터처 장래인구추계 · 주요 연령계층별 추계인구 (중위 추계, 전국)", url: kosisUrl(...T), grade: "A" };
  const last = years[years.length - 1];

  future.push({ id: "future.elderly_share.path", values: yrs.map((yr) => ({ label: `${yr}년`, value: g(yr, "-구성비(%):65세+") })), unit: "%(비중)", ...base, year: 2026, note: "기준 연도 불명(조회한 해 2026을 적음, 추계 기간 2026~"+last+"). 전체 인구 중 65세 이상 비중의 추계(2026~추계 마지막 해). 오늘 태어난 아이가 일하고 늙는 동안의 인구 구조." });
  future.push({ id: "future.working_age.path", values: yrs.map((yr) => ({ label: `${yr}년`, value: g(yr, "생산연령인구(천명):계(15~64세)") })), unit: "천명", ...base, year: 2026, note: "기준 연도 불명(조회한 해 2026을 적음, 추계 기간 2026~"+last+"). 생산연령인구(15~64세)의 추계." });
  future.push({ id: "future.school_age.path", values: yrs.map((yr) => ({ label: `${yr}년`, value: g(yr, "학령인구(천명):계(6~21세)") })), unit: "천명", ...base, year: 2026, note: "기준 연도 불명(조회한 해 2026을 적음, 추계 기간 2026~"+last+"). 학령인구(6~21세)의 추계. 학교 장면의 또래 규모와 학급 수에 쓴다." });
  future.push({ id: "future.young_child_share.path", values: yrs.map((yr) => ({ label: `${yr}년`, value: g(yr, "-구성비(%):0~14세") })), unit: "%(비중)", ...base, year: 2026, note: "기준 연도 불명(조회한 해 2026을 적음, 추계 기간 2026~"+last+"). 0~14세 인구 비중의 추계." });

  // 연령 구조 분포(0~14 / 15~64 / 65+) — 4개 시점
  for (const yr of [2026, 2030, 2040, 2050]) {
    if (!years.includes(yr)) continue;
    const child = g(yr, "-구성비(%):0~14세");
    const old = g(yr, "-구성비(%):65세+");
    future.push({ id: `future.age_structure.${yr}`, values: [{ label: "0~14세", value: child }, { label: "15~64세", value: round(100 - child - old, 1) }, { label: "65세 이상", value: old }], unit: "%", ...base, year: 2026, note: `기준 연도 불명(조회한 해 2026을 적음). ${yr}년 인구의 연령 구조 추계(중위): 15~64세는 100에서 나머지를 뺀 값.` });
  }
}

// ───────── 6. 장래 합계출산율 가정(중위, 전국) ─────────
{
  const T = ["101", "DT_1BPB101"];
  const first = await fetchRows(...T, { n: 1 });
  const c1 = first.find((r) => t(r.C1_NM) === "중위").C1;
  const c2 = first.find((r) => t(r.C2_NM) === "전국").C2;
  const c3 = first.find((r) => t(r.C3_NM) === "TFR").C3;
  const rows = await fetchRows(...T, { n: 28, objL: [c1, c2, c3] });
  const pts = rows.map((r) => ({ y: Number(r.PRD_DE), v: round(num(r.DT), 2) })).sort((a, b) => a.y - b.y).filter((p) => p.y >= 2025);
  if (pts.length < 6) throw new Error("TFR 추계 연수 " + pts.length);
  future.push({ id: "future.tfr.path", values: pts.map((p) => ({ label: `${p.y}년`, value: p.v })), unit: "명(합계출산율)", source: "국가데이터처 장래인구추계 · 장래 연령별 출산율 (중위 추계, 전국, TFR)", year: 2026, url: kosisUrl(...T), grade: "A", note: "기준 연도 불명(조회한 해 2026을 적음). 장래인구추계가 가정한 합계출산율 경로(5년 간격). 2025년 가정값은 실제 2025년 합계출산율(0.80)보다 낮다 — 추계 작성 시점의 가정이라 실적과 다를 수 있다." });
}

for (const d of [...health, ...future]) if (!/^[0-9]{4}$/.test(String(d.year))) throw new Error("연도 이상: " + d.id);
fs.writeFileSync(healthFile, JSON.stringify(health, null, 2) + "\n");
fs.writeFileSync(futureFile, JSON.stringify(future, null, 2) + "\n");
console.log("건강·마음", health.length, "개 →", healthFile, "| 미래", future.length, "개 →", futureFile);
for (const d of [...health, ...future]) console.log(d.id, d.year, d.values ? d.values.map((v) => `${v.label} ${v.value}`).join(", ").slice(0, 140) : d.value);
