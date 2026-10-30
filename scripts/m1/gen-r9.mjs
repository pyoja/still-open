// G1 R9 지역: 시·군·구 인구와 출생. 실행: node --env-file=.env.local scripts/m1/gen-r9.mjs data/region.json
// 출생 룰렛이 쓰는 값 — 시·군·구(일반구가 있는 시는 구 단위)별 주민등록 인구와 출생아 수·합계출산율.
// 두 표의 지역 코드가 달라서(행안부 41110 / 통계청 31010) 이름 계층(시도|시|구)으로 맞춘다.
import fs from "node:fs";
import { fetchRows, num, kosisUrl } from "./lib.mjs";

const file = process.argv[2];
const SIDO = { 서울특별시: "서울", 부산광역시: "부산", 대구광역시: "대구", 인천광역시: "인천", 광주광역시: "광주", 대전광역시: "대전", 울산광역시: "울산", 세종특별자치시: "세종", 경기도: "경기", 강원특별자치도: "강원", 충청북도: "충북", 충청남도: "충남", 전북특별자치도: "전북", 전라남도: "전남", 경상북도: "경북", 경상남도: "경남", 제주특별자치도: "제주" };

/** 표의 행을 (시도 짧은 이름, 시·군·구 이름 계층) → 값 으로. 일반구가 있는 시는 구만 남긴다. */
function leaves(rows, item) {
  const R = rows.filter((r) => r.ITM_ID === item).map((r) => ({ code: String(r.C1), name: r.C1_NM.trim(), v: num(r.DT) }));
  const out = new Map();
  let sido = null;
  const kidCodes = new Set();
  const nat = R.find((r) => r.code === "00");
  for (let i = 0; i < R.length; i++) {
    const r = R[i];
    if (r.code === "00") continue;
    if (r.code.length === 2) {
      sido = SIDO[r.name];
      if (!sido) throw new Error("모르는 시도: " + r.name);
      continue;
    }
    if (r.code.length !== 5 || kidCodes.has(r.code)) continue;
    // "OO시" 아래에 "OO구"가 이어지면 구만 쓴다(수원시 → 장안구·권선구…). 군·자치구는 그대로.
    const kids = [];
    if (r.name.endsWith("시")) {
      for (let j = i + 1; j < R.length && R[j].code.length === 5 && R[j].code.slice(0, 4) === r.code.slice(0, 4) && R[j].name.endsWith("구"); j++) kids.push(R[j]);
    }
    if (kids.length > 0) {
      for (const k of kids) {
        kidCodes.add(k.code);
        if (k.v > 0) out.set(`${sido} ${r.name} ${k.name}`, k.v);
      }
    } else if (r.v > 0) {
      out.set(`${sido} ${r.name}`, r.v); // 출장소(인구 0)는 빠진다
    }
  }
  return { out, national: nat.v };
}

const POP = ["101", "DT_1B040A3"];
const BIR = ["101", "DT_1B81A23"];
const popRows = await fetchRows(...POP, { n: 1 });
const birRows = await fetchRows(...BIR, { n: 1 });
const popYear = Number(popRows[0].PRD_DE);
const birYear = Number(birRows[0].PRD_DE);
const pop = leaves(popRows, "T20");
const birth = leaves(birRows, "T1");
const tfr = leaves(birRows, "T2");

// 같은 단위끼리만 쓴다: 두 표에 모두 있는 단위
const labels = [...pop.out.keys()].filter((k) => birth.out.has(k));
const onlyPop = [...pop.out.keys()].filter((k) => !birth.out.has(k));
const onlyBir = [...birth.out.keys()].filter((k) => !pop.out.has(k));
console.log("단위", labels.length, "| 인구표에만", onlyPop.length, onlyPop.slice(0, 8), "| 출생표에만", onlyBir.length, onlyBir.slice(0, 8));
const sumPop = labels.reduce((s, k) => s + pop.out.get(k), 0);
const sumBir = labels.reduce((s, k) => s + birth.out.get(k), 0);
console.log("인구 합", sumPop, "전국", pop.national, "| 출생 합", sumBir, "전국", birth.national);

const baseP = { source: "행정안전부 주민등록인구통계 · 행정구역(시군구)별, 성별 인구수 (총인구수)", year: popYear, url: kosisUrl(...POP), grade: "A" };
const baseB = { source: "국가데이터처 인구동향조사 · 시군구/출생아수, 합계출산율", year: birYear, url: kosisUrl(...BIR), grade: "A" };
const sorted = [...labels].sort((a, b) => birth.out.get(b) - birth.out.get(a));

const out = [
  { id: "region.pop.total", value: pop.national, unit: "명", ...baseP, note: `전국 주민등록 인구(${popYear}년). 시·군·구 합과 같아야 한다.` },
  { id: "region.births.total", value: birth.national, unit: "명", ...baseB, note: `전국 출생아 수(${birYear}년, 잠정). 출생 룰렛의 "지금 태어나는 아기" 기준 합계.` },
  { id: "region.tfr.national", value: num(birRows.find((r) => String(r.C1) === "00" && r.ITM_ID === "T2").DT), unit: "명(가임여자 1명당)", ...baseB, note: `전국 합계출산율(${birYear}년).` },
  { id: "region.units.count", value: labels.length, unit: "곳", ...baseB, year: birYear, note: "출생 룰렛이 쓰는 시·군·구 단위의 수. 일반구가 있는 시(수원·성남·고양 등)는 구 단위로, 나머지는 시·군·구 단위로 센다. 두 표에 모두 있는 단위만 쓴다." },
  { id: "region.births.sigungu", values: sorted.map((k) => ({ label: k, value: birth.out.get(k) })), unit: "명", ...baseB, note: "시·군·구(일반구 포함)별 출생아 수. 출생 룰렛의 기본 확률(\"지금 태어나는 아기\")은 이 값의 비중이다. 정렬: 출생아 많은 순." },
  { id: "region.pop.sigungu", values: sorted.map((k) => ({ label: k, value: pop.out.get(k) })), unit: "명", ...baseP, note: "시·군·구(일반구 포함)별 주민등록 인구. 출생 룰렛의 \"지금 사는 사람\" 기준 확률. 출장소(인구 0)는 뺐다. 정렬은 출생아 많은 순." },
  { id: "region.tfr.sigungu", values: sorted.filter((k) => tfr.out.has(k)).map((k) => ({ label: k, value: tfr.out.get(k) })), unit: "명(가임여자 1명당)", ...baseB, note: "시·군·구별 합계출산율. 0명 단위는 빠진다. 정렬은 출생아 많은 순." },
];
for (const d of out) if (!/^[0-9]{4}$/.test(String(d.year))) throw new Error("연도 이상: " + d.id);
fs.writeFileSync(file, JSON.stringify(out, null, 2) + "\n");
console.log("쓴 항목", out.length, "→", file, "| 상위 5:", sorted.slice(0, 5).map((k) => `${k} ${birth.out.get(k)}`).join(", "));
