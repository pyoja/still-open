// R6 사건 카드 근거. 실행: node --env-file=.env.local scripts/m1/gen-r6.mjs data/events.json
import fs from "node:fs";
import { fetchRows, num, one, kosisUrl, round } from "./lib.mjs";

const file = process.argv[2];
const existing = JSON.parse(fs.readFileSync(file, "utf8"));
const out = new Map(existing.map((d) => [d.id, d]));
const put = (d) => out.set(d.id, d);
const pct = (vals) => {
  const sum = vals.reduce((s, v) => s + v.n, 0);
  return vals.map((v) => ({ label: v.label, value: round((v.n / sum) * 100, 1) }));
};

// ───────── 1. 임금근로일자리 소득 (국가데이터처) ─────────
{
  const T = ["101", "DT_1EP_2006"];
  const r = await fetchRows(...T, { n: 1 });
  const y = Number(r[0].PRD_DE);
  const w = (kind, age) => num(one(r, (x) => x.C1_NM === kind && x.C2_NM === age, kind + age).DT) * 1e4;
  const src = "국가데이터처 임금근로일자리 소득(보수) 결과 · 연령대별 소득";
  const base = { source: src, year: y, url: kosisUrl(...T), grade: "A" };
  const nt = "임금근로 '일자리' 단위(한 사람이 일자리를 여러 개 가지면 각각 센다) 월 소득. 세전 여부는 표 정의 확인 필요. 만원을 원으로 환산.";
  put({ id: "events.compare.median_wage", value: Math.round(w("중위소득", "총 계")), unit: "원/월", ...base, note: `임금근로자 일자리 중위 월 소득(전체 연령). 기존에 참고 게임 인용으로 옮겼던 288만 원과 일치. ${nt}` });
  put({ id: "events.compare.avg_wage", value: Math.round(w("평균소득", "총 계")), unit: "원/월", ...base, note: `평균 월 소득(전체 연령). ${nt}` });
  put({ id: "events.compare.median_wage_25_29", value: Math.round(w("중위소득", "25~29세")), unit: "원/월", ...base, note: `25~29세 중위 월 소득. ${nt}` });
  put({ id: "events.compare.avg_wage_25_29", value: Math.round(w("평균소득", "25~29세")), unit: "원/월", ...base, note: `25~29세 평균 월 소득. ${nt}` });
  const bands = ["85만원 미만", "85～150만원 미만", "150～250만원 미만", "250～350만원 미만", "350～450만원 미만", "450～550만원 미만", "550～650만원 미만", "650～800만원 미만", "800～1000만원 미만", "1000만원 이상"];
  const vals = bands.map((b) => ({ label: b, value: num(one(r, (x) => x.C1_NM === b && x.C2_NM === "25~29세", b).DT) }));
  const sum = vals.reduce((s, v) => s + v.value, 0);
  if (Math.abs(sum - 100) > 1) throw new Error("소득 분포 합 " + sum);
  put({ id: "events.compare.wage_dist_25_29", values: vals, unit: "%", ...base, note: `25~29세 임금근로 일자리의 월 소득 구간별 비중. ${nt}` });
  for (const id of ["events.compare.wage_over_4m_share", "events.compare.wage_under_2m_share"]) {
    const d = out.get(id);
    if (d && !d.note.includes("구간 경계")) put({ ...d, note: d.note + " 원표(DT_1EP_2006)의 소득 구간 경계(350~450만원 등)와 맞지 않아 같은 값으로 확인하지 못했다. 구간 분포는 events.compare.wage_dist_25_29·start 값을 쓴다." });
  }
}

// ───────── 2. 첫 취업 소요기간 (청년층 부가조사) ─────────
{
  const T = ["101", "DT_1DE9058S"];
  const r = await fetchRows(...T, { n: 1 });
  const ym = r[0].PRD_DE;
  const g = (item) => num(one(r, (x) => x.C1_NM === "15~29세" && x.C2_NM === "전체" && x.ITM_NM === item, item).DT);
  const base = { source: "국가데이터처 청년층 경제활동인구 부가조사 · 첫 취업 소요기간 (15~29세 졸업·중퇴 후 취업 유경험자)", year: Number(ym.slice(0, 4)), url: kosisUrl(...T), grade: "A" };
  put({ id: "events.first_job.months", value: g("첫 취업 평균소요기간"), unit: "개월", ...base, note: `${ym.slice(0, 4)}년 ${Number(ym.slice(4))}월 조사. 졸업·중퇴 후 첫 일자리를 얻기까지 평균 기간. 기존에 참고 게임 인용으로 옮겼던 11.2개월과 일치.` });
  const buckets = ["3개월 미만", "3~6개월 미만", "6개월~1년 미만", "1~2년 미만", "2~3년 미만", "3년 이상"].map((l) => ({ label: l, n: g(l) }));
  put({ id: "events.first_job.duration_dist", values: pct(buckets), unit: "%", ...base, note: `첫 일자리를 얻기까지 걸린 기간 분포(임금근로자 ${g("임금 근로자").toLocaleString()}천명 기준). 반올림으로 합이 100에서 ±0.1 어긋날 수 있다.` });
}

// ───────── 3. 사망원인 (암 비중) ─────────
{
  const T = ["101", "DT_1B34E01"];
  const r = await fetchRows(...T, { n: 1 });
  const y = Number(r[0].PRD_DE);
  const d = (cause) => num(one(r, (x) => x.C1_NM === cause && x.C2_NM === "계" && x.C3_NM === "계" && x.ITM_NM === "사망자수", cause).DT);
  const all = d("계"), ca = d("악성신생물(암) (C00-C97)");
  put({ id: "events.health.cancer_share", value: round((ca / all) * 100, 1), unit: "%", source: "국가데이터처 사망원인통계 · 사망원인/성/연령별 사망자수", year: y, url: kosisUrl(...T), grade: "A", note: `${y}년 전체 사망자 ${all.toLocaleString()}명 중 암(악성신생물) 사망자 ${ca.toLocaleString()}명(계산값). 기존에 옮겼던 2024년 24.8%를 최신 연도 값으로 대체.` });
  put({ id: "events.health.cancer_deaths", value: ca, unit: "명", source: "국가데이터처 사망원인통계 · 사망원인/성/연령별 사망자수", year: y, url: kosisUrl(...T), grade: "A", note: `${y}년 암 사망자 수.` });
}

// ───────── 4. 경제성장률 (한국은행) ─────────
{
  const T = ["301", "DT_200Y101"];
  const r = await fetchRows(...T, { n: 46, objL: ["13102136288ACC_ITEM.20101"] });
  const ser = r.map((x) => ({ y: Number(x.PRD_DE), g: num(x.DT) })).sort((a, b) => a.y - b.y);
  const last = ser.filter((s) => s.y >= 2006 && s.y <= 2025);
  if (last.length !== 20) throw new Error("성장률 20년 아님: " + last.length);
  const mean = last.reduce((s, v) => s + v.g, 0) / last.length;
  const sd = Math.sqrt(last.reduce((s, v) => s + (v.g - mean) ** 2, 0) / (last.length - 1));
  const base = { source: "한국은행 경제통계 · 주요지표(연간지표) 국내총생산(실질성장률)", url: kosisUrl(...T), grade: "A" };
  put({ id: "events.economy.growth_volatility", value: round(sd, 2), unit: "%p", ...base, year: 2025, note: `2006~2025년 20년 실질 GDP 성장률의 표본 표준편차(계산값). 경기 변동 폭의 대표값. 최신 값은 ${ser[ser.length - 1].y}년 ${ser[ser.length - 1].g}%.` });
  put({ id: "events.economy.growth_avg_20y", value: round(mean, 2), unit: "%", ...base, year: 2025, note: "2006~2025년 20년 평균 실질 GDP 성장률(계산값)." });
  put({ id: "events.economy.growth_series_20y", values: last.map((s) => ({ label: String(s.y), value: s.g })), unit: "%(연도별)", ...base, year: 2025, note: "2006~2025년 연도별 실질 GDP 성장률. 합이 100인 분포가 아니다." });
  const neg = ser.filter((s) => s.g < 0);
  put({ id: "events.economy.negative_growth_years", values: neg.map((s) => ({ label: String(s.y), value: s.g })), unit: "%(연도별)", ...base, year: 2025, note: `${ser[0].y}~${ser[ser.length - 1].y}년 중 실질 GDP가 줄어든 해(경기 침체 사건 카드의 빈도 근거). 총 ${ser.length}년 중 ${neg.length}년.` });
}

// ───────── 5. 노인장기요양 인정 (국민건강보험공단) ─────────
{
  const T = ["350", "DT_35006_N010"];
  const r = await fetchRows(...T, { n: 1 });
  const y = Number(r[0].PRD_DE);
  const g = (grade) => num(one(r, (x) => x.C1_NM === "합계" && x.C2_NM === grade && x.C3_NM === "합계" && x.C4_NM === "계", grade).DT);
  const total = g("계");
  const grades = ["1등급", "2등급", "3등급", "4등급", "5등급", "인지지원등급"].map((l) => ({ label: l, n: g(l) }));
  if (grades.reduce((s, v) => s + v.n, 0) !== total) throw new Error("등급 합계 불일치");
  const base = { source: "국민건강보험공단 노인장기요양보험 통계 · 시·도별 등급별 인정신청 구분별 인정 현황 (합계)", year: y, url: kosisUrl(...T), grade: "A" };
  put({ id: "events.care.longterm", value: total, unit: "명", ...base, note: `${y}년 장기요양 인정을 받은 사람 수(신청 구분 합계, 해당 연도 인정 처리 건수 기준으로 보임·정의 R8 확인). 부모님 간병·요양 사건 카드의 규모 근거. 2023년 1,097,913명 → 2024년 1,165,030명 → ${y}년 ${total.toLocaleString()}명으로 늘고 있다.` });
  put({ id: "events.care.longterm_grade_dist", values: pct(grades), unit: "%", ...base, note: `${y}년 인정자의 등급 분포(1등급이 가장 중증). 반올림으로 합이 100에서 ±0.1 어긋날 수 있다.` });
}

// ───────── 6. 최저임금 (언론 보도, C) ─────────
const mw = (id, value, year, url, note) => put({ id, value, unit: "원/시간", source: "최저임금위원회·고용노동부 결정 (언론 보도 인용)", year, url, grade: "C", note });
mw("events.wage.minimum", 10320, 2026, "https://newsseoul.co.kr/news/view/1065568218616323", "2026년 적용 최저임금 시간급(2025년 10,030원에서 290원, 2.9% 인상). 월 환산 2,156,880원(209시간 기준)은 정리 글 값. 고용노동부 고시 원문은 확인하지 못했다.");
mw("events.wage.minimum_2025", 10030, 2025, "https://newsseoul.co.kr/news/view/1065568218616323", "2025년 적용 최저임금 시간급. 2026년 보도에서 전년 값으로 확인.");
mw("events.wage.minimum_2027", 10700, 2026, "https://www.taxnet.co.kr/contents/taxnetpost/post-detail?id=4905", "2027년 적용 최저임금 시간급(2026년에 결정·고시됐다는 보도라 기준 연도는 결정 연도 2026으로 적음. 월 환산 2,236,300원은 정리 글 값). 한 곳에서만 확인된 값이라 고시 원문 확인이 필요하다.");

// ───────── 7. 상가임대차보호법 ─────────
put({ id: "events.rent.increase_cap", value: 5, unit: "%", source: "상가건물 임대차보호법 시행령 제4조(차임 등 증액청구의 기준) — 한국법제연구원 법령 국·영문 서비스", year: 2018, url: "https://elaw.klri.re.kr/kor_service/lawViewMultiContent.do?hseq=69179", grade: "A", note: "법 제11조제1항에 따른 증액 청구는 '청구당시의 차임 또는 보증금의 100분의 5'를 초과하지 못한다(조문 원문 확인). 연도는 해당 페이지가 밝힌 최근 개정(2018)이고, 현행 조문과 이후 개정 여부는 국가법령정보센터에서 R8 확인. 환산보증금이 일정 금액(서울 9억 원 등)을 넘으면 이 상한이 적용되지 않는다는 설명이 있으나 2차 자료다." });
put({ id: "events.rent.renewal_years", value: 10, unit: "년", source: "상가건물 임대차보호법 제10조 (계약갱신요구권, 여러 법률 해설 인용)", year: 2018, url: "https://elaw.klri.re.kr/kor_service/lawViewMultiContent.do?hseq=69179", grade: "C", note: "임차인은 최초 임대차 기간을 포함해 전체 10년 범위에서 갱신을 요구할 수 있다(2018년 개정으로 5년→10년). 이 세션에서는 법 본문을 직접 읽지 못해 2차 자료로만 확인했다. 국가법령정보센터 원문 확인 필요." });

fs.writeFileSync(file, JSON.stringify([...out.values()], null, 2) + "\n", "utf8");
console.log("entries:", out.size);
for (const d of out.values()) console.log(d.id.padEnd(44), d.values ? d.values.map((v) => `${v.label}:${v.value}`).join("/").slice(0, 80) : `${d.value} ${d.unit}`, "|", d.year, d.grade);
