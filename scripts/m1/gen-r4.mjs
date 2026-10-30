// R4 스마트스토어·온라인. 실행: node --env-file=.env.local scripts/m1/gen-r4.mjs data/online.json
import fs from "node:fs";
import { fetchRows, num, one, kosisUrl } from "./lib.mjs";
import { buildOnePerson } from "./onep.mjs";

const file = process.argv[2];
const existing = JSON.parse(fs.readFileSync(file, "utf8"));
const out = new Map(existing.map((d) => [d.id, d]));
const put = (d) => out.set(d.id, d);

// 1인창조기업 전자상거래업
for (const d of await buildOnePerson("online", "전자상거래업", "전자상거래업")) put(d);
{
  const s = out.get("online.sales.avg_annual");
  put({ id: "online.sales.dist", value: s.value, unit: "원/년", source: s.source + " — 분포 대신 평균(대체값)", year: 2024, url: s.url, grade: "D", note: "스마트스토어 판매자의 매출 '분포'(구간별 비중)를 통계에서 찾지 못해 평균으로 대신했다. 이 평균은 1인창조기업 전자상거래업 기준이고 스마트스토어만의 값이 아니다. 매출 분포는 보통 소수의 큰 판매자가 평균을 끌어올려 중앙값은 이보다 낮을 가능성이 크다. M2에서 평균·이익률·손익분기 기간을 맞추고 분포 모양은 가정으로 둔다(결정 필요). R8에서 구간별 자료 재시도." });
}

// 국세청 통신판매업 신규·폐업 (R2의 값을 online 식별자로도 제공)
{
  const NEW = ["133", "DT_133001N_9825"], CLS = ["133", "DT_133001_9832"];
  const nw = await fetchRows(...NEW, { n: 1 });
  const cl = await fetchRows(...CLS, { n: 1 });
  const o = num(one(nw, (r) => r.PRD_DE === "2025" && r.C1_NM === "합계" && r.C2_NM === "통신판매업", "통판신규").DT);
  const c = num(one(cl, (r) => r.PRD_DE === "2025" && r.C1_NM === "통신판매업" && r.C2_NM === "합계", "통판폐업").DT);
  put({ id: "online.sellers.closures", value: c, unit: "명", source: "국세청 100대 생활밀접업종 폐업 사업자 현황 (통신판매업)", year: 2025, url: kosisUrl(...CLS), grade: "A", note: `2025년 폐업한 통신판매업 사업자. 같은 해 신규 ${o.toLocaleString()}명(순증 ${(o - c).toLocaleString()}명). 통신판매업은 스마트스토어 등 온라인 판매 사업자가 대부분이나 정확한 구성은 표에 없다.` });
}

// 온라인쇼핑 시장 규모
{
  const T = ["101", "DT_1KE10071"];
  const r = await fetchRows(...T, { n: 1 });
  const y = Number(r[0].PRD_DE);
  const tot = num(one(r, (x) => x.C1_NM === "합계" && x.C2_NM === "계", "온라인합계").DT) * 1e6;
  const mob = num(one(r, (x) => x.C1_NM === "합계" && x.C2_NM === "모바일쇼핑", "모바일").DT) * 1e6;
  put({ id: "online.market.size", value: tot, unit: "원/년", source: "국가데이터처 온라인쇼핑동향조사 · 온라인쇼핑몰 판매매체별/상품군별 거래액", year: y, url: kosisUrl(...T), grade: "A", note: `${y}년 온라인쇼핑 거래액 합계(백만원을 원으로).` });
  put({ id: "online.market.mobile_share", value: Math.round((mob / tot) * 1000) / 10, unit: "%", source: "국가데이터처 온라인쇼핑동향조사 · 온라인쇼핑몰 판매매체별/상품군별 거래액", year: y, url: kosisUrl(...T), grade: "A", note: `모바일쇼핑 거래액 ÷ 합계(계산값).` });
}

// 네이버 스마트스토어 수수료 (2차 자료, C)
const fee = (id, value, note) => put({ id, value, unit: "%", source: "네이버 스마트스토어 수수료 안내 (블로그·언론 정리 인용, 부가세 별도)", year: 2025, url: "https://glasswallet.com/calculate/smartstore-fee/payment-fees", grade: "C", note: `${note} 네이버 공식 요율표 원문은 확인하지 못했고 정리 글로만 확인했다. 연 카드매출 구간(영세 3억 이하, 중소1 3~5억, 중소2 5~10억, 중소3 10~30억, 일반 30억 초과). R8에서 공식 공지 확인.` });
fee("online.fee.rate", 1.77, "네이버페이 주문관리 결제수수료(신용카드) 영세 구간, 2025.10.1 결제건부터. 이 외에 판매수수료(2025.6 신설)가 따로 붙는다.");
fee("online.fee.payment_small1", 2.33, "결제수수료 중소1 구간.");
fee("online.fee.payment_small2", 2.48, "결제수수료 중소2 구간.");
fee("online.fee.payment_small3", 2.73, "결제수수료 중소3 구간.");
fee("online.fee.payment_general", 3.3, "결제수수료 일반 구간(연 30억 초과).");
fee("online.fee.sales_search", 2.73, "판매수수료: 검색·스토어앱 유입 건(스마트스토어).");
fee("online.fee.sales_marketing_link", 0.91, "판매수수료: 판매자가 발급한 마케팅 링크 유입 건(스마트스토어).");
put({ id: "online.fee.total_small_search", value: 4.5, unit: "%", source: "네이버 스마트스토어 수수료 안내 (계산: 결제 1.77% + 판매 2.73%)", year: 2025, url: "https://glasswallet.com/calculate/smartstore-fee/payment-fees", grade: "C", note: "영세 구간 판매자가 검색 유입으로 팔 때의 합산 수수료(결제수수료 1.77% + 판매수수료 2.73%, 부가세 별도). 두 값 모두 정리 글 인용(C)이라 합산도 C. 배송비 결제수수료·광고비는 포함하지 않음." });

// 부업자 수: 최신값 못 찾음 → 기존 C 유지, 설명 보완
{
  const d = out.get("online.sidejob.count");
  if (d && !d.note.includes("2021")) put({ ...d, note: d.note + " 최신(2025~2026) 부업자 수는 KOSIS·웹 검색으로 찾지 못했다(2021년 6월 56.3만 명 보도, 2023년 약 54만 명 보도). 경제활동인구조사 근로형태별 부가조사에서 R8 재시도." });
}

fs.writeFileSync(file, JSON.stringify([...out.values()], null, 2) + "\n", "utf8");
console.log("entries:", out.size);
for (const d of out.values()) console.log(d.id.padEnd(40), d.values ? d.values.map((v) => `${v.label}:${v.value}`).join("/").slice(0, 100) : `${d.value} ${d.unit}`, "|", d.year, d.grade);
