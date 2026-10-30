// R1 동네 가게 돈 계산 데이터 생성. 실행: node --env-file=<.env.local> gen-r1.mjs <출력 json 경로>
import fs from "node:fs";
import { fetchRows, num, one, kosisUrl, round } from "./lib.mjs";

const out = [];
const add = (d) => out.push(d);

// ───────── 1. 국가데이터처 서비스업조사 (사업체당 값을 계산) ─────────
const SV = ["101", "DT_3KB9001"];
const sv = await fetchRows(...SV, { n: 1, objL: ["00", "ALL"] });
const svSrc = "국가데이터처 서비스업조사 · 시도/산업별 총괄";
const svUrl = kosisUrl(...SV);
const svVal = (ind, item) => {
  const r = one(sv, (r) => r.C2_NM === ind && r.ITM_NM === item && r.C1_NM === "전국", `${ind}/${item}`);
  return { v: num(r.DT), y: Number(r.PRD_DE) };
};
const industries = { cafe: "커피 전문점", chicken: "치킨 전문점", restaurant: "음식점 및 주점업" };
const sy = svVal("커피 전문점", "매출액").y; // 2024
const per = {};
for (const [k, nm] of Object.entries(industries)) {
  const n = svVal(nm, "사업체수").v;
  const s = svVal(nm, "매출액").v; // 백만원, 연간 합계
  const p = svVal(nm, "영업이익").v;
  const lab = svVal(nm, "인건비").v;
  const rent = svVal(nm, "임차료").v;
  const emp = svVal(nm, "종사자수").v;
  per[k] = { n, s, p, lab, rent, emp };
}
const note0 = "KOSIS 표 값(전국, 단위 백만원)을 사업체수로 나누고 12로 나눈 계산값. 사업체 규모 구분 없이 전체 평균이고 소상공인만의 값이 아니다. 기업 형태·프랜차이즈 여부를 구분하지 않는다.";
const lbl = { cafe: "커피 전문점", chicken: "치킨 전문점", restaurant: "음식점 및 주점업" };
for (const k of ["cafe", "chicken"]) {
  const a = per[k];
  add({ id: `store.${k}.monthly_revenue`, value: Math.round((a.s * 1e6) / a.n / 12), unit: "원/월", source: `${svSrc} (${lbl[k]})`, year: sy, url: svUrl, grade: "A", note: `${lbl[k]} 사업체당 월 매출 = 연 매출액 ${a.s.toLocaleString()}백만원 ÷ 사업체 ${a.n.toLocaleString()}개 ÷ 12. ${note0}` });
  add({ id: `store.${k}.operating_profit_rate`, value: round((a.p / a.s) * 100, 1), unit: "%", source: `${svSrc} (${lbl[k]})`, year: sy, url: svUrl, grade: "A", note: `영업이익 ${a.p.toLocaleString()}백만원 ÷ 매출액 ${a.s.toLocaleString()}백만원. 사업체 전체 평균.` });
  add({ id: `store.${k}.labor_ratio`, value: round((a.lab / a.s) * 100, 1), unit: "%", source: `${svSrc} (${lbl[k]})`, year: sy, url: svUrl, grade: "A", note: `인건비 ${a.lab.toLocaleString()}백만원 ÷ 매출액. 대표자 본인 보수는 포함되지 않았을 수 있다(표에 정의 없음, R8 확인).` });
  add({ id: `store.${k}.rent_monthly`, value: Math.round((a.rent * 1e6) / a.n / 12), unit: "원/월", source: `${svSrc} (${lbl[k]})`, year: sy, url: svUrl, grade: "A", note: `임차료 ${a.rent.toLocaleString()}백만원 ÷ 사업체수 ÷ 12. 자기 건물 점포는 임차료가 0이라 평균이 낮아진다.` });
  add({ id: `store.${k}.employees_per_shop`, value: round(a.emp / a.n, 2), unit: "명", source: `${svSrc} (${lbl[k]})`, year: sy, url: svUrl, grade: "A", note: `종사자수 ${a.emp.toLocaleString()}명 ÷ 사업체수. 대표자·가족 종사자 포함.` });
  add({ id: `store.${k}.shop_count`, value: a.n, unit: "개", source: `${svSrc} (${lbl[k]})`, year: sy, url: svUrl, grade: "A", note: "사업체수(전국)." });
}
{
  const a = per.restaurant;
  add({ id: "store.restaurant.monthly_revenue", value: Math.round((a.s * 1e6) / a.n / 12), unit: "원/월", source: `${svSrc} (음식점 및 주점업)`, year: sy, url: svUrl, grade: "A", note: `음식점 및 주점업 사업체당 월 매출. ${note0}` });
  add({ id: "store.restaurant.operating_profit_rate", value: round((a.p / a.s) * 100, 1), unit: "%", source: `${svSrc} (음식점 및 주점업)`, year: sy, url: svUrl, grade: "A", note: "영업이익 ÷ 매출액, 사업체 전체 평균." });
  add({ id: "store.cost.labor_ratio", value: round((a.lab / a.s) * 100, 1), unit: "%", source: `${svSrc} (음식점 및 주점업)`, year: sy, url: svUrl, grade: "A", note: "음식점 및 주점업 인건비 ÷ 매출액. 업종별은 store.cafe.labor_ratio, store.chicken.labor_ratio." });
  add({ id: "store.rent.monthly_avg", value: Math.round((a.rent * 1e6) / a.n / 12), unit: "원/월", source: `${svSrc} (음식점 및 주점업)`, year: sy, url: svUrl, grade: "A", note: "음식점 및 주점업 사업체당 월 임차료 = 임차료 ÷ 사업체수 ÷ 12. 자기 건물 점포(임차료 0)가 평균을 낮춘다. 임대 점포만의 평균은 아니다." });
}

// 배달 판매 사업체 비중 (소매업·음식주점업 배달(택배) 판매 여부)
const D = ["101", "DT_3KB9031"];
const dv = await fetchRows(...D, { n: 1, objL: ["00", "ALL"] });
for (const [k, nm] of [["cafe", "커피 전문점"], ["chicken", "치킨 전문점"], ["restaurant", "음식점 및 주점업"]]) {
  const tot = num(one(dv, (r) => r.C2_NM === nm && r.ITM_NM === "사업체수", nm + "수").DT);
  const yes = num(one(dv, (r) => r.C2_NM === nm && r.ITM_NM === "배달(택배)판매 있음", nm + "배달").DT);
  add({ id: `store.${k}.delivery_adoption`, value: round((yes / tot) * 100, 1), unit: "%", source: `국가데이터처 서비스업조사 · [소매업, 음식주점업] 산업별 배달(택배) 판매 여부 현황 (${nm})`, year: 2024, url: kosisUrl(...D), grade: "A", note: `배달(택배) 판매가 있는 사업체 ${yes.toLocaleString()}개 ÷ 전체 ${tot.toLocaleString()}개. 매출에서 배달이 차지하는 비중이 아니라 '배달 판매를 하는 사업체의 비율'이다.` });
}

// ───────── 2. 소상공인실태조사 ─────────
const SB = ["142", "DT_3ME0100"];
const sb = await fetchRows(...SB, { n: 2, objL: ["00", "I56"] });
const sbv = (item, y) => num(one(sb, (r) => r.ITM_NM === item && r.PRD_DE === String(y), `${item}${y}`).DT);
for (const [id, item, nm] of [["revenue", "기업체당 매출액", "매출액"], ["cost", "기업체당 영업비용", "영업비용"], ["profit", "기업체당 영업이익", "영업이익"]]) {
  add({ id: `store.sbiz.restaurant.${id}_annual`, value: sbv(item, 2023) * 1e6, unit: "원/년", source: "중소벤처기업부 소상공인실태조사 · 시도/산업중분류별 주요지표 (음식점 및 주점업)", year: 2023, url: kosisUrl(...SB), grade: "A", note: `소상공인 기업체당 연간 ${nm}(전국, 표 값 ${sbv(item, 2023)}백만원, 조사기준일 2023.12.31 사업 실적). 표에는 2023 값만 있다. 소상공인 11개 업종 약 4만 개 표본조사.` });
}

const SC = ["142", "DT_3ME0126"];
const sc = await fetchRows(...SC, { n: 2, objL: ["00", "I56", "ALL"] });
const scv = (nm, y) => num(one(sc, (r) => r.C3_NM === nm && r.PRD_DE === String(y), nm + y).DT);
add({ id: "store.sbiz.restaurant.startup_cost", value: scv("기업체당 창업비용", 2024) * 1e6, unit: "원", source: "중소벤처기업부 소상공인실태조사 · 시도/산업중분류별/창업비용 (음식점 및 주점업)", year: 2024, url: kosisUrl(...SC), grade: "A", note: `기업체당 평균 창업비용 ${scv("기업체당 창업비용", 2024)}백만원. 같은 표의 2023년 값은 ${scv("기업체당 창업비용", 2023)}백만원으로 1년 새 크게 올라 표본 변화일 수 있다.` });
// 구간 비중: 같은 이름 구간이 창업비용/본인부담 두 번 나오므로 행 순서로 구분
{
  const rows24 = sc.filter((r) => r.PRD_DE === "2024");
  const idx = rows24.findIndex((r) => r.C3_NM === "창업비용 비율");
  const idx2 = rows24.findIndex((r) => r.C3_NM === "본인부담금액 비율");
  const pick = (from, to) => ["5천만원미만", "5천만원~1억원미만", "1억원이상"].map((l) => ({ label: l, value: num(rows24.slice(from, to).find((r) => r.C3_NM === l).DT) }));
  const vals = pick(idx, idx2);
  add({ id: "store.sbiz.restaurant.startup_cost_dist", values: vals, unit: "%", source: "중소벤처기업부 소상공인실태조사 · 시도/산업중분류별/창업비용 (음식점 및 주점업)", year: 2024, url: kosisUrl(...SC), grade: "A", note: "창업비용 구간별 기업체 비중." });
  add({ id: "store.sbiz.restaurant.own_funds", value: scv("기업체당 본인부담금액", 2024) * 1e6, unit: "원", source: "중소벤처기업부 소상공인실태조사 · 시도/산업중분류별/창업비용 (음식점 및 주점업)", year: 2024, url: kosisUrl(...SC), grade: "A", note: `기업체당 평균 본인부담금액 ${scv("기업체당 본인부담금액", 2024)}백만원(창업비용 중 자기 돈).` });
}

// ───────── 3. 농림축산식품부 외식업체경영실태조사 ─────────
const FN = (t) => ["114", t];
const eoNote = " KOSIS 표시 연도는 2025(조사 연도). 영업 실적의 정확한 기준 연도(2023 또는 2024)는 통계설명상 모호해 R8에서 보고서로 확인.";
const f029 = await fetchRows(...FN("DT_114054_029"), { n: 1 });
const f072 = await fetchRows(...FN("DT_114054_072"), { n: 1 });
const f016 = await fetchRows(...FN("DT_114054_016"), { n: 1 });
const f023 = await fetchRows(...FN("DT_114054_023"), { n: 1 });
const cat = { chicken: "치킨전문점", cafe: "비알코올 음료점업", restaurant: "전체" };
const catL = { chicken: "치킨 전문점", cafe: "비알코올 음료점업(카페 포함)", restaurant: "외식업 전체" };
for (const [k, nm] of Object.entries(cat)) {
  const prof = num(one(f029, (r) => r.C1_NM === nm && r.ITM_NM === "매출액 대비 영업이익률", "영업이익률" + nm).DT);
  const fl = num(one(f029, (r) => r.C1_NM === nm && r.ITM_NM === "매출 대비 식재료 및 인건비 비율", "식재료+인건비" + nm).DT);
  const s029 = `농림축산식품부 외식업체경영실태조사 · 수익성·생산성 분석 (${catL[k]})`;
  add({ id: `store.${k}.operating_profit_rate_survey`, value: prof, unit: "%", source: s029, year: 2025, url: kosisUrl(...FN("DT_114054_029")), grade: "A", note: "매출액 대비 영업이익률(표본조사)." + eoNote });
  add({ id: `store.${k}.food_labor_ratio`, value: fl, unit: "%", source: s029, year: 2025, url: kosisUrl(...FN("DT_114054_029")), grade: "A", note: "매출 대비 식재료비와 인건비를 합친 비율. 식재료비만 따로 나온 값이 아니다." + eoNote });
  // 식재료비 대체값: (식재료+인건비) - 서비스업조사 인건비 비율
  const lr = (per[k === "restaurant" ? "restaurant" : k].lab / per[k === "restaurant" ? "restaurant" : k].s) * 100;
  const foodId = k === "restaurant" ? "store.cost.food_ratio" : `store.${k}.food_ratio`;
  add({ id: foodId, value: round(fl - lr, 1), unit: "%", source: `${s029} − 서비스업조사 인건비 비율 (계산)`, year: 2025, url: kosisUrl(...FN("DT_114054_029")), grade: "D", note: `식재료비만 나온 통계를 찾지 못해 대체했다. (식재료+인건비 ${fl}%) − (서비스업조사 인건비 ${round(lr, 1)}%, 2024) = ${round(fl - lr, 1)}%. 서로 다른 조사·연도를 뺀 추정이라 오차가 크다. 서비스업조사의 '매출원가'는 비어 있다.` });
  const inv = num(one(f072, (r) => r.C1_NM === (k === "chicken" ? "치킨 전문점" : nm) && r.C2_NM === "개업 시 투자 비용" && r.ITM_NM === "평균", "개업비용" + nm).DT);
  if (k !== "restaurant") add({ id: `store.startup_cost.${k}`, value: round(inv * 1e4, 0), unit: "원", source: `농림축산식품부 외식업체경영실태조사 · 개업 시 투자 비용 (${catL[k]})`, year: 2025, url: kosisUrl(...FN("DT_114054_072")), grade: "A", note: `개업 시 투자 비용 평균 ${inv}만원. 응답 중 '모름'이 큰 비중이라 응답자(알고 있는 사람)만의 평균이다. 보증금·권리금 포함 여부는 표에 명시 없음.` });
  const app = num(one(f016, (r) => r.C1_NM === nm && r.C2_NM === "배달앱" && r.C3_NM === "예", "앱이용" + nm).DT);
  const agy = num(one(f016, (r) => r.C1_NM === nm && r.C2_NM === "배달대행" && r.C3_NM === "예", "대행이용" + nm).DT);
  const appc = num(one(f016, (r) => r.C1_NM === nm && r.C2_NM === "배달앱" && r.C3_NM === "평균", "앱비용" + nm).DT);
  const agyc = num(one(f016, (r) => r.C1_NM === nm && r.C2_NM === "배달대행" && r.C3_NM === "평균", "대행비용" + nm).DT);
  const s016 = `농림축산식품부 외식업체경영실태조사 · 배달앱 및 배달대행 이용현황 (${catL[k]})`;
  add({ id: `store.delivery.app_use.${k}`, value: app, unit: "%", source: s016, year: 2025, url: kosisUrl(...FN("DT_114054_016")), grade: "A", note: "배달앱을 이용하는 업체 비율." });
  add({ id: `store.delivery.agency_use.${k}`, value: agy, unit: "%", source: s016, year: 2025, url: kosisUrl(...FN("DT_114054_016")), grade: "A", note: "배달대행을 이용하는 업체 비율." });
  add({ id: `store.delivery.app_cost.${k}`, value: round(appc, 0), unit: "원", source: s016, year: 2025, url: kosisUrl(...FN("DT_114054_016")), grade: "A", note: `배달앱 이용 업체의 평균 이용 금액. 월 단위인지는 표에 단위 설명이 없어 확인 필요(규모상 월 평균으로 추정). 이용 업체 기준 평균이며 전체 업체 평균이 아니다.` });
  add({ id: `store.delivery.agency_cost.${k}`, value: round(agyc, 0), unit: "원", source: s016, year: 2025, url: kosisUrl(...FN("DT_114054_016")), grade: "A", note: "배달대행 이용 업체의 평균 이용 금액. 기간 단위 확인 필요(월 평균으로 추정)." });
  if (k !== "restaurant") {
    const g = (code) => num(one(f023, (r) => r.C1_NM === nm && r.C2 === code, code + nm).DT);
    const visit = g("B0106"), deliv = g("B0305"), take = g("B0405");
    add({ id: k === "chicken" ? "store.delivery.order_share" : "store.delivery.order_share_cafe", value: round((deliv / (visit + deliv + take)) * 100, 1), unit: "%", source: `농림축산식품부 외식업체경영실태조사 · 1일 평균 방문 및 배달/테이크아웃 고객 수 (${catL[k]}) 계산`, year: 2025, url: kosisUrl(...FN("DT_114054_023")), grade: "D", note: `매출 비중 통계를 찾지 못해 대체했다. 하루 평균 방문 ${visit}명, 배달 ${deliv}인분, 포장 ${take}인분에서 배달 ÷ (방문+배달+포장). 명과 인분을 섞고 매출이 아닌 고객 수 기준이라 추정값이다.${k === "cafe" ? " 카페는 비알코올 음료점업 전체 기준." : " 치킨 전문점 기준."}` });
  }
}

fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 2) + "\n", "utf8");
console.log("entries:", out.length);
