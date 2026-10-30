// R2 생존·폐업 데이터. 실행: node --env-file=.env.local scripts/m1/gen-r2.mjs data/survival.json
// 기존 survival.json을 읽어, 같은 id는 갱신하고 새 id는 더해 다시 쓴다.
import fs from "node:fs";
import { fetchRows, num, one, kosisUrl, round } from "./lib.mjs";

const file = process.argv[2];
const existing = JSON.parse(fs.readFileSync(file, "utf8"));
const out = new Map(existing.map((d) => [d.id, d]));
const put = (d) => out.set(d.id, d);

// ───────── 1. 통계청 기업생멸행정통계: 신생기업 생존율 ─────────
const BD = ["101", "DT_2BD1103"];
const bd = await fetchRows(...BD, { n: 1 });
const bdY = Number(bd[0].PRD_DE);
const def = `표 기준 연도 ${bdY}. n년 생존율은 (${bdY}−n)년에 생긴 신생기업이 ${bdY}년에도 활동하는 비율(통계 정의, 방법서로 R8 확인). 개인·법인, 1인 기업을 모두 포함한다.`;
const bdSrc = "국가데이터처 기업생멸행정통계 · 산업별 신생기업 생존율";
const inds = [["firm", "전체", "전체 산업", [1, 2, 3, 4, 5]], ["food_lodging", "숙박 및 음식점업", "숙박 및 음식점업", [1, 2, 3, 4, 5]], ["retail", "도매 및 소매업", "도매 및 소매업", [1, 3, 5]], ["ict", "정보통신업", "정보통신업", [1, 3, 5]]];
for (const [k, nm, label, ys] of inds) {
  for (const y of ys) {
    const v = num(one(bd, (r) => r.C1_NM === nm && r.ITM_NM === `${y}년 생존율`, `${nm}${y}`).DT);
    put({ id: `survival.${k}.${y}y`, value: v, unit: "%", source: `${bdSrc} (${label})`, year: bdY, url: kosisUrl(...BD), grade: "A", note: `${label} 신생기업 ${y}년 생존율. ${def}` });
  }
}
// 조직형태별(개인), 종사자규모별(1인) — 음식점업
{
  const T = ["101", "DT_2BD1105"];
  const r = await fetchRows(...T, { n: 1 });
  for (const y of [3, 5]) {
    const v = num(one(r, (x) => x.C1_NM === "숙박 및 음식점업" && x.C2_NM === "개인" && x.ITM_NM === `${y}년 생존율`, "개인" + y).DT);
    put({ id: `survival.food_lodging.individual_${y}y`, value: v, unit: "%", source: "국가데이터처 기업생멸행정통계 · 산업별 조직형태별 신생기업 생존율 (숙박 및 음식점업, 개인)", year: bdY, url: kosisUrl(...T), grade: "A", note: `개인 기업만의 ${y}년 생존율. ${def}` });
  }
  const T2 = ["101", "DT_2BD1101"];
  const r2 = await fetchRows(...T2, { n: 1 });
  for (const [lbl, key] of [["1인", "solo"], ["2인 이상", "multi"]]) {
    for (const y of [3, 5]) {
      const v = num(one(r2, (x) => x.C1_NM === "숙박 및 음식점업" && x.C2_NM === lbl && x.ITM_NM === `${y}년 생존율`, lbl + y).DT);
      put({ id: `survival.food_lodging.${key}_${y}y`, value: v, unit: "%", source: `국가데이터처 기업생멸행정통계 · 산업별 종사자규모별 신생기업 생존율 (숙박 및 음식점업, ${lbl})`, year: bdY, url: kosisUrl(...T2), grade: "A", note: `종사자 ${lbl} 신생기업의 ${y}년 생존율. ${def}` });
    }
  }
}

// ───────── 2. 국세청 100대 생활밀접업종 신규·폐업 사업자 ─────────
const NEW = ["133", "DT_133001N_9825"], CLS = ["133", "DT_133001_9832"];
const nw = await fetchRows(...NEW, { n: 2 });
const cl = await fetchRows(...CLS, { n: 2 });
const ntsY = 2025;
const trade = [["all", "합계", "100대 생활밀접업종 전체"], ["cafe", "커피음료점", "커피음료점"], ["online_seller", "통신판매업", "통신판매업"], ["hansik", "한식음식점", "한식음식점"]];
for (const [k, nm, label] of trade) {
  const opened = (y) => num(one(nw, (r) => r.PRD_DE === String(y) && r.C1_NM === "합계" && r.C2_NM === nm, `신규${nm}${y}`).DT);
  const closed = (y) => num(one(cl, (r) => r.PRD_DE === String(y) && r.C1_NM === nm && r.C2_NM === "합계", `폐업${nm}${y}`).DT);
  const o25 = opened(2025), o24 = opened(2024), c25 = closed(2025), c24 = closed(2024);
  put({ id: `survival.${k}.openings`, value: o25, unit: "명", source: `국세청 100대 생활밀접업종 신규 사업자 현황 (${label})`, year: ntsY, url: kosisUrl(...NEW), grade: "A", note: `${ntsY}년 새로 사업자등록한 수(2024년 ${o24.toLocaleString()}명). 100대 생활밀접업종에 한정된 값이고 같은 사람의 중복 등록이 있을 수 있다.` });
  put({ id: `survival.${k}.closures`, value: c25, unit: "명", source: `국세청 100대 생활밀접업종 폐업 사업자 현황 (${label})`, year: ntsY, url: kosisUrl(...CLS), grade: "A", note: `${ntsY}년 폐업한 사업자 수(2024년 ${c24.toLocaleString()}명). 100대 생활밀접업종 한정. 다른 업종으로 옮긴 폐업도 포함될 수 있다.` });
}
put({ id: "survival.openings.annual", ...out.get("survival.all.openings"), id: "survival.openings.annual", note: out.get("survival.all.openings").note + " 첫 화면 '문을 연 곳' 환산값의 기준(연간 합계를 초로 나눈다)." });
put({ id: "survival.closures.annual", ...out.get("survival.all.closures"), id: "survival.closures.annual", note: out.get("survival.all.closures").note + " 첫 화면 '문을 닫은 곳' 환산값의 기준." });
out.delete("survival.all.openings"); out.delete("survival.all.closures");

// ───────── 3. 국세청 폐업 사유 (음식업) ─────────
{
  const T = ["133", "TX_13301_A169"];
  const r = await fetchRows(...T, { n: 1 });
  const y = Number(r[0].PRD_DE);
  const types = ["법인사업자", "일반사업자", "간이사업자", "면세사업자"];
  const reasons = ["사업부진", "양도·양수", "해산·합병", "법인전환", "행정처분", "계절사업", "면세포기·적용", "기타"];
  const val = (t, why) => num(one(r, (x) => x.C1_NM === t && x.C2_NM === "음식업" && x.C3_NM === why, t + why).DT);
  const total = types.reduce((s, t) => s + val(t, "총계"), 0);
  const per = reasons.map((why) => ({ label: why, n: types.reduce((s, t) => s + val(t, why), 0) }));
  const sum = per.reduce((s, p) => s + p.n, 0);
  if (sum !== total) throw new Error(`폐업 사유 합계 불일치 ${sum} vs ${total}`);
  put({ id: "survival.closure.reasons", values: per.map((p) => ({ label: p.label, value: round((p.n / total) * 100, 1) })), unit: "%", source: "국세청 폐업자 현황 Ⅳ(폐업사유, 지역, 업태) (음식업)", year: y, url: kosisUrl(...T), grade: "A", note: `${y}년 음식업 폐업 사업자 ${total.toLocaleString()}명의 신고 사유 비중(법인·일반·간이·면세 사업자 합산). '사업부진'은 폐업자가 신고서에 적은 사유 분류이고 '기타'가 큰 비중이라 실제 원인은 알 수 없다. 반올림 때문에 합이 100에서 ±0.1 어긋날 수 있다.` });
}
// 소상공인 폐업 '계획' 이유
{
  const T = ["142", "DT_D24069"];
  const r = await fetchRows(...T, { n: 1 });
  const cats = ["매출 부진 등 수익성이 낮아서", "향후 성장가능성이 낮아서", "현재 시장 환경과 맞지 않아서", "건강악화 등 개인적인 사정으로", "자금조달 곤란으로 지속 운영이 어려워서", "새로운 사업아이템을 발견하여", "경기불황으로", "기타"];
  const vals = cats.map((c) => ({ label: c, value: num(one(r, (x) => x.C1_NM === "소상공인" && x.C2_NM === c, c).DT) }));
  const n = num(one(r, (x) => x.C1_NM === "소상공인" && x.C2_NM === "사례수", "사례수").DT);
  put({ id: "survival.closure.plan_reasons", values: vals, unit: "%", source: "중소벤처기업부 소상공인실태조사 · 폐업 계획 이유 (소상공인)", year: 2024, url: kosisUrl(...T), grade: "A", note: `폐업을 계획하고 있다고 답한 소상공인 ${n.toLocaleString()}개(가중 추정) 기준. 이미 폐업한 사람의 이유가 아니라 계획 이유라 '건강악화 등 개인적인 사정'이 크게 나온다. 사건 카드(건강 악화)의 확률 근거.` });
}

// ───────── 4. 외식업체경영실태조사: 현 사업장 운영기간 ─────────
{
  const T = ["114", "DT_114054_002"];
  const r = await fetchRows(...T, { n: 1 });
  for (const [id, nm, label] of [["survival.chicken.lifespan", "치킨전문점", "치킨 전문점"], ["survival.cafe.operating_years", "비알코올 음료점업", "비알코올 음료점업(카페 포함)"]]) {
    const v = num(one(r, (x) => x.C1_NM === nm && x.C2 === "B0208", id).DT);
    put({ id, value: v, unit: "년", source: `농림축산식품부 외식업체경영실태조사 · 종사기간 및 운영기간 (${label})`, year: 2025, url: kosisUrl(...T), grade: "A", note: `현재 영업 중인 사업장의 운영기간 평균. 이미 문을 닫은 가게는 빠져 있어 생존자 편향으로 실제 수명보다 길게 나온다. KOSIS 표시 연도 2025.` });
  }
}

// ───────── 5. 국세청 생활업종 생존율(기사 근거, C) ─────────
const ntsNote = "국세청이 2025.4.29 공개한 '100대 생활업종 생존율'(2023년 기준, 분석 기간 2019~2023)을 여러 언론이 같은 수치로 보도. 국세통계포털 원표 직접 확인은 R8에서 시도.";
const ntsSrc = (a) => `국세청 100대 생활업종 생존율 통계 (국세통계포털 테마통계 '통계로 보는 생활업종', ${a} 인용)`;
const asiae = "https://view.asiae.co.kr/article/2025043017182550660";
const taxtimes = "https://www.taxtimes.co.kr/news/article.html?no=269466";
const taxwatch = "https://www.taxwatch.co.kr/article/tax/2025/08/13/0002";
const c = (id, value, src, url, extra = "") => put({ id, value, unit: "%", source: ntsSrc(src), year: 2023, url, grade: "C", note: `${extra}${extra ? " " : ""}${ntsNote}` });
c("survival.cafe.3y", 53.2, "아시아경제", asiae, "커피음료점 3년 생존율(2020년 창업자 중 2023년까지 계속 사업한 비율). M2 보정 정답지.");
c("survival.chicken.3y", 45.4, "아시아경제", asiae, "치킨전문점 3년 생존율. 일부 기사는 '패스트푸드점 46.8%'로 묶어 표기. M2 보정 정답지.");
c("survival.online_seller.3y", 45.7, "아시아경제", asiae, "통신판매업 3년 생존율(100대 업종 중 최저). M2 보정 정답지(스마트스토어 포함 업종).");
c("survival.livingbiz.3y.avg", 53.8, "한국세정신문", taxtimes, "100대 생활업종 3년 생존율 평균.");
c("survival.livingbiz.1y.avg", 77.9, "한국세정신문", taxtimes, "100대 생활업종 1년 생존율 평균.");
c("survival.livingbiz.5y.avg", 39.6, "한국세정신문", taxtimes, "100대 생활업종 5년 생존율 평균(기준 연도 기사 미표기).");
c("survival.cafe.1y", 83.5, "농민신문", "https://www.nongmin.com/article/20250429500244", "커피음료점 1년 생존율.");
c("survival.cafe.5y", 34.6, "택스워치", taxwatch, "커피음료점 5년 생존율.");
c("survival.online_seller.1y", 69.8, "택스워치", taxwatch, "통신판매업 1년 생존율(100대 업종 중 최저).");
c("survival.online_seller.5y", 33.6, "택스워치", taxwatch, "통신판매업 5년 생존율.");
c("survival.hansik.3y", 50.1, "한국세정신문·택스워치", taxwatch, "한식음식점 3년 생존율(검색 요약 기준 50.1%, 본문 표 미확인).");
c("survival.hansik.5y", 34.0, "택스워치", taxwatch, "한식음식점 5년 생존율.");
c("survival.salon.3y", 73.4, "아시아경제", asiae, "미용실 3년 생존율(최고).");
c("survival.pension.3y", 73.1, "아시아경제", asiae, "펜션·게스트하우스 3년 생존율.");

// ───────── 6. 폐업 이후 (기사, C) ─────────
const aft = "https://www.m-i.kr/news/articleView.html?idxno=1418601";
put({ id: "survival.closure.aftermath", values: [{ label: "취업·취업 준비", value: 41.4 }, { label: "경제활동 포기·휴식", value: 29.3 }, { label: "재창업·재창업 준비", value: 26.9 }, { label: "그 밖(기사에 없는 나머지)", value: 2.4 }], unit: "%", source: "중소벤처기업부 폐업 소상공인 실태조사 (매일일보 기사 인용)", year: 2026, url: aft, grade: "C", note: "최근 1년간 폐업하고 희망리턴패키지 등 정부 사업에 참여한 소상공인 1,500명 대상. 지원 사업 참여자라 전체 폐업자와 다를 수 있고, '취업'은 취업 준비를 포함해 취업 성공률이 아니다. 마지막 칸은 100에서 세 값을 뺀 계산값. 중기부 원문 확인 필요." });
put({ id: "survival.closure.hardship", values: [{ label: "가계 생계비 부족", value: 40.5 }, { label: "채무로 인한 경제활동 곤란", value: 22.1 }, { label: "향후 경제활동 대안 부재", value: 19.4 }, { label: "그 밖(기사에 없는 나머지)", value: 18.0 }], unit: "%", source: "중소벤처기업부 폐업 소상공인 실태조사 (매일일보 기사 인용)", year: 2026, url: aft, grade: "C", note: "폐업 후 가장 큰 어려움(희망리턴패키지 참여 1,500명). 마지막 칸은 계산값. 중기부 원문 확인 필요." });
put({ id: "survival.closure.had_debt_share", value: 68.5, unit: "%", source: "중소벤처기업부 폐업 소상공인 실태조사 (매일일보 기사 인용)", year: 2026, url: aft, grade: "C", note: "폐업을 결심할 당시 부채가 있던 응답자 비중. 이들의 평균 부채가 8,531만원(survival.closure.debt_avg_closed_survey). 중기부 원문 확인 필요." });
put({ id: "survival.closure.prefer_job_share", value: 59.3, unit: "%", source: "중소기업중앙회 2025 폐업 소상공인 실태조사 (뉴시스 등 보도 인용)", year: 2025, url: "https://www.newsis.com/view/NISX20250319_0003104135", grade: "C", note: "노란우산 폐업공제금 수급자 820명 중 폐업 후 재창업하지 않은 응답자의 59.3%가 '동일 소득수준이 예상되면 취업을 선호'. 검색 결과 요약으로 확인했고 본문 직접 확인은 R8." });
// 기존 부채 항목 설명 보완
{
  const d = out.get("survival.closure.debt_avg_closed_survey");
  if (d && !d.note.includes("68.5")) put({ ...d, note: d.note + " 이 평균은 폐업 결심 당시 부채가 있던 응답자(68.5%)의 평균이다(매일일보 보도). 전체 폐업자 평균이 아니다." });
}

fs.writeFileSync(file, JSON.stringify([...out.values()], null, 2) + "\n", "utf8");
console.log("total entries:", out.size);
