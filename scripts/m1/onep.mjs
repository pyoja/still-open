// 1인창조기업실태조사(중소벤처기업부, 2024) 업종별 값 → 데이터 항목. R4(전자상거래업)·R5(정보서비스업)가 같이 쓴다.
import { fetchRows, num, one, kosisUrl, round } from "./lib.mjs";

const SRC = "중소벤처기업부 1인창조기업실태조사";
const NOTE_B = "1인창조기업(창의성·전문성을 갖춘 1인 기업) 대상 조사라 같은 업종 전체와 다를 수 있다.";
const NOTE = "1인창조기업(창의성·전문성을 갖춘 1인 기업) 대상 조사라 같은 업종 전체와 다를 수 있다. 연평균은 일부 큰 사업자가 끌어올려 중앙값보다 높을 수 있다.";

export async function buildOnePerson(prefix, industry, label) {
  const out = [];
  const add = (d) => out.push({ source: `${SRC} (${label})`, year: 2024, grade: "A", ...d });
  const T = (n) => ["142", `DT_2024_${n}`];

  // 재무현황: 매출액·당기순이익·부채총계 (연평균, 만원)
  {
    const r = await fetchRows(...T("A043"), { n: 1 });
    const v = (code) => num(one(r, (x) => x.C1_NM === industry && x.C2 === code, `재무${code}`).DT) * 1e4;
    const cnt = num(one(r, (x) => x.C1_NM === industry && x.C2 === "A01", "사례수").DT);
    const sales = v("A02"), ni = v("A04"), debt = v("A06");
    const u = kosisUrl(...T("A043"));
    add({ id: `${prefix}.firms.count`, value: cnt, unit: "개", url: u, note: `조사 모집단 기준 ${label} 1인창조기업 수. ${NOTE}` });
    add({ id: `${prefix}.sales.avg_annual`, value: Math.round(sales), unit: "원/년", url: u, note: `연평균 매출액. ${NOTE}` });
    add({ id: `${prefix}.sales.net_income_avg`, value: Math.round(ni), unit: "원/년", url: u, note: `연평균 당기순이익. ${NOTE}` });
    add({ id: `${prefix}.sales.net_margin`, value: round((ni / sales) * 100, 1), unit: "%", url: u, note: `당기순이익 ÷ 매출액(둘 다 연평균, 계산값). ${NOTE}` });
    add({ id: `${prefix}.debt.avg`, value: Math.round(debt), unit: "원", url: u, note: `연평균 부채총계. ${NOTE}` });
  }
  // 분포형 표
  const dist = async (n, id, labels, note, avgLabel, avgId, avgUnit) => {
    const r = await fetchRows(...T(n), { n: 1 });
    const g = (l) => num(one(r, (x) => x.C1_NM === industry && x.C2_NM === l, `${n}${l}`).DT);
    const vals = labels.map((l) => ({ label: l, value: g(l) }));
    const u = kosisUrl(...T(n));
    add({ id: `${prefix}.${id}`, values: vals, unit: "%", url: u, note: `${note}. 반올림으로 합이 100에서 ±0.1 어긋날 수 있다. ${NOTE_B}` });
    if (avgLabel) add({ id: `${prefix}.${avgId}`, value: g(avgLabel), unit: avgUnit, url: u, note: `${note}의 평균. ${NOTE_B}` });
  };
  await dist("A034", "first_sale.dist", ["3개월 미만", "3~6개월 미만", "6~9개월 미만", "9개월~1년 미만", "1년 이상"], "창업 후 첫 매출이 발생하기까지 걸린 기간", "평균", "first_sale.avg_months", "개월");
  await dist("A050", "breakeven.dist", ["6개월 미만", "6개월~1년 미만", "1년~1년 6개월 미만", "1년 6개월~2년 미만", "2년 이상", "도달하지 않음"], "손익분기점 도달 소요기간", "평균 기간", "breakeven.avg_months", "개월");
  await dist("A056", "main_trade.dist", ["제품 판매(국내)", "제품 판매(수출)", "용역/서비스 제공", "특허수입(로열티)", "기타"], "주요 매출원의 거래 방식(1순위)");
  // 폐업 이유(중복응답)
  {
    const r = await fetchRows(...T("A018"), { n: 1 });
    const labels = ["사업부진", "신규 사업분야로 전환", "양도·양수", "행정처분", "명의 변경", "법인전환", "해산·합병", "계절사업", "면세 포기·적용", "폐업안함", "기타"];
    const vals = labels.map((l) => ({ label: l, value: num(one(r, (x) => x.C1_NM === industry && x.C2_NM === l, `A018${l}`).DT) }));
    const cnt = num(one(r, (x) => x.C1_NM === industry && x.C2_NM === "사례수", "A018사례수").DT);
    add({ id: `${prefix}.closure.reasons`, values: vals, unit: "%(중복응답)", url: kosisUrl(...T("A018")), note: `'폐업'이라고 응답한 ${label} 1인창조기업(${cnt.toLocaleString()}개)의 폐업 이유. 중복응답이라 합이 100이 아니다. '폐업안함'이 포함된 것은 표 그대로(설문 문항 구조 때문으로 보이며 R8에서 확인). ${NOTE_B}` });
  }
  return out;
}
