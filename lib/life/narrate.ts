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
  /** 글자 색: big 큰 좋은 일(초록 굵게) · bad 나쁜 일(빨강 굵게) · plain 보통 */
  mood?: Mood;
}

export type Mood = "big" | "bad" | "plain";

/** 이정표(개업·집·배우자)는 칩과 상관없이 큰 좋은 일 */
const MILESTONE = new Set(["partner", "house_buy", "shop_open"]);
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
  return { age, text: st.text, tone: st.tone, note: st.note, fx: st.fx, cash: st.cash, help: st.help, roll: st.roll, back: st.back, mood: lineMood(st) };
}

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
  retired: "은퇴",
};

const OWN = bandTable("money.homeownership.by_age");
const won = (man: number) => (man >= 10000 ? `${Math.floor(man / 10000)}억 ${(man % 10000).toLocaleString("ko-KR")}만 원`.replace(" 0만 원", " 원") : `${man.toLocaleString("ko-KR")}만 원`);
export const formatMan = won;
/** 이름 뒤 조사: 받침이 있으면 "이", 없으면 "가" */
const josaIGa = (name: string) => { const c = name.charCodeAt(name.length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 !== 0 ? "이" : "가"; };

export function narrate(prev: YearRow | null, row: YearRow, hadJob: boolean): LogLine[] {
  const out: LogLine[] = [];
  const add = (text: string, tone: LogLine["tone"] = "plain", note?: LogLine["note"]) => out.push({ age: row.age, text, tone, note, mood: lineMood({ tone }) });
  const was = prev?.status ?? "baby";
  const changed = row.status !== was;

  if (row.age === 6) add("초등학교에 입학합니다.");
  if (row.age === 13) add("중학생이 됩니다.");
  if (row.age === 16) add("고등학생이 됩니다.");

  const PRE = (x: { id?: string }) => !!x.id && x.id.startsWith("bigco_");
  for (const st of row.story.filter(PRE)) { add(st.text, st.tone, st.note); const l = out[out.length - 1]; if (st.fx) l.fx = st.fx; l.mood = lineMood(st); }
  if (changed && row.age >= 19) {
<<<<<<< HEAD
    if (row.status === "college") add(was === "military" ? "전역하고 학교로 돌아왔습니다." : "대학에 입학했습니다.", was === "military" ? "good" : "plain");
=======
    if (row.status === "college") { if (!row.story.some((x) => x.id === "edu_in")) add("대학에 입학했습니다."); }
>>>>>>> worktree-agent-a77f9368beb5cfb02
    else if (row.status === "military")
      add("군에 입대했습니다.", "plain", { text: "현역 복무기간: 육군·해병대 18개월, 해군 20개월, 공군 21개월", id: "military.service_months" });
    else if (was === "military") add("전역했습니다.", "good");
    else if (row.status === "seeking" && (was === "college" || was === "school" || was === "prep"))
      add("첫 일자리를 찾고 있습니다.", "plain", { text: `졸업 후 첫 일자리까지 평균 ${num("events.first_job.months")}개월이 걸립니다`, id: "events.first_job.months" });
    else if (row.status === "prep" && !row.story.some((x) => x.id === "pre_mil")) add("취업을 준비합니다.");
    else if (row.status === "job" && !hadJob)
      add(`${row.story.some((x) => x.id === "bigco_fail" || x.id === "bigco_closed") ? "대기업 대신 " : ""}${row.company ?? "첫 일자리"}에 들어갔습니다. 첫 월급 ${won(row.income)}.`, "good", { text: `같은 나이대 임금근로 일자리의 월 중위소득 ${won(bandTable("work.wage.median.by_age")(row.age))}`, id: "work.wage.median.by_age" });
    else if (row.status === "selfemp") add("자영업을 시작합니다.");
    else if (row.status === "job" && was === "seeking") add(`다시 일자리를 얻었습니다. 월 ${won(row.income)}.`, "good");
    else if (row.status === "seeking") add("일자리를 잃고 구직 중입니다.", "bad", { text: `이 나이대 실업률 ${bandTable("work.unemployment.by_age")(row.age)}%`, id: "work.unemployment.by_age" });
    else if (row.status === "leave") add("육아휴직에 들어갑니다.");
    else if (row.status === "retired") add("일에서 물러납니다.", "plain", { text: "평생 가장 오래 일한 일자리를 그만둔 평균 나이 53세(55~79세 조사)", id: "work.longest_job.leave_age.avg" });
  }

  for (const e of row.events) {
    if (e === "결혼") {
      add("결혼했습니다.", "good", { text: `초혼 평균 나이 남편 ${dist("family.first_marriage_age.national")[0].value}세 · 아내 ${dist("family.first_marriage_age.national")[1].value}세`, id: "family.first_marriage_age.national" });
    } else if (e === "재혼") add("재혼했습니다.", "good");
    else if (e === "이혼") add("이혼했습니다.", "bad", { text: `조이혼율 ${num("family.divorce.rate")}‰ — 이혼의 ${dist("family.divorce.duration.dist").find((d) => d.label === "20년 이상")!.value}%는 혼인 20년 이상`, id: "family.divorce.duration.dist" });
    else if (e === "사별") add("배우자와 사별했습니다.", "bad");
    else if (e.endsWith("째 출생")) add(row.kid ? `${["첫째", "둘째", "셋째"][row.kid.order - 1] ?? `${row.kid.order}째`} ${row.kid.sex === "male" ? "아들" : "딸"} ${row.kid.name.slice(1)}${josaIGa(row.kid.name)} 태어났습니다.` : `${e.replace("째 출생", "")}째 아이가 태어났습니다.`, "good", { text: `합계출산율 ${num("region.tfr.national")}명 — 한 여성이 평생 낳는 아이 수(전국)`, id: "region.tfr.national" });
    else if (e === "집 장만") add("내 집을 마련했습니다.", "good", { text: `이 나이대에서 집을 가진 사람은 ${OWN(row.age)}%`, id: "money.homeownership.by_age" });
  }
  for (const st of row.story.filter((x) => !PRE(x))) out.push(storyLine(row.age, st));
  return out;
}
