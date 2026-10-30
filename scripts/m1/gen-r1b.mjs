// R1 나머지: 임대료, 금리, 자영업자 가구 부채, 기사 근거(C). 실행: node --env-file=<.env.local> gen-r1b.mjs <r1.json> <out store.json>
import fs from "node:fs";
import { fetchRows, num, one, kosisUrl } from "./lib.mjs";

const out = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const add = (d) => out.push(d);

// 한국부동산원 소규모 상가 임대료(전국, 최신 분기)
{
  const T = ["408", "DT_40801_N4203_06"];
  const r = one(await fetchRows(...T, { prdSe: "Q", n: 1, objL: ["A01"] }), (x) => x.C1_NM === "전국" && x.ITM_NM === "임대료", "상가임대료");
  const yq = r.PRD_DE; // 예: 202602
  add({ id: "store.rent.per_sqm", value: Math.round(num(r.DT) * 1000), unit: "원/㎡", source: "한국부동산원 상업용부동산 임대동향조사 · 상권별 소규모 상가 임대료 (전국)", year: Number(yq.slice(0, 4)), url: kosisUrl(...T), grade: "A", note: `최신 분기 ${yq.slice(0, 4)}년 ${Number(yq.slice(4))}분기. 표 단위는 천원/㎡이고 값 ${num(r.DT).toFixed(3)}. 월 임대료인지, 보증금을 월세로 환산해 포함했는지는 표에 설명이 없어 R8에서 조사 방법서로 확인한다. 소규모 상가는 3층 미만이거나 연면적 330㎡ 이하(기사 설명). 2025년 4분기 전국 ㎡당 2만600원이라는 보도와 일치.` });
}

// 한국은행 예금은행 대출금리(신규취급액, 월)
{
  const T = ["301", "DT_121Y006"];
  const rows = await fetchRows(...T, { prdSe: "M", n: 1 });
  const ym = rows[0].PRD_DE; // 202609
  const y = Number(ym.slice(0, 4)), m = Number(ym.slice(4));
  const f = (nm) => num(one(rows, (x) => x.C1_NM === nm, nm).DT);
  const base = { source: "한국은행 예금은행 대출금리(신규취급액 기준)", year: y, url: kosisUrl(...T), grade: "A" };
  add({ id: "store.loan.interest_rate", value: f("중소기업대출"), unit: "%", ...base, note: `${y}년 ${m}월 신규취급액 기준 중소기업 대출 연 금리(은행). 소상공인·개인사업자만의 금리는 아니다.` });
  add({ id: "store.loan.interest_rate_credit", value: f("일반신용대출 2)"), unit: "%", ...base, note: `${y}년 ${m}월 일반신용대출 연 금리(은행, 가계대출 항목). 담보 없는 개인 대출의 참고값.` });
}
// 중소기업은행 중소기업 금융실태(정책자금·신용대출 평균 금리)
{
  const A = ["303", "DT_303003_722"], B = ["303", "DT_303003_739"];
  const ra = await fetchRows(...A, { n: 1 }), rb = await fetchRows(...B, { n: 1 });
  const avgA = one(ra, (x) => x.C1_NM === "전체" && x.C2_NM.trim() === "평균", "신용금리");
  const avgB = one(rb, (x) => x.C1_NM === "전체" && x.C2_NM.trim() === "평균", "정책자금금리");
  add({ id: "store.loan.interest_rate_bank_credit_sme", value: num(avgA.DT), unit: "%", source: "중소기업은행 중소기업금융실태조사 · 은행 신규대출 평균 금리(신용대출)", year: Number(avgA.PRD_DE), url: kosisUrl(...A), grade: "A", note: "중소기업 전체 평균. 신규 대출을 받지 않은 기업(51%)은 제외한 값으로 보이며 정확한 정의는 R8에서 확인." });
  add({ id: "store.loan.interest_rate_policy_fund", value: num(avgB.DT), unit: "%", source: "중소기업은행 중소기업금융실태조사 · 정책자금 평균 대출금리", year: Number(avgB.PRD_DE), url: kosisUrl(...B), grade: "A", note: "중소기업 전체 평균. 소상공인 정책자금과 같은 종류인지는 확인 필요." });
}
// 자영업자 가구 부채 (가계금융복지조사)
{
  const T = ["101", "DT_1HDAAA09"];
  const rows = await fetchRows(...T, { n: 1 });
  const pick = (itm) => one(rows, (x) => x.C1_NM === "전체" && x.C2_NM === "자영업자" && x.C3_NM === "부채" && x.ITM_NM === itm, "자영업 부채" + itm);
  const avg = pick("전가구 평균"), med = pick("보유가구 중앙값");
  const base = { source: "국가데이터처 가계금융복지조사 · 가구주 종사상지위별 자산, 부채, 소득 현황 (자영업자)", year: Number(avg.PRD_DE), url: kosisUrl(...T), grade: "A" };
  add({ id: "store.loan.avg_balance", value: Math.round(num(avg.DT) * 1e4), unit: "원", ...base, note: `가구주가 자영업자인 가구의 평균 부채 ${num(avg.DT).toFixed(0)}만원(전가구 평균). 사업 대출만이 아니라 주택담보대출 등 가구 전체 부채다. 조사 기준 시점은 보통 3월 말(확인 필요).` });
  add({ id: "store.loan.median_balance", value: Math.round(num(med.DT) * 1e4), unit: "원", ...base, note: "부채가 있는 자영업자 가구의 중앙값." });
}

// ───────── 기사 근거(C) ─────────
add({ id: "store.delivery.fee_rate_before", value: 9.8, unit: "%", source: "배달의민족·쿠팡이츠 중개수수료 (한국경제 기사 인용)", year: 2024, url: "https://www.hankyung.com/article/2025061791837", grade: "C", note: "상생요금제 이전 중개수수료율. 기사에 연도 표기가 없어 도입 이전(2024)으로 적었다. 플랫폼 공지로 확인 필요." });
add({ id: "store.delivery.fee_rate", value: 7.8, unit: "%", source: "배달의민족·쿠팡이츠 상생요금제 중개수수료 (한국경제 기사 인용)", year: 2025, url: "https://www.hankyung.com/article/2025061791837", grade: "C", note: "상생요금제 최고 구간(매출 상위 35% 이내) 7.8%. 구간: 상위 35% 이내 7.8%, 35~80% 6.8%, 80~100% 2.0%. 배민 2월 26일, 쿠팡이츠 4월 1일 시행(2025). 기사마다 구간 기준이 달라 플랫폼 공지로 확인 필요. 배달비는 별도로 최대 500원 더 부담." });
add({ id: "store.delivery.fee_rate_mid", value: 6.8, unit: "%", source: "배달의민족·쿠팡이츠 상생요금제 중개수수료 (한국경제 기사 인용)", year: 2025, url: "https://www.hankyung.com/article/2025061791837", grade: "C", note: "상생요금제 중간 구간(상위 35% 초과~80%)." });
add({ id: "store.delivery.fee_rate_low", value: 2.0, unit: "%", source: "배달의민족·쿠팡이츠 상생요금제 중개수수료 (한국경제 기사 인용)", year: 2025, url: "https://www.hankyung.com/article/2025061791837", grade: "C", note: "상생요금제 하위 구간(매출 80% 초과~100%)." });
add({ id: "store.loan.total_balance", value: 1067.6e12, unit: "원", source: "한국은행 2025년 상반기 금융안정보고서 (뉴데일리 기사 인용)", year: 2025, url: "https://biz.newdaily.co.kr/site/data/html/2025/06/25/2025062500337.amp.html", grade: "C", note: "2025년 1분기 말 자영업자 대출 잔액 1,067.6조원(은행 641.9조, 비은행 425.7조), 연체율 1.88%. 한국은행 원문 확인 필요." });

fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 2) + "\n", "utf8");
console.log("entries:", out.length);
for (const x of out.slice(-12)) console.log(x.id.padEnd(40), String(x.value ?? "").padEnd(16), x.unit, x.year, x.grade);
