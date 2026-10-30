// R18: 출생 신고서 v2용 어린 시절·출생 통계. 실행: node --env-file=.env.local scripts/m1/gen-r18.mjs data/early.json
import fs from "node:fs";
import { fetchRows, num, kosisUrl, round } from "./lib.mjs";

const file = process.argv[2];
const out = [];
const t = (s) => String(s).replace(/\s+/g, " ").trim();
const yearOf = (r) => Number(String(r.PRD_DE).slice(0, 4));
const val = (s) => (String(s).trim() === "-" ? 0 : num(s));

const SIDO = { 서울특별시: "서울", 부산광역시: "부산", 대구광역시: "대구", 인천광역시: "인천", 광주광역시: "광주", 대전광역시: "대전", 울산광역시: "울산", 세종특별자치시: "세종", 경기도: "경기", 강원특별자치도: "강원", 충청북도: "충북", 충청남도: "충남", 전북특별자치도: "전북", 전라남도: "전남", 경상북도: "경북", 경상남도: "경남", 제주특별자치도: "제주" };

// ───────── 1. 어린이집 보육아동(만 나이별)과 이용률 ─────────
const pop = {}; // 만 나이 → 2025 주민등록연앙인구
{
  const T = ["101", "DT_1B040M1_1"];
  const rows = await fetchRows(...T, { n: 1, objL: ["00", "0", "ALL"] });
  for (const r of rows) {
    const m = /^(\d+)세$/.exec(t(r.C3_NM));
    if (m && yearOf(r) === 2025) pop[+m[1]] = num(r.DT);
  }
  if (pop[0] === undefined || pop[5] === undefined) throw new Error("연앙인구 0~5세 없음");
}
{
  const T = ["112", "DT_15407_NN005"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows[0]);
  if (y !== 2025) throw new Error("보육아동 연도 " + y);
  const kids = [0, 1, 2, 3, 4, 5].map((a) => ({ a, n: num(rows.find((r) => t(r.C1_NM) === `만 ${a}세`).DT) }));
  out.push({ id: "early.daycare.children.by_age", values: kids.map((k) => ({ label: `만 ${k.a}세`, value: k.n })), unit: "명", source: "교육부 어린이집 현황 · 연령별 보육아동 현황 (매년 12월 말 기준)", year: y, url: kosisUrl(...T), grade: "A", note: "어린이집에 다니는 아이 수. 유치원은 포함하지 않는다." });
  const grp = (lo, hi) => round((100 * kids.filter((k) => k.a >= lo && k.a <= hi).reduce((s, k) => s + k.n, 0)) / [0, 1, 2, 3, 4, 5].filter((a) => a >= lo && a <= hi).reduce((s, a) => s + pop[a], 0), 1);
  out.push({ id: "early.daycare.rate.by_group", values: [{ label: "만 0~2세(영아)", value: grp(0, 2) }, { label: "만 3~5세", value: grp(3, 5) }], unit: "%(같은 나이 인구 대비)", source: "교육부 어린이집 현황 · 연령별 보육아동 현황 ÷ 국가데이터처 시군구/성/연령(1세)별 주민등록연앙인구 (2025)", year: y, url: kosisUrl(...T), grade: "A", note: "계산식: 만 0~2세(3~5세) 보육아동 합 ÷ 같은 나이 연앙인구 합. 보육 연령(해당 연도 기준)과 인구의 만 나이가 한 살 가까이 어긋날 수 있어 한 살씩이 아니라 묶음으로만 계산했다. 분자는 12월 말, 분모는 연앙 인구. 만 3~5세는 유치원에 다니는 아이가 따로 있어 100%가 아니다(early.preschool.share.age3_5 참고). 인구 표: " + kosisUrl("101", "DT_1B040M1_1") });

  const K = ["101", "DT_1YL21211"];
  const kr = await fetchRows(...K, { n: 2, objL: ["00"] });
  const kk = kr.find((r) => yearOf(r) === 2025);
  if (!kk) throw new Error("유치원 원아수 2025 없음");
  const pop35 = pop[3] + pop[4] + pop[5];
  const dc35 = kids.filter((k) => k.a >= 3).reduce((s, k) => s + k.n, 0);
  out.push({ id: "early.preschool.share.age3_5", values: [{ label: "어린이집", value: round((100 * dc35) / pop35, 1) }, { label: "유치원", value: round((100 * num(kk.DT)) / pop35, 1) }], unit: "%(만 3~5세 인구 대비)", source: "교육부 어린이집 현황(만 3~5세 보육아동) · 유치원 원아수(전국, 국가데이터처 KOSIS) ÷ 주민등록연앙인구 만 3~5세 합 (2025)", year: 2025, url: kosisUrl(...K), grade: "A", note: "계산식: (만 3~5세 어린이집 아동 ÷ 같은 나이 인구), (유치원 원아 전체 ÷ 만 3~5세 인구). 유치원 원아수는 나이별이 아니라 전체라 만 3~5세 밖의 아이가 조금 섞일 수 있고, 두 값의 합이 100%에 가까운 것은 대부분이 둘 중 한 곳에 다닌다는 뜻이다." });
}

// ───────── 2. 영유아 주 돌봄자(기관 이용 외 시간), 2023 ─────────
{
  const T = ["154", "DT_154001_24AA008000"];
  const rows = await fetchRows(...T, { prdSe: "F", n: 1 });
  const y = yearOf(rows[0]);
  const pick = (code) => rows.filter((r) => r.C1 === code).map((r) => ({ label: t(r.C2_NM).replace(/^아이의 /, ""), value: val(r.DT) }));
  const all = pick("1");
  const work = pick("27");
  if (all.length !== 9 || work.length !== 9) throw new Error("돌봄자 칸 수");
  const src = "성평등가족부(KOSIS 통계표 '기관이용 외 시간 영유아 주 돌봄자')";
  out.push({ id: "early.care.main_caregiver.dist", values: all, unit: "%", source: src, year: y, url: kosisUrl(...T), grade: "A", note: "어린이집·유치원 등 기관에 가 있는 시간 말고, 영유아를 주로 돌보는 사람. 전체 응답자 기준. 조사 연도는 표에 적힌 2023." });
  out.push({ id: "early.care.main_caregiver.dist.employed", values: work, unit: "%", source: src, year: y, url: kosisUrl(...T), grade: "A", note: "같은 질문에서 응답자(보호자)가 취업 중인 경우만. 맞벌이 가정은 조부모 비중이 두 배쯤 높다." });
}

// ───────── 3. 영유아 건강검진 수검률(월령별) ─────────
{
  const T = ["350", "DT_35007_N147"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows[0]);
  const groups = rows.filter((r) => r.C2 === "0" && /^00[2-9]$|^001$/.test(String(r.C3)) && /^0[0-8]$/.test(String(r.C1)));
  const agg = {};
  for (const r of groups) {
    const k = t(r.C3_NM);
    (agg[k] ??= { target: 0, done: 0 });
    if (r.ITM_NM.includes("대상")) agg[k].target += num(r.DT);
    else agg[k].done += num(r.DT);
  }
  const order = ["14~35일", "4~6개월", "9~12개월", "18~24개월", "30~36개월", "42~48개월", "54~60개월", "66~71개월"];
  const rate = order.map((k) => ({ label: k, value: round((100 * agg[k].done) / agg[k].target, 1) }));
  const tot = agg["계"];
  out.push({ id: "early.health_check.rate.by_age", values: rate, unit: "%(검진 대상 대비 수검)", source: "국민건강보험공단 영유아건강검진 대상 및 수검인원 현황 (직역·성별 합계)", year: y, url: kosisUrl(...T), grade: "A", note: `계산식: 지역·세대주·세대원·직장·가입자·피부양자·공교 등 직역별 수검인원 합 ÷ 대상인원 합. 전체 ${round((100 * tot.done) / tot.target, 1)}%. 월령이 클수록(검진 시기마다) 수검률이 낮아진다.` });
}

// ───────── 4. 산후조리(2023 출산력 및 가족보건·복지 실태조사) ─────────
{
  const T = ["117", "DT_117101_2023A003"];
  const rows = await fetchRows(...T, { prdSe: "F", n: 1 });
  const y = yearOf(rows[0]);
  const g = (area, code) => num(rows.find((r) => r.C1 === area && r.C2 === code).DT);
  const places = [["분만 병원", "B0201"], ["산후조리원", "B0301"], ["본인 집", "B0401"], ["친정", "B0501"], ["시가", "B0601"]];
  out.push({ id: "early.postpartum.place.rate", values: places.map(([label, c]) => ({ label, value: round(g("A0101", c), 1) })), unit: "%(복수 응답)", source: "보건복지부 출산력 및 가족보건·복지 실태조사 · 산후 6주간 산후조리 장소별 이용률 (전체)", year: y, url: kosisUrl(...T), grade: "A", note: "산후 6주 동안 머문 곳(중복 응답이라 합이 100%를 넘는다). 조사 대상은 최근 출산한 여성 3221명. 조사 연도는 표에 적힌 2023." });
  out.push({ id: "early.postpartum_center.rate.by_area", values: [{ label: "동 지역", value: round(g("A0201", "B0301"), 1) }, { label: "읍·면 지역", value: round(g("A0202", "B0301"), 1) }], unit: "%(산후조리원 이용률)", source: "보건복지부 출산력 및 가족보건·복지 실태조사 · 거주지(동부·읍면부)별 산후조리원 이용률", year: y, url: kosisUrl(...T), grade: "A", note: "읍·면 지역은 조리원 이용이 조금 낮다. 표본이 적어(읍면부 461명) 오차가 클 수 있다." });
}

// ───────── 5. 막내 자녀 나이별 맞벌이 가구 비율 ─────────
{
  const T = ["101", "DT_1ES4F14S"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows[0]);
  const rate = (c) => num(rows.find((r) => t(r.C1_NM) === c && t(r.ITM_NM) === "- 맞벌이 가구 비율").DT);
  out.push({ id: "early.parents.dual_income.by_youngest_age", values: [{ label: "막내 6세 이하", value: rate("6세 이하") }, { label: "막내 7~12세", value: rate("7 - 12세") }, { label: "막내 13~17세", value: rate("13 - 17세") }, { label: "전체", value: rate("계") }], unit: "%(맞벌이 비율)", source: "국가데이터처 지역별고용조사 · 막내 자녀 연령별 맞벌이 가구(18세 미만 자녀가 있는 유배우 가구)", year: y, url: kosisUrl(...T), grade: "A", note: "18세 미만 자녀가 있는 부부 가구 중 부부가 모두 일하는 가구의 비율. 아기가 태어난 집에서 부모가 모두 일하는 비중의 대용치(막내 6세 이하)이며, 태어난 해의 부모 직업은 아니다." });
}

// ───────── 6. 미성년 자녀가 있는 가구의 자녀 수 ─────────
{
  const T = ["101", "DT_1BC1601"];
  const rows = await fetchRows(...T, { n: 1, objL: ["00"] });
  const y = yearOf(rows[0]);
  const n = (name) => num(rows.find((r) => t(r.C1_NM) === "전국" && t(r.ITM_NM) === name).DT);
  const tot = n("미성년 자녀가 있는 가구_계");
  const one = n("1자녀"), two = n("2자녀"), three = n("3자녀") + n("4자녀") + n("5자녀 이상");
  out.push({ id: "early.siblings.household.dist", values: [{ label: "1자녀", value: round((100 * one) / tot, 1) }, { label: "2자녀", value: round((100 * two) / tot, 1) }, { label: "3자녀 이상", value: 0 }], unit: "%", source: "국가데이터처 미성년 자녀가 있는 가구의 자녀수별 가구 (전국, 인구주택총조사 등록센서스)", year: y, url: kosisUrl(...T), grade: "A", note: `계산식: 자녀 수별 가구 ÷ 미성년 자녀가 있는 가구 전체(${tot.toLocaleString("en-US")}가구). 3자녀 이상은 3·4·5자녀 이상의 합(${three.toLocaleString("en-US")}가구).` });
  const d = out[out.length - 1].values;
  d[2].value = round(100 - d[0].value - d[1].value, 1);
}

// ───────── 7. 사교육 참여율(초등 학년별) ─────────
{
  const T = ["101", "DT_1PE102_1"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows[0]);
  const labels = ["1학년", "2학년", "3학년", "4학년", "5학년", "6학년"];
  const f = (g) => rows.find((r) => r.C1 === "00" && t(r.ITM_NM) === g);
  if (!labels.every(f)) throw new Error("초등 학년별 사교육 참여율 행 못 찾음");
  out.push({ id: "early.private_edu.rate.elementary_grade", values: labels.map((g) => ({ label: `초등 ${g}`, value: round(num(f(g).DT), 1) })), unit: "%(사교육 참여율)", source: "국가데이터처·교육부 초중등사교육비조사 · 학년 및 특성별 사교육 참여율(초등학교, 전체)", year: y, url: kosisUrl(...T), grade: "A", note: "초등 학생 중 사교육을 받은 학생의 비율. 사교육을 '언제 시작하는가'를 직접 묻는 통계는 KOSIS에서 찾지 못해, 학년별 참여율로 대신한다(유아 사교육 참여율은 조사 대상이 아님)." });
}
{
  const T = ["101", "DT_1PE301"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows[0]);
  const f = (g) => num(rows.find((r) => r.C1 === "10" && t(r.ITM_NM) === g).DT);
  out.push({ id: "early.private_edu.rate.by_level", values: [{ label: "초등학교", value: round(f("초등학교"), 1) }, { label: "중학교", value: round(f("중학교"), 1) }, { label: "고등학교", value: round(f("고등학교"), 1) }, { label: "전체 평균", value: round(f("평 균"), 1) }], unit: "%(사교육 참여율)", source: "국가데이터처·교육부 초중등사교육비조사 · 학교급별 사교육 참여율", year: y, url: kosisUrl(...T), grade: "A", note: "학교급별 사교육을 받은 학생의 비율(전국, 일반교과+예체능 포함 전체 참여)." });
}

// ───────── 8. 시도 간 인구 이동(연령별 순이동) ─────────
{
  const T = ["101", "DT_1B26001_A04"];
  const rows = await fetchRows(...T, { n: 2, objL: ["ALL", "0", "ALL"] });
  const mk = (codes, label) => {
    const v = Object.entries(SIDO).map(([full, short]) => {
      const hit = rows.filter((r) => yearOf(r) === 2025 && t(r.C1_NM) === full && codes.includes(String(r.C3)) && t(r.ITM_NM) === "순이동");
      if (hit.length !== codes.length) throw new Error(`이동 ${full} ${label}: ${hit.length}`);
      return { label: short, value: hit.reduce((s, r) => s + num(r.DT), 0) };
    });
    return v;
  };
  const common = { unit: "명(순이동 = 전입 − 전출)", source: "국가데이터처 국내인구이동통계 · 시도/성/연령(5세)별 이동자수 중 순이동 (성별 계, 시도 간 이동 포함 총전입−총전출)", year: 2025, url: kosisUrl(...T), grade: "A" };
  out.push({ id: "region.migration.net.age20_29.sido", values: mk(["120", "130"], "20대"), ...common, note: "20~29세의 시도별 순이동. 양수면 그 시도로 들어온 청년이 더 많다(상경·일자리 이동). 시도 이동만이 아니라 시도 내 이동은 제외된 '총전입−총전출'. 2025년 연간." });
  out.push({ id: "region.migration.net.age30_39.sido", values: mk(["150", "160"], "30대"), ...common, note: "30~39세의 시도별 순이동. 집 마련·육아로 수도권 안쪽으로 이동하는 흐름을 본다. 2025년 연간." });
  out.push({ id: "region.migration.net.age0_4.sido", values: mk(["020"], "0~4세"), ...common, note: "0~4세 아이의 시도별 순이동(부모를 따라 이사). 2025년 연간." });
}

// ───────── 9. 종교 인구(2015 인구주택총조사, KOSIS API에서 표를 못 찾아 기사로 확인) ─────────
out.push({ id: "birth.religion.dist", values: [{ label: "종교 없음", value: 56.1 }, { label: "개신교", value: 19.7 }, { label: "불교", value: 15.5 }, { label: "천주교", value: 7.9 }, { label: "기타 종교", value: 0.8 }], unit: "%", source: "국가데이터처(구 통계청) 2015 인구주택총조사 종교 조사 — 코리아타임스 2017-01-10 보도(확인일 2026-10-30)", year: 2015, url: "https://www.koreatimes.co.kr/amp/lifestyle/others/20170110/more-koreans-now-non-believers-census-shows", grade: "C", note: "C등급 이유: KOSIS OpenAPI에서 종교 표를 찾지 못해 보도로 확인. 더 최근 값은 확인하지 못했다. 기타 종교 0.8%는 100에서 네 값을 뺀 계산값. 2015년 조사 방식 변화로 개신교·천주교·불교 비율에 대한 논란이 있다." });

for (const d of out) if (!/^[0-9]{4}$/.test(String(d.year))) throw new Error("연도 이상: " + d.id);
fs.writeFileSync(file, JSON.stringify(out, null, 2) + "\n");
console.log("쓴 항목", out.length);
for (const d of out) console.log(d.id, d.year, (d.values ?? [{ label: "", value: d.value }]).map((v) => `${v.label} ${v.value}`).join(", ").slice(0, 260));
