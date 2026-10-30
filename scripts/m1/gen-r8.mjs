// R8 마감: 공식 원문으로 등급 올리기, 연도 null 해소. 실행: node scripts/m1/gen-r8.mjs (data/*.json을 직접 고친다)
// 국세청 보도참고자료 PDF는 한글 글꼴이 깨져 숫자만 추출된다. 업종 이름은 표 숫자와 보도 내용 대조로 확인했다(note에 밝힘).
import fs from "node:fs";

const read = (f) => JSON.parse(fs.readFileSync(`data/${f}.json`, "utf8"));
const write = (f, arr) => fs.writeFileSync(`data/${f}.json`, JSON.stringify(arr, null, 2) + "\n", "utf8");

// ───────── 국세청 생활업종 생존율 (survival.json) ─────────
{
  const arr = read("survival");
  const map = new Map(arr.map((d) => [d.id, d]));
  const NTS_URL = "https://nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=1342284";
  const SRC = "국세청 보도자료 '창업, 첫해가 고비! 국세통계가 말해주는 생활업종 생존율'(2025.4.29)와 보도참고자료 PDF";
  const NOTE = "2023년 기준(분석 기간 2019~2023). 첨부 PDF의 표 숫자를 직접 확인했다. PDF 글꼴 문제로 한글이 깨져 업종 이름은 표 숫자(예: 커피음료점 83.5·65.0·53.2·43.5·34.6)를 여러 언론 보도와 대조해 확인했다. 정의: 해당 해 신규 사업자 중 n년 뒤에도 사업을 계속하는 비율.";
  const put = (id, value, label) => map.set(id, { id, value, unit: "%", source: `${SRC} (${label})`, year: 2023, url: NTS_URL, grade: "A", note: `${label}. ${NOTE}` });
  const rows = {
    cafe: ["커피음료점", [83.5, 65.0, 53.2, 43.5, 34.6]],
    online_seller: ["통신판매업", [69.8, 55.3, 45.7, 41.1, 33.6]],
    hansik: ["한식음식점", [80.3, 61.1, 50.1, 41.4, 34.0]],
  };
  for (const [k, [name, ys]] of Object.entries(rows)) ys.forEach((v, i) => put(`survival.${k}.${i + 1}y`, v, `${name} ${i + 1}년 생존율`));
  put("survival.convenience.1y", 90.3, "편의점 1년 생존율");
  put("survival.convenience.3y", 69.1, "편의점 3년 생존율");
  put("survival.convenience.5y", 48.9, "편의점 5년 생존율");
  put("survival.fastfood.3y", 46.8, "패스트푸드점 3년 생존율(치킨·피자·햄버거 등을 묶은 분류)");
  put("survival.snackbar.3y", 46.6, "분식점 3년 생존율");
  put("survival.salon.3y", 73.4, "미용실 3년 생존율");
  put("survival.pension.3y", 73.1, "펜션·게스트하우스 3년 생존율");
  put("survival.chicken.3y", 45.4, "치킨전문점 3년 생존율(보도자료 본문의 3년 생존율 순위: 제과점 58.5, 커피음료점 53.2, 피자·햄버거 51.0, 치킨전문점 45.4). 표에는 따로 행이 없고 본문 순위에만 나온다");
  put("survival.livingbiz.3y.avg", 53.8, "100대 생활업종 3년 생존율 평균");
  put("survival.livingbiz.5y.avg", 39.6, "100대 생활업종 5년 생존율 평균");
  // 1년 평균 77.9는 PDF 텍스트에서 숫자를 못 찾아 기사 근거(C) 유지
  const one = map.get("survival.livingbiz.1y.avg");
  if (one) map.set(one.id, { ...one, note: one.note + " 국세청 PDF 텍스트 추출에서 이 숫자를 찾지 못해 C로 남긴다(글꼴 문제)." });

  // 연도 null 해소
  const lb = map.get("market.livingbiz.businesses");
  if (lb) map.set(lb.id, { ...lb, year: 2023, note: "100대 생활업종 사업자가 300만 곳을 넘는다는 보도(SBS Biz, 2024-06-28). 국세청 2023년 말 기준. '넘음'이라 정확한 값이 아니라 하한이다. 1위 업종은 통신판매업. 원 자료 확인은 국세통계포털." });
  const ch = map.get("store.startup_cost.chicken_article");
  if (ch) map.set(ch.id, { ...ch, year: 2025, note: "치킨집 창업 비용 약 9,394만 원(세계일보 2025-07-08, '외식업계에 따르면'). 기준 연도와 조사 기관이 기사에 없어 보도 연도를 적었다. 외식업체경영실태조사 평균(store.startup_cost.chicken, 5,830만 원)과 크게 달라 참고만 한다." });
  write("survival", [...map.values()]);
}

// ───────── 이벤트 (events.json) ─────────
{
  let arr = read("events");
  arr = arr.filter((d) => !["events.compare.wage_over_4m_share", "events.compare.wage_under_2m_share"].includes(d.id)); // 원표로 확인할 수 없는 참고 게임 인용 값(분포는 wage_dist_25_29로 대체)
  const MOEL = "https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=18144";
  arr = arr.map((d) => {
    if (d.id === "events.wage.minimum") return { ...d, source: "고용노동부 보도자료 '2026년 적용 최저임금 시간급 10,320원'(2025-08-05 고시)", url: MOEL, grade: "B", note: "2026년 적용 최저임금 시간급. 전년보다 290원, 2.9% 인상, 월 환산 2,156,880원(주 40시간·월 209시간 기준). 고용노동부 보도자료 본문에서 직접 확인했다(고시일 2025년 8월 5일)." };
    if (d.id === "events.wage.minimum_2025") return { ...d, source: "고용노동부 보도자료 '2026년 적용 최저임금 시간급 10,320원'(2025-08-05)에서 역산", url: MOEL, grade: "B", note: "2025년 적용 최저임금 시간급. 보도자료의 '290원 인상'에서 10,320 − 290으로 구한 값(계산값)." };
    if (d.id === "events.rent.renewal_years") return { ...d, source: "상가건물 임대차보호법 제10조 제2항 (국가법령정보센터)", year: 2025, url: "https://law.go.kr/LSW/lsLinkCommonInfo.do?ancYnChk=&chrClsCd=010202&lsJoLnkSeq=1013685301", grade: "A", note: "'임차인의 계약갱신요구권은 최초의 임대차기간을 포함한 전체 임대차기간이 10년을 초과하지 아니하는 범위에서만 행사할 수 있다'(조문 원문). 2018년 개정으로 5년에서 10년으로 늘었다는 설명은 2차 자료. 연도는 확인한 법령의 최근 개정(2025.11.11, 법률 제21083호, 시행 2026.5.12)." };
    return d;
  });
  write("events", arr);
}

// ───────── AI (ai.json) 연도 null 해소 ─────────
{
  const arr = read("ai").map((d) => (d.year === null ? { ...d, year: 2026, note: d.note.replace("연도 미확인. ", "") + " 기준 연도는 글에 없어 게시 연도(2026, URL의 micro-saas-ideas-2026)를 적었다. 해외 업체의 2차 정리글이라 참고용이다." } : d));
  write("ai", arr);
}

console.log("R8 적용 완료");
