// R12 (3차 플레이): 사인별 사망 구성에서 "그 밖의 원인"을 구체적인 사인으로 쪼갠다. 게임 안에서 자살과 타살은 다루지 않기로 해(2026-11-14 사용자 결정) 두 사인의 사망자를 분모에서 빼고 비중을 다시 계산한다.
// 실행: node --env-file=.env.local scripts/m1/gen-r12.mjs data/life.json  (death.cause.* 24개만 바꾸고 나머지는 그대로 둔다)
import fs from "node:fs";
import { fetchRows, num, kosisUrl, round } from "./lib.mjs";

const [lifeFile] = process.argv.slice(2);
const life = JSON.parse(fs.readFileSync(lifeFile, "utf8"));
const t = (s) => String(s).trim();
const T = ["101", "DT_1B34E01"];

// [표시 이름, 더할 코드, 뺄 코드]. 앞 12개는 기존 이름 그대로(health.ts 등이 쓴다).
const CAUSES = [
  ["암", ["200"], []],
  ["심장 질환", ["903", "904"], []],
  ["뇌혈관 질환", ["905"], []],
  ["폐렴", ["A02"], []],
  ["당뇨병", ["401"], []],
  ["알츠하이머병(치매)", ["602"], []],
  ["간 질환", ["B02"], []],
  ["만성 하기도 질환", ["A04"], []],
  ["고혈압성 질환", ["902"], []],
  ["패혈증", ["111"], []],
  ["운수사고", ["J01"], []],
  ["낙상(추락)", ["J02"], []],
  // 아래는 예전 "그 밖의 원인"을 쪼갠 것
  ["코로나19", ["125"], []],
  ["감염병", ["1"], ["111", "125"]],
  ["그 밖의 종양", ["2"], ["200"]],
  ["혈액 질환", ["3"], []],
  ["대사 질환", ["4"], ["401"]],
  ["정신 및 행동 장애", ["5"], []],
  ["신경계 질환", ["6"], ["602"]],
  ["순환계 질환", ["9"], ["902", "903", "904", "905"]],
  ["호흡기 질환", ["A"], ["A02", "A04"]],
  ["소화기 질환", ["B"], ["B02"]],
  ["신장 및 비뇨생식 질환", ["E"], []],
  ["피부 및 근골격 질환", ["C", "D"], []],
  ["임신과 출산의 합병증", ["F"], []],
  ["출생 전후기 질환", ["G"], []],
  ["선천 기형", ["H"], []],
  ["원인 미상의 증상", ["I"], []], // 70세 이상이면 "노환"으로 바꿔 부른다
  ["익사", ["J03"], []],
  ["화재", ["J04"], []],
  ["중독", ["J05"], []],
  ["그 밖의 사고", ["J08"], []],
];
const codes = ["0", ...new Set(CAUSES.flatMap(([, a, b]) => [...a, ...b]))].join("+");
const rows = await fetchRows(...T, { n: 1, objL: [codes, "ALL", "ALL"] });
const y = Number(rows[0].PRD_DE);
const GROUPS = [
  ["age_0", "0세", ["0세"]], ["age_1_9", "1~9세", ["1 - 4세", "5 - 9세"]], ["age_10_19", "10대", ["10 - 14세", "15 - 19세"]],
  ["age_20_29", "20대", ["20 - 24세", "25 - 29세"]], ["age_30_39", "30대", ["30 - 34세", "35 - 39세"]], ["age_40_49", "40대", ["40 - 44세", "45 - 49세"]],
  ["age_50_59", "50대", ["50 - 54세", "55 - 59세"]], ["age_60_69", "60대", ["60 - 64세", "65 - 69세"]], ["age_70_79", "70대", ["70 - 74세", "75 - 79세"]],
  ["age_80_84", "80~84세", ["80 - 84세"]], ["age_85_89", "85~89세", ["85 - 89세"]], ["age_90_plus", "90세 이상", ["90세이상"]],
];
const deaths = (cause, sex, ages) => rows.filter((r) => r.ITM_ID === "T1" && String(r.C1) === cause && t(r.C2_NM) === sex && ages.includes(t(r.C3_NM))).reduce((s, r) => s + num(r.DT), 0);

const out = new Map();
for (const [sx, nm] of [["male", "남자"], ["female", "여자"]]) {
  for (const [gid, glabel, ages] of GROUPS) {
    const total = deaths("0", nm, ages);
    if (total <= 0) throw new Error(`사망자 0: ${nm} ${glabel}`);
    const vals = CAUSES.map(([label, plus, minus]) => {
      const n = plus.reduce((s, c) => s + deaths(c, nm, ages), 0) - minus.reduce((s, c) => s + deaths(c, nm, ages), 0);
      return { label: label === "원인 미상의 증상" && ["age_70_79", "age_80_84", "age_85_89", "age_90_plus"].includes(gid) ? "노환" : label, n: Math.max(0, n) };
    });
    const sum = vals.reduce((s, v) => s + v.n, 0);
    const values = vals.map((v) => ({ label: v.label, value: round((v.n / sum) * 100, 2) }));
    const drift = round(100 - values.reduce((s, v) => s + v.value, 0), 2);
    const big = values.reduce((a, b) => (b.value > a.value ? b : a));
    big.value = round(big.value + drift, 2);
    out.set(`death.cause.${sx}.${gid}`, { id: `death.cause.${sx}.${gid}`, values, unit: "%", source: `국가데이터처 사망원인통계 · 사망원인(104항목)/성/연령(5세)별 사망자수 (${nm} ${glabel})`, year: y, url: kosisUrl(...T), grade: "A", note: `${nm} ${glabel} 사망자 ${total.toLocaleString("ko-KR")}명 가운데 게임에서 다루는 사인만(자살과 타살 사망자는 게임 안에서 다루지 않기로 해 뺀 뒤 비중을 다시 계산) 구한 사인별 비중. 104항목 분류를 큰 갈래로 묶어 "그 밖의 원인" 없이 모든 사망에 구체적인 이름을 붙인다. 죽는 나이가 정해지면 이 비중대로 사인을 뽑는다.` });
  }
}
// death.cause.* 전체를 새 연령 묶음으로 갈아 끼운다(첫 자리에 순서대로)
const at = life.findIndex((d) => d.id.startsWith("death.cause."));
const next = life.filter((d) => !d.id.startsWith("death.cause."));
next.splice(at, 0, ...out.values());
if (at < 0 || out.size !== 24) throw new Error("사인 개수 " + out.size);
fs.writeFileSync(lifeFile, JSON.stringify(next, null, 2) + "\n");
const s = out.get("death.cause.male.age_20_29").values.filter((v) => v.value >= 2).map((v) => `${v.label} ${v.value}%`).join(", ");
console.log(`사인 24개 갱신(${y}년). 남자 20대:`, s);
