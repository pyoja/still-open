// G1 R10: 생명표·사망원인·출생(순위·어머니 나이). 실행: node --env-file=.env.local scripts/m1/gen-r10.mjs data/life.json data/birth.json
import fs from "node:fs";
import { fetchRows, num, kosisUrl, round } from "./lib.mjs";

const [lifeFile, birthFile] = process.argv.slice(2);
const life = [];
const birth = [];
const t = (s) => String(s).trim();

// ───────── 1. 완전생명표(전국, 성·연령별) ─────────
{
  const T = ["101", "DT_1B42"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = Number(rows[0].PRD_DE);
  const age = (r) => {
    const m = /^(\d+)세/.exec(t(r.C1_NM));
    if (!m) throw new Error("연령 라벨 이상: " + r.C1_NM);
    return Number(m[1]);
  };
  const series = (item, digits) => {
    const pts = rows.filter((r) => r.ITM_NM === item).map((r) => ({ a: age(r), v: num(r.DT) })).sort((x, y2) => x.a - y2.a);
    if (pts.length < 100) throw new Error(item + " 연령 수 " + pts.length);
    return pts.map((p) => ({ label: `${p.a}세`, value: round(p.v, digits) }));
  };
  const base = { source: "국가데이터처 완전생명표(1세별)", year: y, url: kosisUrl(...T), grade: "A" };
  for (const [sx, nm, qx, lx, ex] of [["male", "남자", "사망확률(남자)", "생존자(남자)", "기대여명(남자)"], ["female", "여자", "사망확률(여자)", "생존자(여자)", "기대여명(여자)"]]) {
    life.push({ id: `life.qx.${sx}`, values: series(qx, 6), unit: "확률(0~1)", ...base, note: `${nm}의 나이별 1년 안 사망확률(0세~100세 이상). 해마다 "이 나이에 죽을까"를 굴리는 값. ${y}년 생명표 기준(미래의 개선은 장래추계로 따로 반영).` });
    life.push({ id: `life.lx.${sx}`, values: series(lx, 0), unit: "명(10만 명 중)", ...base, note: `${nm} 출생 10만 명 중 그 나이까지 살아 있는 사람 수. 생존 곡선 그래프에 쓴다.` });
    life.push({ id: `life.ex.${sx}`, values: series(ex, 2), unit: "년", ...base, note: `${nm}의 나이별 기대여명(앞으로 더 살 햇수). 0세 값이 출생 시 기대수명.` });
    const ex0 = rows.find((r) => r.ITM_NM === ex && age(r) === 0);
    const ex65 = rows.find((r) => r.ITM_NM === ex && age(r) === 65);
    life.push({ id: `life.expectancy.${sx}`, value: round(num(ex0.DT), 1), unit: "세", ...base, note: `${nm} 출생 시 기대수명(${y}년 생명표).` });
    life.push({ id: `life.remaining_at_65.${sx}`, value: round(num(ex65.DT), 1), unit: "년", ...base, note: `${nm} 65세의 기대여명.` });
  }
}

// ───────── 2. 사인별 사망 구성(성별·연령대별) ─────────
{
  const T = ["101", "DT_1B34E01"];
  const CAUSES = [
    ["암", ["200"]],
    ["심장 질환", ["903", "904"]],
    ["뇌혈관 질환", ["905"]],
    ["폐렴", ["A02"]],
    ["당뇨병", ["401"]],
    ["알츠하이머병(치매)", ["602"]],
    ["간 질환", ["B02"]],
    ["만성 하기도 질환", ["A04"]],
    ["고혈압성 질환", ["902"]],
    ["패혈증", ["111"]],
    ["운수사고", ["J01"]],
    ["낙상(추락)", ["J02"]],
    ["자살(고의적 자해)", ["J06"]],
  ];
  const codes = ["0", ...CAUSES.flatMap(([, c]) => c)].join("+");
  const rows = await fetchRows(...T, { n: 1, objL: [codes, "ALL", "ALL"] });
  const y = Number(rows[0].PRD_DE);
  const GROUPS = [
    ["age_0", "0세", ["0세"]],
    ["age_1_9", "1~9세", ["1 - 4세", "5 - 9세"]],
    ["age_10_19", "10대", ["10 - 14세", "15 - 19세"]],
    ["age_20_29", "20대", ["20 - 24세", "25 - 29세"]],
    ["age_30_39", "30대", ["30 - 34세", "35 - 39세"]],
    ["age_40_49", "40대", ["40 - 44세", "45 - 49세"]],
    ["age_50_59", "50대", ["50 - 54세", "55 - 59세"]],
    ["age_60_69", "60대", ["60 - 64세", "65 - 69세"]],
    ["age_70_79", "70대", ["70 - 74세", "75 - 79세"]],
    ["age_80_plus", "80세 이상", ["80세이상"]],
  ];
  const codeOf = (r) => String(r.C1);
  const deaths = (cause, sex, ages) =>
    rows
      .filter((r) => r.ITM_ID === "T1" && codeOf(r) === cause && t(r.C2_NM) === sex && ages.includes(t(r.C3_NM)))
      .reduce((s, r) => s + num(r.DT), 0);
  for (const [sx, nm] of [["male", "남자"], ["female", "여자"]]) {
    for (const [gid, glabel, ages] of GROUPS) {
      const total = deaths("0", nm, ages);
      if (total <= 0) throw new Error(`사망자 0: ${nm} ${glabel}`);
      const vals = CAUSES.map(([label, cs]) => ({ label, n: cs.reduce((s, c) => s + deaths(c, nm, ages), 0) }));
      const listed = vals.reduce((s, v) => s + v.n, 0);
      const out = [...vals, { label: "그 밖의 원인", n: Math.max(0, total - listed) }].map((v) => ({ label: v.label, value: round((v.n / total) * 100, 1) }));
      const drift = 100 - out.reduce((s, v) => s + v.value, 0);
      out[out.length - 1].value = round(out[out.length - 1].value + drift, 1); // 반올림 오차는 마지막 칸에
      life.push({ id: `death.cause.${sx}.${gid}`, values: out, unit: "%", source: `국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (${nm} ${glabel})`, year: y, url: kosisUrl(...T), grade: "A", note: `${nm} ${glabel} 사망자 ${total.toLocaleString("ko-KR")}명의 사인별 비중. 죽는 나이가 정해지면 이 비중대로 사인을 뽑는다. 13개 주요 사인만 따로 세고 나머지는 "그 밖의 원인". 코로나19는 "그 밖의 원인"에 들어 있다.` });
    }
  }
}

// ───────── 3. 출생: 출산 순위·어머니 나이 ─────────
{
  const T = ["101", "DT_1B81A12"];
  const rows = await fetchRows(...T, { n: 1 });
  const y = Number(rows[0].PRD_DE);
  const national = rows.filter((r) => t(r.C1_NM) === "계" && t(r.C2_NM) === "계" && r.ITM_NM === "계");
  const orders = ["1아", "2아", "3아", "4아", "5아", "6아", "7아", "8아이상"];
  const n = orders.map((o) => ({ o, v: num(national.find((r) => t(r.C3_NM) === o).DT) }));
  const tot = n.reduce((s, x) => s + x.v, 0);
  const label = { "1아": "첫째", "2아": "둘째", "3아": "셋째", "4아": "넷째 이상", "5아": "넷째 이상", "6아": "넷째 이상", "7아": "넷째 이상", "8아이상": "넷째 이상" };
  const grouped = new Map();
  for (const x of n) grouped.set(label[x.o], (grouped.get(label[x.o]) ?? 0) + x.v);
  const vals = [...grouped].map(([l, v]) => ({ label: l, value: round((v / tot) * 100, 1) }));
  vals[vals.length - 1].value = round(vals[vals.length - 1].value + (100 - vals.reduce((s, v) => s + v.value, 0)), 1);
  birth.push({ id: "birth.order.dist", values: vals, unit: "%", source: "국가데이터처 인구동향조사 · 시도/성/모의 연령(5세계급)/출산순위별 출생", year: y, url: kosisUrl(...T), grade: "A", note: `태어난 아이 중 첫째·둘째·셋째·넷째 이상의 비중(출산 순위 미상 제외, ${y}년). 출생 신고서의 "위로 형제자매 수"(순위 − 1명)에 쓴다.` });

  const T2 = ["101", "DT_1B81A28"];
  const r2 = await fetchRows(...T2, { n: 1 });
  const y2 = Number(r2[0].PRD_DE);
  const SIDO = { 서울특별시: "서울", 부산광역시: "부산", 대구광역시: "대구", 인천광역시: "인천", 광주광역시: "광주", 대전광역시: "대전", 울산광역시: "울산", 세종특별자치시: "세종", 경기도: "경기", 강원특별자치도: "강원", 충청북도: "충북", 충청남도: "충남", 전북특별자치도: "전북", 전라남도: "전남", 경상북도: "경북", 경상남도: "경남", 제주특별자치도: "제주" };
  const get = (area, item) => num(r2.find((r) => t(r.C1_NM) === area && t(r.ITM_NM).includes(item)).DT);
  const ageItems = [["15-19세", "15~19세"], ["20-24세", "20~24세"], ["25-29세", "25~29세"], ["30-34세", "30~34세"], ["35-39세", "35~39세"], ["40-44세", "40~44세"], ["45-49세", "45~49세"]];
  const cnt = ageItems.map(([k, l]) => ({ l, v: get("전국", k) }));
  const sum = cnt.reduce((s, x) => s + x.v, 0);
  const av = cnt.map((x) => ({ label: x.l, value: round((x.v / sum) * 100, 1) }));
  av[av.length - 1].value = round(av[av.length - 1].value + (100 - av.reduce((s, v) => s + v.value, 0)), 1);
  const base2 = { source: "국가데이터처 인구동향조사 · 시군구/모의 평균 출산연령, 모의 연령별(5세간격) 출생", year: y2, url: kosisUrl(...T2), grade: "A" };
  birth.push({ id: "birth.mother_age.dist", values: av, unit: "%", ...base2, note: `태어난 아이의 어머니 나이(5세 구간) 비중(${y2}년). 출생 신고서의 "부모 나이"에 쓴다(아버지는 어머니보다 평균 몇 살 많게 가정 — 별도 통계 필요).` });
  birth.push({ id: "birth.mother_age.avg", value: get("전국", "모의 평균 출산 연령"), unit: "세", ...base2, note: `전국 어머니의 평균 출산 나이(합계출산율 구성으로 환산한 모의 평균, ${y2}년).` });
  const sido = Object.entries(SIDO).map(([full, s]) => ({ label: s, value: get(full, "모의 평균 출산 연령") }));
  birth.push({ id: "birth.mother_age.avg.sido", values: sido, unit: "세", ...base2, note: "시·도별 어머니의 평균 출산 나이(모의 평균). 서울이 가장 높다." });
}

for (const d of [...life, ...birth]) if (!/^[0-9]{4}$/.test(String(d.year))) throw new Error("연도 이상: " + d.id);
fs.writeFileSync(lifeFile, JSON.stringify(life, null, 2) + "\n");
fs.writeFileSync(birthFile, JSON.stringify(birth, null, 2) + "\n");
console.log("생명표·사망", life.length, "개 → ", lifeFile, "| 출생", birth.length, "개 →", birthFile);
const pick = (id) => life.find((d) => d.id === id);
console.log("기대수명 남/여", pick("life.expectancy.male").value, pick("life.expectancy.female").value, "| 40대 남성 사인:", pick("death.cause.male.age_40_49").values.slice(0, 4).map((v) => `${v.label} ${v.value}%`).join(", "));
console.log("출산 순위", birth[0].values.map((v) => `${v.label} ${v.value}%`).join(" "), "| 어머니 평균", birth.find((d) => d.id === "birth.mother_age.avg").value);
