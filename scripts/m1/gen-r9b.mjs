// G1 R9 지역(2): 시·도별 기대수명·가구소득·아파트 가격·출생성비. 실행: node --env-file=.env.local scripts/m1/gen-r9b.mjs data/region2.json
import fs from "node:fs";
import { fetchRows, num, kosisUrl, round } from "./lib.mjs";

const file = process.argv[2];
const SIDO = { 서울특별시: "서울", 부산광역시: "부산", 대구광역시: "대구", 인천광역시: "인천", 광주광역시: "광주", 대전광역시: "대전", 울산광역시: "울산", 세종특별자치시: "세종", 경기도: "경기", 강원특별자치도: "강원", 충청북도: "충북", 충청남도: "충남", 전북특별자치도: "전북", 전라북도: "전북", 전라남도: "전남", 경상북도: "경북", 경상남도: "경남", 제주특별자치도: "제주" };
const ORDER = ["서울", "부산", "대구", "인천", "광주", "대전", "울산", "세종", "경기", "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주"];
const short = (n) => SIDO[n.trim()] ?? n.trim();
const sorted = (m) => ORDER.map((k) => {
  if (!m.has(k)) throw new Error("시도 빠짐: " + k);
  return { label: k, value: m.get(k) };
});
const out = [];

// 1. 시·도별 기대수명(출생 시 기대여명) — 기대여명(시도), 조회 주기는 "부정기(IR)"
{
  const T = ["101", "DT_1YL0301E"];
  const rows = await fetchRows(...T, { prdSe: "IR", n: 1 });
  const y = Number(rows[0].PRD_DE);
  const pick = (item) => {
    const m = new Map();
    let nat = null;
    for (const r of rows) {
      if (String(r.ITM_NM).trim() !== item) continue;
      const nm = String(r.C1_NM).trim();
      if (nm === "전국") nat = round(num(r.DT), 1);
      else if (SIDO[nm]) m.set(short(nm), round(num(r.DT), 1));
    }
    return { m, nat };
  };
  for (const [id, item, nm] of [["male", "남", "남자"], ["female", "여", "여자"]]) {
    const { m, nat } = pick(item);
    const base = { unit: "세", source: "국가데이터처 기대여명(시도) · 출생 시 기대수명(" + nm + ")", year: y, url: kosisUrl(...T), grade: "A" };
    out.push({ id: `region.life_expectancy.${id}.sido`, values: sorted(m), ...base, note: `시·도별 ${nm} 출생 시 기대수명. 시·군·구 단위는 이 표에 없어 시·도 값을 쓴다. 출생 신고서와 인생 지도의 기대수명 테두리에 쓴다.` });
    if (nat !== null) out.push({ id: `region.life_expectancy.${id}.national`, value: nat, ...base, note: `전국 ${nm} 출생 시 기대수명.` });
  }
}

// 2. 시·도별 가구소득(가계금융복지조사, 전가구 평균 경상소득, 전년도 기준)
{
  const T = ["101", "INH_1HD_AAA01_01"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = Number(rows[0].PRD_DE);
  const m = new Map();
  let nat = null;
  for (const r of rows) {
    if (!String(r.C2_NM).includes("경상소득")) continue;
    const nm = String(r.C1_NM).trim();
    if (nm === "전국") nat = round(num(r.DT), 0);
    else if (SIDO[nm]) m.set(short(nm), round(num(r.DT), 0));
  }
  const base = { unit: "만원", source: "국가데이터처 가계금융복지조사 · 가구소득(지역별) 전가구 평균 경상소득(시도)", year: y, url: kosisUrl(...T), grade: "A" };
  out.push({ id: "region.household_income.sido", values: sorted(m), ...base, note: `시·도별 가구 평균 경상소득(조사 해 ${y}, 소득은 전년도 기준). 가정 형편 5분위를 지역에 맞게 보정하는 데 쓴다.` });
  out.push({ id: "region.household_income.national", value: nat, ...base, note: "전국 가구 평균 경상소득(전가구 평균)." });
}

// 3. 시·도별 아파트 매매 실거래 평균 가격(㎡당)
{
  const T = ["408", "DT_KAB_11672_S15"];
  const rows = await fetchRows(...T, { prdSe: "M", n: 1 });
  const ym = String(rows[0].PRD_DE);
  const y = Number(ym.slice(0, 4));
  const m = new Map();
  let nat = null;
  for (const r of rows) {
    const nm = String(r.C1_NM).trim();
    if (nm === "전국") nat = round(num(r.DT), 0);
    else if (ORDER.includes(nm) && !m.has(nm)) m.set(nm, round(num(r.DT), 0));
  }
  const base = { unit: "만원/㎡", source: "한국부동산원 아파트 매매 실거래 평균가격(시도)", year: y, url: kosisUrl(...T), grade: "A" };
  out.push({ id: "region.apt_price.sido", values: sorted(m), ...base, note: `시·도별 아파트 매매 실거래 평균가격(㎡당, ${ym.slice(0, 4)}년 ${ym.slice(4)}월). 3.3㎡(평)당은 약 3.3배. 집 사기 결정에서 지역 집값 차이를 보여 줄 때 쓴다. 시·군·구 단위는 다른 표(아파트 매매가격지수)에서 다음 라운드에 확인.` });
  out.push({ id: "region.apt_price.national", value: nat, ...base, note: "전국 평균(㎡당)." });
}

// 4. 시·도별 출생성비(여아 100명당 남아 수)
{
  const T = ["101", "DT_1B81A19"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = Number(rows[0].PRD_DE);
  const m = new Map();
  let nat = null;
  for (const r of rows) {
    if (r.ITM_NM !== "총출생성비") continue;
    const nm = String(r.C1_NM).trim();
    if (nm === "전국") nat = round(num(r.DT), 1);
    else if (SIDO[nm]) m.set(short(nm), round(num(r.DT), 1));
  }
  const base = { unit: "남아/여아 100명", source: "국가데이터처 인구동향조사 · 시도/출산순위별 출생성비(총출생성비)", year: y, url: kosisUrl(...T), grade: "A" };
  out.push({ id: "region.sex_ratio.sido", values: sorted(m), ...base, note: "시·도별 총 출생성비(여아 100명당 남아 수). 출생 성별을 뽑을 때 쓴다(남아 비율 = 비 ÷ (비 + 100))." });
  out.push({ id: "region.sex_ratio.national", value: nat, ...base, note: "전국 총 출생성비." });
}

for (const d of out) if (!/^[0-9]{4}$/.test(String(d.year))) throw new Error("연도 이상: " + d.id);
fs.writeFileSync(file, JSON.stringify(out, null, 2) + "\n");
for (const d of out) console.log(d.id, d.year, d.values ? d.values.slice(0, 3).map((v) => `${v.label} ${v.value}`).join(", ") + " …" : d.value);
