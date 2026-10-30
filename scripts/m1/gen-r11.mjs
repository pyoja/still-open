// G1 R11: 학교·사교육·군 복무. 실행: node --env-file=.env.local scripts/m1/gen-r11.mjs data/school.json
import fs from "node:fs";
import { fetchRows, num, kosisUrl, round } from "./lib.mjs";

const file = process.argv[2];
const out = [];
const t = (s) => String(s).replace(/\s+/g, " ").trim();
const clean = (s) => t(s).replace(/^[-·\s]+/, "").replace(/\s*~\s*/g, "~").replace(/\s+/g, "").replace("미만", " 미만").replace("이상", " 이상");
const SCH = ["초등학교", "중학교", "고등학교"];

async function load(tbl, n = 1) {
  const T = ["101", tbl];
  const rows = await fetchRows(...T, { n });
  return { T, rows, year: Number(rows[0].PRD_DE) };
}
const cell = (rows, measure, item) => {
  const r = rows.find((x) => t(x.C1_NM).startsWith(measure) && t(x.ITM_NM) === item);
  if (!r) throw new Error(`없음: ${measure}/${item}`);
  return num(r.DT);
};

// ───────── 1. 학교급별 사교육 참여율·월평균 사교육비 ─────────
{
  const { T, rows, year } = await load("DT_1PE301");
  const src = "국가데이터처 사교육비조사 · 학교급별 사교육 참여율";
  out.push({ id: "school.tutoring.participation", values: SCH.map((s) => ({ label: s, value: round(cell(rows, "사교육 참여", s), 1) })), unit: "%(참여율)", source: src, year, url: kosisUrl(...T), grade: "A", note: "초·중·고 학생 가운데 사교육을 받은 학생의 비율(분포 합이 아니라 학교급별 각각의 비율)." });
  out.push({ id: "school.tutoring.participation.avg", value: round(cell(rows, "사교육 참여", "평 균"), 1), unit: "%", source: src, year, url: kosisUrl(...T), grade: "A", note: "초·중·고 전체 학생의 사교육 참여율." });
}
{
  const { T, rows, year } = await load("DT_1PE201");
  const src = "국가데이터처 사교육비조사 · 학교급별 학생 1인당 월평균 사교육비";
  out.push({ id: "school.tutoring.monthly_cost", values: SCH.map((s) => ({ label: s, value: round(cell(rows, "사교육비", s), 1) })), unit: "만원", source: src, year, url: kosisUrl(...T), grade: "A", note: "참여하지 않은 학생까지 포함한 학생 1인당 월평균 사교육비(전체 학생 기준)." });
  out.push({ id: "school.tutoring.monthly_cost.avg", value: round(cell(rows, "사교육비", "평 균"), 1), unit: "만원", source: src, year, url: kosisUrl(...T), grade: "A", note: "초·중·고 전체 학생 1인당 월평균 사교육비." });
}

// ───────── 2. 가구 월소득별 사교육 ─────────
{
  const { T, rows, year } = await load("DT_1PE209");
  const items = [...new Set(rows.map((r) => t(r.ITM_NM)))];
  const norm = (i) => t(i).replace(/^[-·\s]+/, "").replace(/\s+/g, "");
  // 서로 겹치지 않는 8개 구간(300만 원 미만은 합산 칸 하나로, 800만 원 이상은 800~1000과 1000 이상으로)
  const keep = ["300만원미만", "300~400만원미만", "400~500만원미만", "500~600만원미만", "600~700만원미만", "700~800만원미만", "800~1000만원미만", "1000만원이상"];
  const chosen = keep.map((k) => items.find((i) => norm(i) === k));
  if (chosen.some((c) => !c)) throw new Error("소득 구간 못 찾음: " + keep.filter((k, i) => !chosen[i]).join(","));
  const label = (i) => {
    const n = norm(i);
    if (n === "300만원미만") return "300만 원 미만";
    if (n === "1000만원이상") return "1,000만 원 이상";
    const m = /^(\d+)~(\d+)만원미만$/.exec(n);
    return m ? `${Number(m[1]).toLocaleString("ko-KR")}~${Number(m[2]).toLocaleString("ko-KR")}만 원` : n;
  };
  const dist = chosen.map((i) => ({ label: label(i), n: cell(rows, "대상분포", t(i)) }));
  const tot = dist.reduce((s, d) => s + d.n, 0);
  const share = dist.map((d) => ({ label: d.label, value: round((d.n / tot) * 100, 1) }));
  share[share.length - 1].value = round(share[share.length - 1].value + (100 - share.reduce((s, v) => s + v.value, 0)), 1);
  const base = { source: "국가데이터처 사교육비조사 · 가구의 월평균 소득별 학생 1인당 월평균 사교육비", year, url: kosisUrl(...T), grade: "A" };
  out.push({ id: "school.household_income.dist", values: share, unit: "%", ...base, note: "초·중·고 학생이 속한 가구의 월평균 소득 구간별 비중(학생 기준). 가정 형편에 따른 학교생활을 가르는 데 쓴다." });
  out.push({ id: "school.tutoring.monthly_cost.by_income", values: chosen.map((i) => ({ label: label(i), value: round(cell(rows, "사교육비", t(i)), 1) })), unit: "만원", ...base, note: "가구 월소득 구간별 학생 1인당 월평균 사교육비. 소득이 높을수록 크게 늘어난다." });
}

// ───────── 3. 지역 유형별 사교육 ─────────
{
  const { T, rows, year } = await load("DT_1PE202");
  const areas = ["서 울", "광역시", "중소도시", "읍면지역"];
  const lab = { "서 울": "서울", 광역시: "광역시", 중소도시: "중소도시", 읍면지역: "읍·면 지역" };
  const base = { source: "국가데이터처 사교육비조사 · 지역별 학생 1인당 월평균 사교육비", year, url: kosisUrl(...T), grade: "A" };
  out.push({ id: "school.tutoring.monthly_cost.by_area", values: areas.map((a) => ({ label: lab[a], value: round(cell(rows, "사교육비", a), 1) })), unit: "만원", ...base, note: "서울·광역시·중소도시·읍면 지역별 학생 1인당 월평균 사교육비. 출생 지역 유형에 따라 학원비 부담이 달라진다." });
}

// ───────── 4. 군 복무: 병무청 ─────────
{
  const T = ["144", "TX_14401_A058"];
  const rows = await fetchRows(...T, { n: 1 });
  const year = Number(rows[0].PRD_DE);
  const g = (grade, item) => num(rows.find((r) => t(r.C1_NM) === grade && t(r.ITM_NM) === item).DT);
  const base = { source: "병무청 병무통계 · 현역병 입영현황 - 신체등급별", year, url: kosisUrl(...T), grade: "A" };
  out.push({ id: "military.active_enlistees", value: g("계", "인원수"), unit: "명", ...base, note: `${year}년 한 해 현역병으로 입영한 사람 수(전체).` });
  out.push({ id: "military.enlistee_grade.dist", values: ["1급", "2급", "3급", "4급"].map((x) => ({ label: x, value: g(x, "비율") })), unit: "%", ...base, note: "현역병 입영자의 신체등급 비중(1~3급이 현역, 4급은 보충역 판정이 번복된 예외). 입영 결정의 건강 상태 칸에 쓴다." });
}
out.push({
  id: "military.service_months",
  values: [{ label: "육군·해병대", value: 18 }, { label: "해군", value: 20 }, { label: "공군", value: 21 }],
  unit: "개월",
  source: "병무청 병역이행안내 · 현역병 복무기간 (mma.go.kr 공식 안내 페이지를 2026-10-30에 직접 확인)",
  year: 2026,
  url: "https://www.mma.go.kr/contents.do?mc=usr0000041",
  grade: "A",
  note: "현역병 복무기간. 기준 연도는 확인한 해(2026). 2018년 국방개혁 2.0으로 단축된 뒤의 값. 사회복무요원은 같은 페이지에 21개월로 안내돼 있다.",
});
out.push({
  id: "military.service_months.social_service",
  value: 21,
  unit: "개월",
  source: "병무청 병역이행안내 · 사회복무요원 복무기간 (mma.go.kr, 2026-10-30 확인)",
  year: 2026,
  url: "https://www.mma.go.kr/contents.do?mc=usr0000041",
  grade: "A",
  note: "일부 기사는 2026년부터 20개월로 줄었다고 하나 병무청 페이지에서는 21개월로 확인했다(기준 확인 필요).",
});

// ───────── 5. 학교폭력(교육부 2025년 1차 실태조사, 기사로 확인) ─────────
out.push({
  id: "school.violence.victim_rate",
  values: [{ label: "초등학교", value: 5.0 }, { label: "중학교", value: 2.1 }, { label: "고등학교", value: 0.7 }],
  unit: "%(피해응답률)",
  source: "교육부 2025년 1차 학교폭력 실태조사(전수조사) 결과 — 한국경제·티에프뉴스 등 보도 인용",
  year: 2025,
  url: "https://www.hankyung.com/article/2025091668567",
  grade: "C",
  note: "초4~고3 재학생 대상 설문에서 \"피해를 경험했다\"고 답한 비율(공식 인정 사건의 비율이 아님). 전체 2.5%, 역대 최고(2024년 2.1%). 원자료(교육부 보도자료) 확인은 후속 보강.",
});
out.push({ id: "school.violence.victim_rate.all", value: 2.5, unit: "%", source: "교육부 2025년 1차 학교폭력 실태조사(전수조사) 결과 — 한국경제 보도 인용", year: 2025, url: "https://www.hankyung.com/article/2025091668567", grade: "C", note: "전체 피해응답률 2.5%(2024년 2.1%, 2019년 1.6%, 2020년 0.9%)." });

for (const d of out) if (!/^[0-9]{4}$/.test(String(d.year))) throw new Error("연도 이상: " + d.id);
fs.writeFileSync(file, JSON.stringify(out, null, 2) + "\n");
console.log("쓴 항목", out.length, "→", file);
for (const d of out) console.log(d.id, d.year, d.grade, d.values ? d.values.map((v) => `${v.label} ${v.value}`).join(", ") : d.value);
