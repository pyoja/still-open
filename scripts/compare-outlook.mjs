// 개발 전용 대조표(2026-12-10): 우리 게임 1,500명의 결과를 1in8b.life API의 한국 전망, 저장소의 공식 통계와 나란히 찍는다.
// 게임은 이 API를 부르지 않는다. API 응답은 시뮬레이션이지 통계가 아니며, 저장소에 남기지 않는다(출력은 저장소 밖에 둔다).
// 쓰는 법: ONEIN8B_KEY=... node scripts/compare-outlook.mjs > <저장소 밖>/compare.md  (--ours 는 API를 부르지 않는다)
// 한 번 부르면 200 단위(남녀 100명씩)를 쓴다. 무료 한도는 한 번에 60, 한 달 2,000 단위.
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const N = Number(process.env.N ?? 1500); // 사인 차이가 표본 흔들림인지 볼 때 N=10000
const CALLS = [30, 30, 30, 10]; // 성별마다 부르는 수
const OURS_ONLY = process.argv.includes("--ours");
const key = process.env.ONEIN8B_KEY;
if (!OURS_ONLY && !key) throw new Error("ONEIN8B_KEY 환경 변수가 없습니다");

// 우리 게임의 사인 이름과 API 사인 코드를 같은 칸으로 묶는다
const CAUSE_GROUPS = [
  ["암", ["암"], ["can"]],
  ["심장 질환(우리는 고혈압 포함)", ["심장 질환", "고혈압성 질환"], ["ihd"]],
  ["뇌혈관 질환", ["뇌혈관 질환"], ["str"]],
  ["폐렴", ["폐렴"], ["lri"]],
  ["치매", ["알츠하이머병(치매)"], ["dem"]],
  ["당뇨", ["당뇨병"], ["dia"]],
  ["신장(우리는 비뇨생식 포함)", ["신장 및 비뇨생식 질환"], ["kid"]],
  ["만성 하기도(COPD)", ["만성 하기도 질환"], ["copd"]],
  ["간 질환", ["간 질환"], ["cir"]],
  ["감염(패혈증, 코로나 포함)", ["감염병", "패혈증", "코로나19"], ["oinf", "tb", "hiv", "diar"]],
  ["사고", ["운수사고", "낙상(추락)", "익사", "화재", "중독", "그 밖의 사고"], ["road", "fall", "drown", "fire", "inj", "od"]],
  ["그 밖(노환 포함)", null, null],
];

const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const quant = (xs, q) => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(q * xs.length))];
const share = (xs, f) => (xs.length ? xs.filter(f).length / xs.length : 0);

function summarize(lives) {
  const age = lives.map((l) => l.deathAge);
  const at40 = lives.map((l) => ({ l, r: l.rows.find((r) => r.age === 40) })).filter((x) => x.r);
  const at50 = lives.filter((l) => l.deathAge >= 50);
  const firstBirth = lives.filter((l) => l.births.length).map((l) => (l.sex === "female" ? l.births[0].motherAge : l.births[0].age));
  const firstWed = lives.filter((l) => l.marriages.length).map((l) => l.marriages[0].age);
  const out = {
    "사망 나이 평균": mean(age),
    "사망 나이 하위 10%": quant(age, 0.1),
    "사망 나이 중앙": quant(age, 0.5),
    "사망 나이 상위 10%": quant(age, 0.9),
    "65세까지 생존": share(lives, (l) => l.deathAge >= 65),
    "80세까지 생존": share(lives, (l) => l.deathAge >= 80),
    "90세까지 생존": share(lives, (l) => l.deathAge >= 90),
    "첫 결혼(만남) 나이 중앙": quant(firstWed, 0.5),
    "첫 아이 나이 중앙": quant(firstBirth, 0.5),
    "50세까지 짝을 만남(우리는 결혼만)": share(at50, (l) => l.marriages.some((m) => m.age <= 50)),
    "46세까지 아이 있음": share(lives.filter((l) => l.deathAge >= 46), (l) => l.births.some((b) => (l.sex === "female" ? b.motherAge : b.age) <= 46)),
    "40세 학력: 고졸 이하": share(at40, ({ l }) => !l.edu),
    "40세 학력: 대학(전문대 포함)": share(at40, ({ l }) => l.edu && l.edu.degree === 0),
    "40세 학력: 대학원": share(at40, ({ l }) => l.edu && l.edu.degree > 0),
    "40세에 일함": share(at40, ({ r }) => ["job", "selfemp", "leave"].includes(r.status)),
    "40세에 자기 집": share(at40, ({ r }) => r.owner),
  };
  const known = new Set(CAUSE_GROUPS.flatMap((g) => g[1] ?? []));
  for (const [name, ours] of CAUSE_GROUPS) out[`사인: ${name}`] = share(lives, (l) => (ours ? ours.includes(l.cause) : !known.has(l.cause)));
  return out;
}

// 저장소의 공식 통계로 바로 계산할 수 있는 칸: 생명표(생존, 평균)와 사망원인통계(생명표의 나이별 사망 수로 가중)
function official(dist, num, sex) {
  const qx = dist(`life.qx.${sex}`).map((d) => d.value);
  let alive = 1;
  const dx = qx.map((q, a) => { const d = a === qx.length - 1 ? alive : alive * q; alive -= d; return d; });
  const surv = (x) => dx.slice(x).reduce((a, b) => a + b, 0);
  const at = (p) => { let acc = 0; for (let a = 0; a < dx.length; a++) { acc += dx[a]; if (acc >= p) return a; } return dx.length - 1; };
  const group = (a) => (a === 0 ? "age_0" : a < 10 ? "age_1_9" : a >= 80 ? "age_80_plus" : `age_${Math.floor(a / 10)}0_${Math.floor(a / 10)}9`);
  const causes = new Map();
  dx.forEach((d, a) => {
    for (const c of dist(`death.cause.${sex}.${group(a)}`)) causes.set(c.label, (causes.get(c.label) ?? 0) + (d * c.value) / 100);
  });
  const total = [...causes.values()].reduce((a, b) => a + b, 0);
  const out = {
    "사망 나이 평균": num(`life.expectancy.${sex}`),
    "사망 나이 하위 10%": at(0.1),
    "사망 나이 중앙": at(0.5),
    "사망 나이 상위 10%": at(0.9),
    "65세까지 생존": surv(65),
    "80세까지 생존": surv(80),
    "90세까지 생존": surv(90),
  };
  const known = new Set(CAUSE_GROUPS.flatMap((g) => g[1] ?? []));
  for (const [name, ours] of CAUSE_GROUPS) {
    out[`사인: ${name}`] = [...causes].filter(([label]) => (ours ? ours.includes(label) : !known.has(label))).reduce((a, [, v]) => a + v, 0) / total;
  }
  return out;
}

// API: 평균과 비율은 인원 가중 평균, 분위수와 중앙값도 호출별 값의 가중 평균(근사)
function flatten(s) {
  const f = s.at_40;
  const out = {
    "사망 나이 평균": s.age_at_death.mean,
    "사망 나이 하위 10%": s.age_at_death.p10,
    "사망 나이 중앙": s.age_at_death.median,
    "사망 나이 상위 10%": s.age_at_death.p90,
    "65세까지 생존": s.survival["65"],
    "80세까지 생존": s.survival["80"],
    "90세까지 생존": s.survival["90"],
    "첫 결혼(만남) 나이 중앙": s.first_partner_age_median,
    "첫 아이 나이 중앙": s.first_child_age_median,
    "50세까지 짝을 만남(우리는 결혼만)": s.partnered_by_50,
    "46세까지 아이 있음": s.children_by_46,
    "40세 학력: 고졸 이하": f.education.none + f.education.primary + f.education.lower_secondary + f.education.upper_secondary,
    "40세 학력: 대학(전문대 포함)": f.education.university,
    "40세 학력: 대학원": f.education.graduate,
    "40세에 일함": f.working,
    "40세에 자기 집": f.owns_home,
  };
  const known = new Set(CAUSE_GROUPS.flatMap((g) => g[2] ?? []));
  for (const [name, , codes] of CAUSE_GROUPS) {
    out[`사인: ${name}`] = Object.entries(s.causes_of_death).filter(([c]) => (codes ? codes.includes(c) : !known.has(c))).reduce((a, [, v]) => a + v, 0);
  }
  return out;
}

async function fetchApi() {
  const parts = { male: [], female: [] };
  let meta, usage, units = 0;
  for (const n of CALLS) {
    const res = await fetch(`https://1in8b.life/api/v1/simulate?country=KOR&n=${n}`, { headers: { Authorization: `Bearer ${key}` } });
    if (!res.ok) throw new Error(`API ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const body = await res.json();
    meta = body.meta;
    usage = body.usage;
    units += body.usage.this_call;
    for (const sex of ["male", "female"]) parts[sex].push({ n: body[sex].lives, v: flatten(body[sex]) });
  }
  const merge = (list) => Object.fromEntries(Object.keys(list[0].v).map((k) => [k, list.reduce((a, p) => a + p.n * p.v[k], 0) / list.reduce((a, p) => a + p.n, 0)]));
  const lives = parts.male.reduce((a, p) => a + p.n, 0);
  return { male: merge(parts.male), female: merge(parts.female), lives, meta, usage, units };
}

const server = await createServer({ root, configFile: false, logLevel: "error", server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true }, resolve: { alias: { "@": root } } });
try {
  const { simulateLife } = await server.ssrLoadModule("/lib/life/simulate.ts");
  const { dist, num } = await server.ssrLoadModule("/lib/engine/data.ts");
  const lives = Array.from({ length: N }, (_, i) => simulateLife(i + 1));
  const api = OURS_ONLY ? null : await fetchApi();
  const isRatio = (k) => !k.includes("나이");
  const fmt = (k, v) => (v === undefined ? "" : isRatio(k) ? `${(v * 100).toFixed(1)}%` : v.toFixed(1));
  const diff = (k, a, b) => (b === undefined ? "" : isRatio(k) ? `${((a - b) * 100).toFixed(1)}%p` : (a - b).toFixed(1));
  for (const [sex, label] of [["male", "남"], ["female", "여"]]) {
    const mine = lives.filter((l) => l.sex === sex);
    const ours = summarize(mine);
    const off = official(dist, num, sex);
    console.log(`\n## ${label} (우리 ${mine.length}명${api ? `, API ${api.lives}명` : ""})\n`);
    console.log("| 칸 | 우리 게임 | API | 우리 − API | 공식(저장소) | 우리 − 공식 |");
    console.log("|---|---|---|---|---|---|");
    for (const k of Object.keys(ours)) {
      console.log(`| ${k} | ${fmt(k, ours[k])} | ${fmt(k, api?.[sex][k])} | ${diff(k, ours[k], api?.[sex][k])} | ${fmt(k, off[k])} | ${diff(k, ours[k], off[k])} |`);
    }
  }
  if (api) console.log(`\nAPI engine ${api.meta.engine}, 쓴 단위 ${api.units}, 이번 달 누적 ${api.usage.used}/${api.usage.quota} (${api.usage.month})`);
} finally {
  await server.close();
}
