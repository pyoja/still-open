// R3 시작 조건 데이터. 실행: node --env-file=.env.local scripts/m1/gen-r3.mjs data/start.json
import fs from "node:fs";
import { fetchRows, num, one, kosisUrl, round } from "./lib.mjs";

const file = process.argv[2];
const out = [];
const add = (d) => out.push(d);
const t = (s) => String(s).trim();
const pct = (vals) => {
  const sum = vals.reduce((s, v) => s + v.n, 0);
  return vals.map((v) => ({ label: v.label, value: round((v.n / sum) * 100, 1) }));
};

// ───────── 1. 창업기업 대표자 연령 (중소벤처기업부 창업기업동향) ─────────
{
  const T = ["142", "DT_142N_F202A"];
  const r = await fetchRows(...T, { n: 1 });
  const y = Number(r[0].PRD_DE);
  const ages = ["30세미만", "30세~39세", "40세~49세", "50세~59세", "60세이상", "기타"];
  for (const [suffix, nm, label] of [["", "합계", "전체 업종"], [".food", "숙박 및 음식점업", "숙박 및 음식점업"], [".retail", "도매 및 소매업", "도매 및 소매업"], [".ict", "정보통신업", "정보통신업"]]) {
    const ageLabel = { "30세미만": "30세 미만", "30세~39세": "30~39세", "40세~49세": "40~49세", "50세~59세": "50~59세", "60세이상": "60세 이상", 기타: "기타(연령 미상)" };
    const n = ages.map((a) => ({ label: ageLabel[a], n: num(one(r, (x) => t(x.C1_NM) === nm && t(x.C2_NM) === a && x.ITM_NM === "전체", nm + a).DT) }));
    const total = num(one(r, (x) => t(x.C1_NM) === nm && t(x.C2_NM) === "소계" && x.ITM_NM === "전체", nm + "소계").DT);
    if (n.reduce((s, v) => s + v.n, 0) !== total) throw new Error("연령 합계 불일치 " + nm);
    add({ id: `start.founder.age_dist${suffix}`, values: pct(n), unit: "%", source: `중소벤처기업부 창업기업동향 · 업종별·연령별 창업기업수 (${label})`, year: y, url: kosisUrl(...T), grade: "A", note: `${y}년 새로 생긴 창업기업(${total.toLocaleString()}개) 대표자 연령별 비중. '기타'는 연령 미상. 법인·개인 모두 포함. 내가 몇 살에 열었는지와 비교하는 값.` });
  }
  // 전국 총수 (기사 숫자의 원표 확인)
  const tot = num(one(r, (x) => t(x.C1_NM) === "합계" && t(x.C2_NM) === "소계" && x.ITM_NM === "전체", "총창업").DT);
  add({ id: "market.startups.count", value: tot, unit: "개", source: "중소벤처기업부 창업기업동향 · 업종별·연령별 창업기업수 (합계)", year: y, url: kosisUrl(...T), grade: "A", note: `${y}년 창업기업 수. 가게만이 아닌 전체 업종(부동산·기술창업 포함). 기사에서 옮겼던 1,135,561개와 같다.` });
}

// ───────── 2. 소상공인 대표자 최초 창업 연령 ─────────
{
  const T = ["142", "DT_D24018"];
  const r = await fetchRows(...T, { n: 1 });
  const g = (lbl) => num(one(r, (x) => t(x.C1_NM) === "소상공인" && x.C2_NM === lbl, lbl).DT);
  const vals = ["20대 이하", "30대", "40대", "50대 이상"].map((l) => ({ label: l, value: g(l) }));
  add({ id: "start.founder.first_age_dist", values: vals, unit: "%", source: "중소벤처기업부 소상공인실태조사 · 대표자 최초 창업 연령 (소상공인)", year: 2024, url: kosisUrl(...T), grade: "A", note: `현재 소상공인 대표자가 처음 창업한 나이의 분포. 반올림 때문에 합이 100에서 ±0.1 어긋날 수 있다.` });
  add({ id: "start.founder.first_age_avg", value: g("평균"), unit: "세", source: "중소벤처기업부 소상공인실태조사 · 대표자 최초 창업 연령 (소상공인)", year: 2024, url: kosisUrl(...T), grade: "A", note: "현재 소상공인 대표자의 최초 창업 평균 나이. 최근에 창업한 사람만이 아니라 오래 영업한 사람도 포함돼 새 창업자보다 높게 나올 수 있다." });
}

// ───────── 3. 20대 형편: 가구주 29세 이하 (가계금융복지조사) ─────────
{
  const T = ["101", "DT_1HDAAA06"];
  const r = await fetchRows(...T, { n: 1 });
  const y = Number(r[0].PRD_DE);
  const pick = (item, how) => num(one(r, (x) => x.C1_NM === "전체" && x.C2_NM === "29세 이하" && x.C3_NM === item && x.ITM_NM === how, item + how).DT) * 1e4;
  const src = "국가데이터처 가계금융복지조사 · 가구주연령계층별 자산, 부채, 소득 현황 (가구주 29세 이하)";
  const base = { source: src, year: y, url: kosisUrl(...T), grade: "A" };
  const note = "가구주가 29세 이하인 가구 기준(1인 가구 포함, 20대 후반 전용 값이 아니다). 단위 만원을 원으로 환산.";
  add({ id: "start.youth.assets_20s", value: Math.round(pick("자산", "전가구 평균")), unit: "원", ...base, note: `자산 전가구 평균(부동산·보증금 포함). ${note}` });
  add({ id: "start.youth.assets_20s_median", value: Math.round(pick("자산", "보유가구 중앙값")), unit: "원", ...base, note: `자산 보유 가구의 중앙값. ${note}` });
  add({ id: "start.youth.financial_assets_20s", value: Math.round(pick("금융자산", "전가구 평균")), unit: "원", ...base, note: `금융자산 전가구 평균. ${note}` });
  add({ id: "start.youth.savings_20s_median", value: Math.round(pick("저축액", "보유가구 중앙값")), unit: "원", ...base, note: `저축액 보유 가구의 중앙값. 창업 자금으로 쓸 수 있는 현금에 가까운 값. ${note}` });
  add({ id: "start.youth.debt_20s", value: Math.round(pick("부채", "전가구 평균")), unit: "원", ...base, note: `부채 전가구 평균. ${note}` });
  add({ id: "start.youth.household_income_20s", value: Math.round(pick("경상소득(전년도)", "전가구 평균")), unit: "원", ...base, note: `전년도 경상소득(가구 단위, 연). ${note}` });
}

// ───────── 4. 20대 임금 ─────────
{
  const T = ["118", "DT_118N_PAY0004"];
  const r = await fetchRows(...T, { n: 1 });
  const y = Number(r[0].PRD_DE);
  const w = (size, edu, item) => num(one(r, (x) => x.C1_NM === size && x.C2_NM === edu && x.C3_NM === "전체" && x.C4_NM === "25 ~ 29" && x.ITM_NM === item, `${size}${edu}${item}`).DT);
  const src = "고용노동부 임금 및 근로조건 · 규모,학력,연령계층,성별 (25~29세)";
  const nt = "5인 이상 사업체의 근로자 대상으로 보이며(조사명은 표 설명에서 R8 확인) 5인 미만 영세 사업체는 빠져 있어 실제보다 높을 수 있다. 천원을 원으로 환산.";
  add({ id: "start.youth.income_20s", value: w("전규모(5 인 이상)", "전학력", "월임금총액") * 1000, unit: "원/월", source: src, year: y, url: kosisUrl(...T), grade: "A", note: `25~29세 근로자의 월임금총액(세전, 특별급여 포함 여부는 표 정의 확인 필요). ${nt}` });
  add({ id: "start.youth.income_20s_small_firm", value: w("1 규모(5 ~ 9인)", "전학력", "월임금총액") * 1000, unit: "원/월", source: src, year: y, url: kosisUrl(...T), grade: "A", note: `5~9인 사업체 25~29세 근로자의 월임금총액. ${nt}` });
  add({ id: "start.youth.income_20s_by_edu", values: [["고졸", "고졸"], ["전문대졸", "전문대졸"], ["대졸이상", "대졸이상"]].map(([l, e]) => ({ label: l, value: w("전규모(5 인 이상)", e, "월임금총액") * 1000 })), unit: "원/월", source: src, year: y, url: kosisUrl(...T), grade: "A", note: `학력별 25~29세 월임금총액. ${nt}` });
  add({ id: "start.youth.workers_20s", value: w("전규모(5 인 이상)", "전학력", "근로자수"), unit: "명", source: src, year: y, url: kosisUrl(...T), grade: "A", note: "25~29세 상용근로자 수(해당 조사 범위)." });
}
// 청년층 부가조사: 첫 일자리 월평균임금 구간, 경제활동상태
{
  const T = ["101", "DT_1DE9080S"];
  const r = await fetchRows(...T, { n: 1 });
  const ym = r[0].PRD_DE;
  const tot = num(one(r, (x) => x.C1_NM === "15~29세" && x.C2_NM === "계" && x.C3_NM === "계", "첫일자리계").DT);
  const bands = ["50만원 미만", "50~100만원 미만", "100~150만원 미만", "150~200만원 미만", "200~300만원 미만", "300만원 이상"];
  const vals = [];
  for (const b of bands) {
    const rows = r.filter((x) => x.C1_NM === "15~29세" && x.C2_NM === "계" && x.C3_NM === b);
    if (rows.length === 1) vals.push({ label: b, n: num(rows[0].DT) });
  }
  const sum = vals.reduce((s, v) => s + v.n, 0);
  if (Math.abs(sum - tot) > 1) throw new Error(`첫일자리 구간 합 ${sum} vs ${tot} (구간: ${vals.map((v) => v.label)})`);
  add({ id: "start.youth.first_job_wage_dist", values: pct(vals), unit: "%", source: "국가데이터처 청년층 경제활동인구 부가조사 · 첫 일자리 월평균임금 (15~29세 졸업·중퇴 후 취업 경험자)", year: Number(ym.slice(0, 4)), url: kosisUrl(...T), grade: "A", note: `${ym.slice(0, 4)}년 ${Number(ym.slice(4))}월 조사. 졸업·중퇴 후 취업 경험자 ${tot.toLocaleString()}천명 기준의 첫 일자리 월평균임금 구간 비중(세전 여부는 표 정의 확인 필요).` });
}
{
  const T = ["101", "DT_1DE9046S"];
  const r = await fetchRows(...T, { n: 1 });
  const ym = r[0].PRD_DE;
  const g = (item) => num(one(r, (x) => x.C1_NM === "25~29세" && x.C2_NM === "졸업/중퇴" && x.ITM_NM === item, item).DT);
  const pop = g("청년층인구");
  const vals = [{ label: "취업자", n: g("취업자") }, { label: "실업자", n: g("실업자") }, { label: "비경제활동인구", n: g("비경제활동인구") }];
  add({ id: "start.status.dist", values: pct(vals), unit: "%", source: "국가데이터처 청년층 경제활동인구 부가조사 · 연령별 경제활동상태 (25~29세, 졸업·중퇴)", year: Number(ym.slice(0, 4)), url: kosisUrl(...T), grade: "A", note: `${ym.slice(0, 4)}년 ${Number(ym.slice(4))}월. 졸업·중퇴한 25~29세 ${pop.toLocaleString()}천명의 경제활동상태. 비경제활동에는 취업 준비·쉬었음·육아 등이 포함된다.` });
}

// ───────── 5. 순자산 5분위 (집안 형편) ─────────
{
  const T = ["101", "DT_1HDAAA12"];
  const r = await fetchRows(...T, { n: 1 });
  const y = Number(r[0].PRD_DE);
  const q = (n, item) => num(one(r, (x) => x.C1_NM === "전체" && x.C2_NM === `순자산${n}분위` && x.C3_NM === item && x.ITM_NM === "전가구 평균", `${n}${item}`).DT);
  add({ id: "start.household.networth_dist", values: [1, 2, 3, 4, 5].map((n) => ({ label: `순자산 ${n}분위(${n === 1 ? "하위 20%" : n === 5 ? "상위 20%" : `${(n - 1) * 20}~${n * 20}%`})`, value: Math.round((q(n, "자산") - q(n, "부채")) * 1e4) })), unit: "원", source: "국가데이터처 가계금융복지조사 · 순자산5분위별 자산, 부채, 소득 현황", year: y, url: kosisUrl(...T), grade: "A", note: "분위별 평균 순자산 = 평균 자산 − 평균 부채(표의 전가구 평균, 만원을 원으로). 가구를 순자산 순으로 5등분한 각 구간의 평균이다. 구간 경계값(문턱)은 표에 없다." });
}

// ───────── 6. 창업 동기·직전 처지·준비 기간·자금 (소상공인실태조사) ─────────
const sb = async (tbl) => fetchRows("142", tbl, { n: 1 });
const sbSrc = (s, ind) => `중소벤처기업부 소상공인실태조사 · ${s} (${ind})`;
for (const [ind, suf] of [["음식점 및 주점업", ""], ["소매업; 자동차제외", ".retail"], ["전산업", ".all"]]) {
  const lab = ind === "소매업; 자동차제외" ? "소매업" : ind;
  {
    const T = "DT_3ME0112"; const r = await sb(T);
    const items = ["임금근로자로 취업이 어려워서", "자신만의 사업을 직접 경영하고 싶어서", "수입이 더 많을 것 같아서", "기타"];
    add({ id: `start.motive.dist${suf}`, values: items.map((l) => ({ label: l, value: num(one(r, (x) => x.C1_NM === "전국" && x.C2_NM === ind && x.ITM_NM === l, l + ind).DT) })), unit: "%", source: sbSrc("창업동기별 기업체수", lab), year: 2024, url: kosisUrl("142", T), grade: "A", note: "창업 동기 비중. 반올림으로 합이 100에서 ±0.1 어긋날 수 있다. 사건 카드·창업 계기 뽑기의 확률 근거." });
  }
  {
    const T = "DT_3ME0110"; const r = await sb(T);
    const items = ["임금근로자", "같은 업종 사업자", "다른 업종 사업자", "일을 하지 않았음"];
    add({ id: `start.status.before_founding${suf}`, values: items.map((l) => ({ label: l, value: num(one(r, (x) => x.C1_NM === "전국" && x.C2_NM === ind && x.ITM_NM === l, l + ind).DT) })), unit: "%", source: sbSrc("창업직전 종사상지위별 기업체수", lab), year: 2024, url: kosisUrl("142", T), grade: "A", note: "창업 직전에 무엇을 하고 있었는지 비중. '지금 처지' 뽑기(회사원·사업자·무직)의 근거. '구직 중'·'아르바이트' 같은 세부 구분은 표에 없다(일을 하지 않았음에 합쳐짐)." });
  }
}
{
  const T = "DT_3ME0113"; const r = await sb(T);
  const items = ["3개월 미만", "3~6개월 미만", "6~12개월 미만", "12~24개월 미만", "24개월 이상"];
  add({ id: "start.prep.months_dist", values: items.map((l) => ({ label: l, value: num(one(r, (x) => x.C1_NM === "전국" && x.C2_NM === "음식점 및 주점업" && x.ITM_NM === l, l).DT) })), unit: "%", source: sbSrc("창업준비 기간별 기업체수", "음식점 및 주점업"), year: 2024, url: kosisUrl("142", T), grade: "A", note: "창업 준비 기간 분포. '1년 더 모을까?' 준비 기간 규칙의 근거." });
  add({ id: "start.prep.months_avg", value: num(one(r, (x) => x.C1_NM === "전국" && x.C2_NM === "음식점 및 주점업" && x.ITM_NM === "평균", "평균").DT), unit: "개월", source: sbSrc("창업준비 기간별 기업체수", "음식점 및 주점업"), year: 2024, url: kosisUrl("142", T), grade: "A", note: "창업 준비 기간 평균." });
}
{
  const T = "DT_2024_A035"; const r = await sb(T);
  for (const [ind, suf, lab] of [["전체", "", "전체 업종"], ["전자상거래업", ".online", "전자상거래업"]]) {
    const items = ["자기자본", "친구/친인척", "공동창업자", "민간 금융 융자", "민간 투자 유치", "정책출연 보조금", "정부 융자·보증", "기타"];
    add({ id: `start.funds.dist${suf}`, values: items.map((l) => ({ label: l, value: num(one(r, (x) => x.C1_NM === ind && x.C2_NM === l, l + ind).DT) })), unit: "%", source: sbSrc("창업 당시 자금 조달경로", lab), year: 2024, url: kosisUrl("142", T), grade: "A", note: "창업 당시 자금 조달경로 비중(조사 문항 기준). 반올림으로 합이 100에서 ±0.1 어긋날 수 있다. 소상공인실태조사 외 일반 조사로 보이며 대상 범위는 R8 확인." });
    add({ id: `start.funds.total_avg${suf}`, value: Math.round(num(one(r, (x) => x.C1_NM === ind && x.C2_NM === "총 자금", "총자금" + ind).DT) * 1e4), unit: "원", source: sbSrc("창업 당시 자금 조달경로", lab), year: 2024, url: kosisUrl("142", T), grade: "A", note: "창업 당시 평균 총 자금(만원을 원으로). 음식점업 별도 값은 이 표에 없다(R1의 소상공인 음식점 창업비용 참고)." });
  }
}

// ───────── 7. 시도별 창업기업수 ─────────
{
  const T = ["101", "DT_1YL20551E_1"];
  const r = await fetchRows(...T, { n: 1 });
  const y = Number(r[0].PRD_DE);
  const names = [...new Set(r.map((x) => x.C1_NM))].filter((n) => n !== "전국");
  const vals = names.map((n) => ({ label: n, n: num(one(r, (x) => x.C1_NM === n && x.ITM_NM === "전체", n).DT) }));
  const tot = num(one(r, (x) => x.C1_NM === "전국" && x.ITM_NM === "전체", "전국").DT);
  if (vals.reduce((s, v) => s + v.n, 0) !== tot) throw new Error("시도 합계 불일치");
  add({ id: "start.region.dist", values: pct(vals), unit: "%", source: "중소벤처기업부 창업기업동향 · 창업기업수(시도)", year: y, url: kosisUrl(...T), grade: "A", note: `${y}년 시도별 창업기업(${tot.toLocaleString()}개) 비중. 가게만이 아닌 전체 업종. 합 ±0.1 반올림 오차.` });
}

fs.writeFileSync(file, JSON.stringify(out, null, 2) + "\n", "utf8");
console.log("entries:", out.length);
for (const d of out) console.log(d.id.padEnd(46), d.values ? d.values.map((v) => `${v.label}:${v.value}`).join(" / ").slice(0, 110) : `${d.value} ${d.unit}`, "|", d.year);
