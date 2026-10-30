// G1 R12: 일·임금·이직·실업·퇴직. 실행: node --env-file=.env.local scripts/m1/gen-r12.mjs data/work.json
import fs from "node:fs";
import { fetchRows, num, kosisUrl, round } from "./lib.mjs";

const file = process.argv[2];
const out = [];
const t = (s) => String(s).replace(/\s+/g, " ").trim();
const nows = (s) => String(s).replace(/\s+/g, "");
const yearOf = (rows) => Number(String(rows[0].PRD_DE).slice(0, 4));

/** 개수 칸들을 %로 바꾼다(합이 정확히 100이 되게 마지막 칸이 반올림 오차를 받는다) */
function pct(items) {
  const tot = items.reduce((s, x) => s + x.n, 0);
  const v = items.map((x) => ({ label: x.label, value: round((x.n / tot) * 100, 1) }));
  v[v.length - 1].value = round(v[v.length - 1].value + (100 - v.reduce((s, x) => s + x.value, 0)), 1);
  return v;
}

// ───────── 1. 청년층 부가조사(15~29세): 첫 일자리 ─────────
{
  const asOf = "2026년 5월 조사";
  // 월평균임금
  let T = ["101", "DT_1DE9080S"];
  let rows = await fetchRows(...T, { n: 1 });
  let y = yearOf(rows);
  const wageLabels = ["50만원 미만", "50~100만원 미만", "100~150만원 미만", "150~200만원 미만", "200~300만원 미만", "300만원 이상"];
  const w = wageLabels.map((l) => ({ label: l.replace("만원", "만 원"), n: num(rows.find((r) => t(r.C1_NM) === "15~29세" && t(r.C2_NM) === "계" && t(r.C3_NM) === l).DT) }));
  out.push({ id: "work.first_job.wage.dist", values: pct(w), unit: "%", source: "국가데이터처 청년층 경제활동인구 부가조사 · 성별 첫 일자리 월평균임금 (15~29세, " + asOf + ")", year: y, url: kosisUrl(...T), grade: "A", note: "졸업·중퇴 후 취업 경험이 있는 15~29세가 처음 얻은 일자리의 월평균 임금 구간 비중(세전 여부는 표 정의 확인 필요). 첫 일자리 통지서의 첫 월급 칸에 쓴다." });

  // 첫 취업 소요 기간
  T = ["101", "DT_1DE9058S"];
  rows = await fetchRows(...T, { n: 1 });
  y = yearOf(rows);
  const durLabels = ["3개월 미만", "3~6개월 미만", "6개월~1년 미만", "1~2년 미만", "2~3년 미만", "3년 이상"];
  const d = durLabels.map((l) => ({ label: l, n: num(rows.find((r) => t(r.C1_NM) === "15~29세" && t(r.C2_NM) === "전체" && t(r.ITM_NM) === l).DT) }));
  out.push({ id: "work.first_job.wait.dist", values: pct(d), unit: "%", source: "국가데이터처 청년층 경제활동인구 부가조사 · 성별/첫 취업 소요기간 및 평균소요기간 (15~29세, " + asOf + ")", year: y, url: kosisUrl(...T), grade: "A", note: "졸업·중퇴 후 첫 일자리를 얻기까지 걸린 기간 구간 비중(임금근로자 기준)." });

  // 첫 일자리 그만둔 사유
  T = ["101", "DT_1DE9063S"];
  rows = await fetchRows(...T, { n: 1 });
  y = yearOf(rows);
  const reasons = [["근로여건 불만족(보수 근로시간 등)", "근로 여건이 불만족스러워서(보수·근로시간 등)"], ["임시적 계절적인 일의 완료 계약기간 끝남", "계약 기간이 끝나서(임시·계절 일의 완료)"], ["개인/가족적이유(건강육아결혼등)", "개인·가족 사정(건강·육아·결혼 등)"], ["전공 지식 기술 적성등이 맞지않아서", "전공·적성이 맞지 않아서"], ["전망이 없어서", "전망이 없어서"], ["직장휴업 폐업 파산 등", "직장이 휴업·폐업해서"], ["그 외", "그 밖의 이유"]];
  const rs = reasons.map(([k, l]) => ({ label: l, n: num(rows.find((r) => t(r.C1_NM) === "15~29세" && t(r.C2_NM) === "전체" && nows(r.ITM_NM) === nows(k)).DT) }));
  out.push({ id: "work.first_job.leave_reason.dist", values: pct(rs), unit: "%", source: "국가데이터처 청년층 경제활동인구 부가조사 · 성별 첫일자리를 그만둔 사유 (15~29세, " + asOf + ")", year: y, url: kosisUrl(...T), grade: "A", note: "첫 일자리를 그만둔 15~29세가 든 사유 비중. 첫 이직·퇴사 사건의 이유를 뽑는 데 쓴다." });

  // 첫 직장 평균 근속
  T = ["101", "DT_1DE9059S"];
  rows = await fetchRows(...T, { n: 1 });
  y = yearOf(rows);
  const tenure = (kind) => num(rows.find((r) => t(r.C1_NM) === "15~29세" && t(r.C2_NM) === kind && t(r.ITM_NM) === "평균 근속기간").DT);
  out.push({ id: "work.first_job.tenure_months", value: tenure("전체"), unit: "개월", source: "국가데이터처 청년층 경제활동인구 부가조사 · 첫직장 근속기간 (15~29세, " + asOf + ")", year: y, url: kosisUrl(...T), grade: "A", note: "졸업·중퇴 후 첫 일자리의 평균 근속 기간(현 직장 포함)." });
  out.push({ id: "work.first_job.tenure_months.left", value: tenure("첫 일자리를 그만둔 경우"), unit: "개월", source: "국가데이터처 청년층 경제활동인구 부가조사 · 첫직장 근속기간 (15~29세, 첫 일자리를 그만둔 경우, " + asOf + ")", year: y, url: kosisUrl(...T), grade: "A", note: "첫 일자리를 이미 그만둔 사람의 평균 근속 기간." });
}

// ───────── 2. 고령층 부가조사: 가장 오래 근무한 일자리 퇴직 ─────────
{
  const asOf = "2026년 5월 조사";
  let T = ["101", "DT_1DE8036S"];
  let rows = await fetchRows(...T, { n: 1 });
  let y = yearOf(rows);
  const ages = ["30세미만", "30~39세", "40~49세", "50~59세", "60~64세", "65~69세", "70~79세"];
  const row = (label) => rows.find((r) => t(r.C1_NM) === "계" && t(r.C2_NM) === "* 55~79세" && nows(r.ITM_NM) === nows(label));
  const a = ages.map((l) => ({ label: l.replace("세미만", "세 미만"), n: num(row(l).DT) }));
  out.push({ id: "work.longest_job.leave_age.dist", values: pct(a), unit: "%", source: "국가데이터처 고령층 경제활동인구 부가조사 · 성별 가장 오래 근무한 일자리를 그만둔 연령 (55~79세, " + asOf + ")", year: y, url: kosisUrl(...T), grade: "A", note: "55~79세가 평생 가장 오래 일한 일자리를 그만둔 나이 구간. 50대까지 그만둔 사람이 과반이다. 희망퇴직·정년 시기를 정할 때 쓴다." });
  out.push({ id: "work.longest_job.leave_age.avg", value: num(row("평균이직연령").DT), unit: "세", source: "국가데이터처 고령층 경제활동인구 부가조사 · 가장 오래 근무한 일자리를 그만둔 평균 연령 (55~79세, " + asOf + ")", year: y, url: kosisUrl(...T), grade: "A", note: "55~79세 전체의 평균." });

  T = ["101", "DT_1DE8037S"];
  rows = await fetchRows(...T, { n: 1 });
  y = yearOf(rows);
  const rr = [["정년퇴직", "정년퇴직"], ["권고사직명예퇴직정리해고", "권고사직·명예퇴직·정리해고"], ["사업부진조업중단휴업폐업", "사업 부진·조업 중단·휴업·폐업"], ["가족을돌보기위해", "가족을 돌보기 위해"], ["건강이좋지않아서", "건강이 좋지 않아서"], ["일을그만둘나이가되었다고생각해서", "그만둘 나이가 되었다고 생각해서"], ["기타", "그 밖의 이유"]];
  const rn = rr.map(([k, l]) => ({ label: l, n: num(rows.find((r) => t(r.C1_NM) === "계" && t(r.C2_NM) === "* 55~79세" && nows(r.ITM_NM) === k).DT) }));
  out.push({ id: "work.longest_job.leave_reason.dist", values: pct(rn), unit: "%", source: "국가데이터처 고령층 경제활동인구 부가조사 · 성별 가장 오래 근무한 일자리를 그만둔 이유 (55~79세, " + asOf + ")", year: y, url: kosisUrl(...T), grade: "A", note: "55~79세가 평생 가장 오래 일한 일자리를 그만둔 이유. 정년퇴직은 일부이고 사업 부진·폐업, 건강, 가족 돌봄이 크다." });
}

// ───────── 3. 일자리 이동률(이동자 ÷ 총계) ─────────
{
  const T = ["101", "DT_1JTJ_A011"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const c2 = [...new Set(rows.map((r) => t(r.C2_NM)))];
  const c3 = [...new Set(rows.map((r) => t(r.C3_NM)))];
  console.log("일자리이동 C2:", c2.join("|"), "\n  C3:", c3.join("|"));
  const rate = (age, size) => {
    const get = (st) => num(rows.find((r) => t(r.C1_NM) === "1년내이동" && t(r.C2_NM) === age && t(r.C3_NM) === size && t(r.C4_NM) === st && r.ITM_NM === "근로자수").DT);
    return round((get("이동자") / get("총계")) * 100, 1);
  };
  const ageList = c2.filter((x) => /세/.test(x) && x !== "총계");
  out.push({ id: "work.job_move.rate.by_age", values: ageList.map((a) => ({ label: a, value: rate(a, "총계") })), unit: "%(이동률)", source: "국가데이터처 일자리이동통계 · 연령별·기업규모별 일자리 이동 (1년 내 이동자 ÷ 근로자 총계)", year: y, url: kosisUrl(...T), grade: "A", note: "한 해 동안 일터를 옮긴 사람의 비율. 15~29세가 가장 높다. 이직 확률에 쓴다." });
  const sizeList = ["대기업", "중소기업"].filter((s) => c3.includes(s));
  out.push({ id: "work.job_move.rate.by_size", values: sizeList.map((s) => ({ label: s, value: rate("총계", s) })), unit: "%(이동률)", source: "국가데이터처 일자리이동통계 · 연령별·기업규모별 일자리 이동 (1년 내 이동자 ÷ 근로자 총계)", year: y, url: kosisUrl(...T), grade: "A", note: "대기업과 중소기업 일터의 한 해 이동률. 중소기업이 더 많이 옮긴다." });
}

// ───────── 4. 연령별 실업률 ─────────
{
  const T = ["101", "DT_1DA7102S"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = yearOf(rows);
  const ages = ["15 - 19세", "20 - 24세", "25 - 29세", "30 - 34세", "35 - 39세", "40 - 49세", "50 - 59세", "60세 이상"];
  const g = (a) => {
    const r = rows.find((x) => t(x.C1_NM) === "계" && nows(x.C2_NM) === nows(a) && x.ITM_NM === "실업률");
    if (!r) throw new Error("실업률 없음: " + a);
    return num(r.DT);
  };
  out.push({ id: "work.unemployment.by_age", values: ages.map((a) => ({ label: a.replace(/ - /g, "~"), value: g(a) })), unit: "%(실업률)", source: "국가데이터처 경제활동인구조사 · 성/연령별 실업률", year: y, url: kosisUrl(...T), grade: "A", note: "경제활동인구 가운데 일자리를 찾고 있는데 못 구한 사람의 비율(연 평균). 구직 기간의 어려움을 보여 줄 때 쓴다." });
  out.push({ id: "work.unemployment.all", value: g("계"), unit: "%", source: "국가데이터처 경제활동인구조사 · 성/연령별 실업률", year: y, url: kosisUrl(...T), grade: "A", note: "전체 실업률." });
}

// ───────── 5. 연령대별 임금근로 일자리 월소득 ─────────
{
  const T = ["101", "DT_1EP_2006"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = Number(rows[0].PRD_DE);
  const ages = ["19세 이하", "20~24세", "25~29세", "30~34세", "35~39세", "40~44세", "45~49세", "50~54세", "55~59세", "60~64세", "65~69세", "70세 이상"];
  const val = (kind, a) => {
    const r = rows.find((x) => t(x.C1_NM) === kind && t(x.C2_NM) === a && x.ITM_NM === "소득");
    if (!r) throw new Error(`소득 없음: ${kind}/${a}`);
    return round(num(r.DT), 1);
  };
  const base = { source: "국가데이터처 임금근로일자리 소득(보수) 결과 · 연령대별 소득", year: y, url: kosisUrl(...T), grade: "A" };
  out.push({ id: "work.wage.median.by_age", values: ages.map((a) => ({ label: a, value: val("중위소득", a) })), unit: "만원/월", ...base, note: "임금근로 일자리의 연령대별 중위 월 소득(일자리 단위, 세전 여부는 표 정의 확인 필요)." });
  out.push({ id: "work.wage.avg.by_age", values: ages.map((a) => ({ label: a, value: val("평균소득", a) })), unit: "만원/월", ...base, note: "임금근로 일자리의 연령대별 평균 월 소득. 40~50대에 가장 높다." });
}

for (const d of out) if (!/^[0-9]{4}$/.test(String(d.year))) throw new Error("연도 이상: " + d.id);
fs.writeFileSync(file, JSON.stringify(out, null, 2) + "\n");
console.log("쓴 항목", out.length, "→", file);
for (const d of out) console.log(d.id, d.year, d.values ? d.values.map((v) => `${v.label} ${v.value}`).join(", ").slice(0, 150) : d.value);
