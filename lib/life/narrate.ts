// 엔진이 굴린 한 해를 "인생 기록" 한 줄(과 근거 자료 줄)로 바꾼다. 문장만 만들고 숫자는 data에서 읽는다.
import { dist, num } from "../engine/data";
import { bandTable } from "./tables";
import type { States } from "./events";
import type { Status, YearRow } from "./simulate";

export interface LogLine {
  age: number;
  text: string;
  tone: "good" | "bad" | "plain";
  /** 근거 자료 줄: 문장과 data id(출처·연도를 붙이는 데 쓴다) */
  note?: { text: string; id: string };
  /** 이 줄(사건)이 상태 4개에 준 변화. 화면에서 초록·빨강 칩으로 보인다 */
  fx?: Partial<States>;
  /** 통장에 준 변화(만원) */
  cash?: number;
  /** 무거운 장면 아래 작은 글씨 도움 줄 */
  help?: string;
  /** 게임 속 확률을 굴린 결과 */
  roll?: { pct: number; ok: boolean };
  /** 되돌아봄 줄의 회색 꼬리말("N세 · 지난 일") */
  back?: string;
  /** 사건 id(색 표와 분류에 쓴다). narrate가 만드는 줄은 n_로 시작 */
  id?: string;
  /** 태그(첫 태그는 영역) */
  tags?: string[];
  /** 글자 색: big 큰 좋은 일(초록 굵게) · bad 나쁜 일(빨강 굵게) · plain 보통 */
  mood?: Mood;
}

export type Mood = "big" | "bad" | "plain";

/** 이정표(개업·집·배우자)는 칩과 상관없이 큰 좋은 일 */
const MILESTONE = new Set(["partner", "house_buy", "shop_open", "shop_grow_corp", "shop_grow_end"]);
/** 큰 사건 줄(충격·행운, 가게 정리, 채무 조정)은 말투대로 칠한다 */
const BIG_EVENT = (id: string) => id.startsWith("shock_") || id === "shop_close" || id === "debt_relief";

/** 색 규칙(2026-11-05 사용자: "도배하지 마, 애매하면 색 넣지 마"). 이정표와 큰 사건, 무거운 장면만 칠한다.
 *  일상 줄과 고른 결과 줄은 보통 글씨이고, 좋고 나쁨은 칩의 ▲▼가 보인다 */
export function lineMood(st: { tone: LogLine["tone"]; id?: string; help?: string }): Mood {
  if (st.help) return "bad";
  if (st.id && MILESTONE.has(st.id)) return "big";
  if (!st.id || BIG_EVENT(st.id)) return st.tone === "good" ? "big" : st.tone === "bad" ? "bad" : "plain"; // 이정표 줄(취직, 결혼, 출생, 집, 전역, 실직, 이혼)은 id가 없다
  return "plain";
}

/** 엔진의 이야기 줄 하나를 인생 기록 줄로 바꾼다(고른 결과를 바로 보일 때도 쓴다) */
export function storyLine(age: number, st: YearRow["story"][number]): LogLine {
  return { age, text: st.text, tone: st.tone, note: st.note, fx: st.fx, cash: st.cash, help: st.help, roll: st.roll, back: st.back, id: st.id, tags: st.tags, mood: lineMood(st) };
}

/** 대학원 과정이면 "대학생(석사)", "대학생(박사)"(2026-11-18 7차 7번) */
export const statusOf = (r: { status: Status; degree?: number }) => (r.status === "college" && r.degree ? `${STATUS_NAME.college}(${r.degree === 1 ? "석사" : "박사"})` : STATUS_NAME[r.status]);
export const STATUS_NAME: Record<Status, string> = {
  baby: "아기",
  school: "학생",
  college: "대학생",
  military: "군 복무",
  job: "직장인",
  selfemp: "자영업",
  seeking: "구직 중",
  prep: "취업 준비",
  leave: "육아휴직",
  home: "전업",
  rest: "쉬는 중",
  retired: "은퇴",
};

const OWN = bandTable("money.homeownership.by_age");
const won = (man: number) => (man >= 10000 ? `${Math.floor(man / 10000)}억 ${(man % 10000).toLocaleString("ko-KR")}만 원`.replace(" 0만 원", " 원") : `${man.toLocaleString("ko-KR")}만 원`);
export const formatMan = won;
/** 이름 뒤 조사: 받침이 있으면 "이", 없으면 "가" */
const josaIGa = (name: string) => { const c = name.charCodeAt(name.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 !== 0 ? "이" : "가"; };

const hasJong = (name: string) => { const c = name.charCodeAt(name.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 !== 0; };
const givenName = (n: string) => (n.length >= 3 ? n.slice(1) : n);
/** 큰 사건 문장을 장면 몇 개 중 하나로: 난수 없이 나이와 이름 글자로 정한다(같은 인생은 늘 같은 문장) */
function scene(opts: string[], key: string): string {
  let h = 7;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 100003;
  return opts[h % opts.length];
}

export function narrate(prev: YearRow | null, row: YearRow, hadJob: boolean): LogLine[] {
  const out: LogLine[] = [];
  const add = (text: string, tone: LogLine["tone"] = "plain", note?: LogLine["note"], id?: string, tags?: string[]) => out.push({ age: row.age, text, tone, note, id, tags, mood: lineMood({ tone }) });
  const was = prev?.status ?? "baby";
  const changed = row.status !== was;
  const spN = row.spouse?.name ?? prev?.spouse?.name ?? "";
  const sp = spN ? givenName(spN) : "";
  const key = `${row.age}${row.company ?? ""}${spN}${row.kid?.name ?? ""}`;

  if (row.age === 7) add("초등학교에 입학합니다.", "plain", undefined, "n_school6", ["학업"]);
  if (row.age === 14) add("중학생이 됩니다.", "plain", undefined, "n_school13", ["학업"]);
  if (row.age === 17) add("고등학생이 됩니다.", "plain", undefined, "n_school16", ["학업"]);

  const PRE = (x: { id?: string }) => !!x.id && x.id.startsWith("bigco_");
  for (const st of row.story.filter(PRE)) { add(st.text, st.tone, st.note, st.id, st.tags); const l = out[out.length - 1]; if (st.fx) l.fx = st.fx; l.mood = lineMood(st); }
  if (changed && row.age >= 20) {
    if (row.status === "college" && !row.story.some((x) => x.id === "edu_in")) add(was === "military" ? "전역하고 학교로 돌아왔습니다." : "대학에 입학했습니다.", was === "military" ? "good" : "plain", undefined, was === "military" ? "n_discharge" : "n_college_in", ["학업"]);
    else if (row.status === "military")
      add("군에 입대했습니다.", "plain", { text: "현역 복무기간: 육군·해병대 18개월, 해군 20개월, 공군 21개월", id: "military.service_months" }, "n_military", ["일"]);
    else if (was === "military") add("전역했습니다.", "good", undefined, "n_discharge", ["일"]);
    else if (row.status === "seeking" && (was === "college" || was === "school" || was === "prep"))
      add("첫 일자리를 찾고 있습니다.", "plain", { text: `졸업 후 첫 일자리까지 평균 ${num("events.first_job.months")}개월이 걸립니다`, id: "events.first_job.months" }, "n_seek", ["일"]);
    else if (row.status === "prep" && !row.story.some((x) => x.id === "pre_mil")) add("취업을 준비합니다.", "plain", undefined, "n_prep", ["일"]);
    else if (row.status === "job" && !hadJob)
      add(`${row.story.some((x) => x.id === "bigco_fail") ? "대기업 대신 " : ""}${row.company ?? "첫 일자리"}에 들어갔습니다. 첫 월급 ${won(row.income)}.`, "good", { text: `같은 나이대 임금근로 일자리의 월 중위소득 ${won(bandTable("work.wage.median.by_age")(row.age))}`, id: "work.wage.median.by_age" }, "n_firstjob", ["일"]);
    else if (row.status === "selfemp") add("자영업을 시작합니다.", "plain", undefined, "n_selfemp", ["일"]);
    else if (row.status === "job" && was === "seeking" && row.story.some((x) => x.id === "bridge_start")) { /* 은퇴 뒤 일자리 줄이 이미 말한다 */ }
    else if (row.status === "job" && was === "seeking") add(row.company ? (row.story.some((x) => x.id === "rehire_back") ? `다니던 ${row.company}로 돌아갔습니다. 월 ${won(row.income)}.` : `면접을 몇 번 본 끝에 ${row.company}에 새로 들어갔습니다. 월 ${won(row.income)}.`) : `다시 일자리를 얻었습니다. 월 ${won(row.income)}.`, "good", undefined, "n_rehire", ["일"]);
    else if (row.status === "seeking" && row.story.some((x) => x.id === "bridge_seek")) { /* 은퇴 뒤 일을 찾는 해는 그 줄이 말한다 */ }
    else if (row.status === "seeking") add("일자리를 잃고 구직 중입니다.", "bad", { text: `이 나이대 실업률 ${bandTable("work.unemployment.by_age")(row.age)}%`, id: "work.unemployment.by_age" }, "n_jobloss", ["일"]);
    else if (row.status === "leave") add("육아휴직에 들어갑니다.", "plain", undefined, "n_leave", ["일"]);
    else if ((row.status === "home" || row.status === "rest") && !row.story.some((x) => x.id === "home_in" || x.id === "rest_in")) add(row.status === "home" ? "일을 놓고 집에서 지냅니다." : "일을 쉬고 있습니다.", "plain", { text: "2025년 40~44세 고용률은 남성 91.3%, 여성 67.2%입니다", id: "work.employment.by_sex_age" }, "n_break", ["일"]);
    else if (row.status === "retired" && prev?.story.some((x) => x.id === "bridge_seek")) { /* 이미 은퇴한 사람이 일을 찾다 그친 해. 은퇴 장면을 다시 말하지 않는다 */ }
    else if (row.status === "retired") add(scene(was === "selfemp" ? [
      "일에서 물러납니다. 가게 문을 마지막으로 내리고 간판 불을 껐습니다.",
      "일에서 물러납니다. 장부를 덮고 열쇠를 서랍에 넣고 나니 하루가 낯설게 길어졌습니다.",
      "일에서 물러납니다. 단골들이 건넨 인사를 받으며 천천히 가게를 나섰습니다.",
    ] : [
      "일에서 물러납니다. 마지막 출근길에 사무실 책상을 한 번 더 닦았습니다.",
      "일에서 물러납니다. 동료들이 건넨 작은 꽃다발을 들고 천천히 걸어 나왔습니다.",
      "일에서 물러납니다. 아침 알람을 끄고 나니 하루가 낯설게 길어졌습니다.",
    ], key + "t"), "plain", { text: "평생 가장 오래 일한 일자리를 그만둔 평균 나이 53세(55~79세 조사)", id: "work.longest_job.leave_age.avg" }, "n_retire", ["일"]);
  }
  if (row.mileFx?.retire && out.at(-1)?.id === "n_retire") out.at(-1)!.fx = row.mileFx.retire;

  for (const e of row.events) {
    if (e === "결혼") {
      add(scene(sp ? [
        `${sp}${hasJong(sp) ? "과" : "와"} 결혼했습니다. 식이 끝나고 양가 어머니가 먼저 눈시울을 붉혔습니다.`,
        `${sp}${hasJong(sp) ? "과" : "와"} 결혼식을 올렸습니다. 축의금 봉투를 세던 밤에야 실감이 났습니다.`,
        `오래 고민한 끝에 ${sp}${hasJong(sp) ? "과" : "와"} 결혼했습니다. 둘이 쓸 첫 살림이 생겼습니다.`,
      ] : [
        "결혼했습니다. 식이 끝나고 양가 어머니가 먼저 눈시울을 붉혔습니다.",
        "결혼식을 올렸습니다. 축의금 봉투를 세던 밤에야 실감이 났습니다.",
        "오래 고민한 끝에 결혼했습니다. 둘이 쓸 첫 살림이 생겼습니다.",
      ], key + "m"), "good", { text: `초혼 평균 나이 남편 ${dist("family.first_marriage_age.national")[0].value}세 · 아내 ${dist("family.first_marriage_age.national")[1].value}세`, id: "family.first_marriage_age.national" }, "n_marry", ["가족"]);
    } else if (e === "재혼") add(scene([
      `${sp ? sp + (hasJong(sp) ? "과" : "와") + " " : ""}재혼했습니다. 작은 식사 자리로 조용히 마쳤습니다.`,
      `${sp ? sp + (hasJong(sp) ? "과" : "와") + " " : ""}재혼했습니다. 혼자 지낸 집에 다시 두 사람 몫의 숟가락이 놓였습니다.`,
      `늦게 찾아온 인연과 재혼했습니다. 서로의 지난 이야기를 천천히 들어 주기로 했습니다.`,
    ], key + "r"), "good", undefined, "n_remarry", ["가족"]);
    else if (e === "이혼") add(scene([
      "이혼했습니다. 서류를 내고 나온 구청 앞에서 한참 서 있었습니다.",
      "이혼했습니다. 짐을 나누고 나니 집이 갑자기 넓어졌습니다.",
      "이혼했습니다. 오래 미룬 결정이었고, 마음은 한꺼번에 가벼워지지도 무거워지지도 않았습니다.",
    ], key + "d"), "bad", { text: `조이혼율 ${num("family.divorce.rate")}‰ — 이혼의 ${dist("family.divorce.duration.dist").find((d) => d.label === "20년 이상")!.value}%는 혼인 20년 이상`, id: "family.divorce.duration.dist" }, "n_divorce", ["가족"]);
    else if (e === "사별") add(scene(sp ? [
      `${sp}${josaIGa(sp) === "이" ? "이" : "가"} 세상을 떠났습니다. 사별의 첫 밤, 옷장에 남은 옷을 한참 쓰다듬었습니다.`,
      `${sp}${hasJong(sp) ? "과" : "와"} 사별했습니다. 장례를 치르는 동안은 정신이 없다가, 집에 돌아와서야 울었습니다.`,
      `${sp}${hasJong(sp) ? "과" : "와"} 사별했습니다. 같이 쓰던 컵이 아직 개수대에 있었습니다.`,
    ] : [
      "배우자와 사별했습니다. 장례를 치르는 동안은 정신이 없다가, 집에 돌아와서야 울었습니다.",
      "배우자와 사별했습니다. 같이 쓰던 컵이 아직 개수대에 있었습니다.",
      "배우자와 사별했습니다. 옷장에 남은 옷을 한참 쓰다듬었습니다.",
    ], key + "s"), "bad", undefined, "n_widow", ["가족"]);
    else if (e.endsWith("째 출생")) add(row.kid ? scene((() => { const o = ["첫째", "둘째", "셋째"][row.kid.order - 1] ?? `${row.kid.order}째`; const g = row.kid.sex === "male" ? "아들" : "딸"; const n = row.kid.name.slice(1); return [`${o} ${g} ${n}${josaIGa(row.kid.name)} 태어났습니다. 작은 손가락이 내 손가락을 꼭 쥐었습니다.`, `${o} ${g} ${n}${josaIGa(row.kid.name)} 태어났습니다. 밤새 잠을 설친 채 아기 얼굴만 들여다보았습니다.`, `${o} ${g} ${n}${josaIGa(row.kid.name)} 태어났습니다. 집에 아기 울음소리가 처음 울렸습니다.`]; })(), key + "k") : `${e.replace("째 출생", "")}째 아이가 태어났습니다.`, "good", { text: `합계출산율 ${num("region.tfr.national")}명 — 한 여성이 평생 낳는 아이 수(전국)`, id: "region.tfr.national" }, "n_kid", ["가족"]);
    else if (e === "집 장만") add(scene([
      "내 집을 마련했습니다. 이삿날 빈 거실에 앉아 한참 벽을 쳐다보았습니다.",
      "내 집을 마련했습니다. 계약서에 도장을 찍던 손이 살짝 떨렸습니다.",
      "내 집을 마련했습니다. 대출이 남았지만 현관 열쇠가 묵직하게 느껴졌습니다.",
    ], key + "h"), "good", { text: `이 나이대에서 집을 가진 사람은 ${OWN(row.age)}%`, id: "money.homeownership.by_age" }, "n_home", ["돈"]);
  }
  const kidLine = out.find((l) => l.id === "n_kid");
  if (row.mileFx?.kid && kidLine) kidLine.fx = row.mileFx.kid;
  for (const st of row.story.filter((x) => !PRE(x))) out.push(storyLine(row.age, st));
  return out;
}
