// R5 AI 앱. 실행: node --env-file=.env.local scripts/m1/gen-r5.mjs data/ai.json
import fs from "node:fs";
import { fetchRows, num, one, kosisUrl } from "./lib.mjs";
import { buildOnePerson } from "./onep.mjs";

const file = process.argv[2];
const existing = JSON.parse(fs.readFileSync(file, "utf8"));
const out = new Map(existing.map((d) => [d.id, d]));
const put = (d) => out.set(d.id, d);

// 1인창조기업 정보서비스업(AI 앱·웹서비스 1인 사업자의 가장 가까운 통계 분류)
for (const d of await buildOnePerson("ai.app", "출판영상방송통신 및 정보 서비스업", "출판·영상·방송통신 및 정보서비스업")) put(d);

// 생성형 AI 이용 경험 (방송미디어통신위원회)
{
  const T = ["164", "DT_164004_2025175"];
  const r = await fetchRows(...T, { n: 1 });
  const y = Number(r[0].PRD_DE);
  const g = (nm) => num(one(r, (x) => x.C1_NM === nm && x.ITM_NM === "이용한 경험이 있다", nm).DT);
  const n = num(one(r, (x) => x.C1_NM === "전체" && x.ITM_NM === "사례수", "사례수").DT);
  const base = { source: "방송미디어통신위원회 방송미디어이용행태조사 · 생성형 AI 이용 경험", year: y, url: kosisUrl(...T), grade: "A" };
  const nt = `만 18세 이상 ${n.toLocaleString()}명 표본조사(조사명은 표 설명에서 R8 확인). 이용 경험이 있다는 응답 비율.`;
  // 기존 과기정통부 값(기사)은 id를 바꿔 보존
  const old = out.get("ai.genai.usage_rate");
  if (old && old.grade === "C") put({ ...old, id: "ai.genai.usage_rate_msit", note: old.note + " 방송미디어통신위원회 조사(ai.genai.usage_rate)와 조사 주체·대상이 달라 값이 다르다." });
  put({ id: "ai.genai.usage_rate", value: g("전체"), unit: "%", ...base, note: nt });
  put({ id: "ai.genai.usage_rate_20s", value: g("20-29세"), unit: "%", ...base, note: `20대 응답자. ${nt}` });
  put({ id: "ai.genai.usage_rate_30s", value: g("30-39세"), unit: "%", ...base, note: `30대 응답자. ${nt}` });
}

// 토스 앱인토스 파트너 리포트 (회사 공식 블로그, 2026-04-16)
{
  const url = "https://toss.im/apps-in-toss/blog/solo-developer-revenue-apps-in-toss";
  const common = { source: "토스 앱인토스 파트너 블로그 · 1인 개발자 미니앱 수익 (2026-04-16, 내부 집계)", year: 2026, url, grade: "B" };
  put({ id: "ai.toss.revenue_share", value: 71, unit: "%", ...common, note: "앱인토스에서 1인 개발자 미니앱 중 매출이 발생한 비율(약 71%, 전체 계정 기준 약 74%). 회사 자체 집계이고 조사 대상 수·기간·매출 규모 분포는 공개되지 않았다. 몇천 원 수준도 '매출 발생'에 포함돼 '돈을 벌었다'와 다르다." });
  put({ id: "ai.toss.revenue_share_all_accounts", value: 74, unit: "%", ...common, note: "전체 계정 기준 매출 발생 비율(약 74%). 회사 자체 집계." });
  put({ id: "ai.toss.days_to_first_revenue", value: 3, unit: "일", ...common, note: "출시 후 첫 매출이 발생하기까지 평균 3일. 회사 자체 집계." });
}

// RevenueCat 구독 앱 매출 (회사 공식 보고서 페이지, 2025판)
{
  const url = "https://www.revenuecat.com/state-of-subscription-apps-2025/";
  const common = { source: "RevenueCat State of Subscription Apps 2025 (약 75,000개 구독 앱, iOS·Android)", year: 2025, url, grade: "B" };
  put({ id: "ai.app.revenue_dist", values: [{ label: "출시 후 2년 안에 월 $1,000 도달", value: 20 }, { label: "출시 후 2년 안에 월 $10,000 도달", value: 5 }], unit: "%(누적 도달)", ...common, note: "신규 출시 구독 앱의 전 카테고리 평균(약 20%, 약 5%로 반올림해 표기). 구독 앱 한정이라 광고·일회성 결제 앱은 빠진다. 해외 앱 기준이고 한국 앱과 다를 수 있다. 구간 분포가 아니라 도달 비율이라 합이 100이 아니다." });
  put({ id: "ai.app.year1_top5_revenue", value: 8880, unit: "달러", ...common, note: "출시 1년 후 상위 5% 앱의 매출(약 $8,880). 월 매출인지 누적인지 페이지에 단위 설명이 부족해 R8 확인. 신규 출시 앱 기준." });
  put({ id: "ai.app.year1_bottom25_revenue", value: 19, unit: "달러", ...common, note: "출시 1년 후 하위 25% 앱의 매출(최대 $19). 월 매출인지 누적인지 확인 필요. 상·하위 격차가 전년 약 200배에서 400배 이상으로 커졌다고 보고서가 밝힌다." });
  put({ id: "ai.app.median_under50_monthly", value: 50, unit: "달러/월", source: "RevenueCat 2024 구독 앱 보고서 (TechCrunch·iMore 등 보도 인용)", year: 2024, url: "https://techcrunch.com/2024/03/12/most-subscription-mobile-apps-dont-make-money-new-report-shows/", grade: "C", note: "출시 1년 후 구독 앱의 월 매출 중앙값이 $50 미만(약 29,000개 앱, 2024 보고서). '미만'이라 정확한 값이 아니라 상한이다. 보도로만 확인." });
}

fs.writeFileSync(file, JSON.stringify([...out.values()], null, 2) + "\n", "utf8");
console.log("entries:", out.size);
for (const d of out.values()) console.log(d.id.padEnd(40), d.values ? d.values.map((v) => `${v.label}:${v.value}`).join("/").slice(0, 90) : `${d.value} ${d.unit}`, "|", d.year, d.grade);
