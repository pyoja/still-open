// 건강검진 이상 소견의 숨은 병 모델(2026-11-13, intent/realism-popup-salary.md H).
// 정밀검사를 받으면 결과가 그 자리에서 드러나고(통계 평균에 이미 들어 있으므로 사망 위험은 그대로),
// 미루거나 민간요법으로 버티면 숨은 병이 해마다 자라 사망 위험이 평균보다 더 얹힌다.
// 병의 유무는 검사 선택과 무관하게 같은 난수 줄기(health+나이)에서 뽑아, 같은 인생을 선택만 바꿔 비교할 수 있다.
// 숫자는 data/health.json(암 병기별 5년 생존율은 A등급 실제 통계, 나머지 비용·진행 속도는 D등급 가정). 이 파일의 비용 상수도 D등급 가정이다.
import { share } from "../engine/data";
import type { Rng } from "../engine/rng";
import type { Sex } from "./tables";

export type DzKind = "cancer" | "heart" | "chronic";
export type Stage = 0 | 1 | 2;
export interface Dz {
  kind: DzKind;
  /** 병 이름(암은 부위 포함, 만성질환은 병명) */
  name: string;
  stage: Stage;
  /** 진단받은 나이. null이면 아직 모르는 병 */
  dx: number | null;
  /** 미루다 늦게 진단받았는가(이때만 진단 뒤 5년간 치료 중 위험이 얹힌다) */
  late: boolean;
  /** 민간요법으로 버티는 중(몸의 신호를 덜 알아챈다) */
  folk: boolean;
}
export interface HLine { text: string; tone: "good" | "bad" | "plain"; cash?: number }
export interface HResult { lines: HLine[]; cash: number }

/** 이 사건들이 건강검진 정밀검사 갈림길이다. 선택 0 받는다, 1 민간요법(첫 안내문에만), 마지막 미룬다 */
export const CHECKUP_IDS = new Set(["checkup", "checkup_again", "checkup_last", "checkup_old", "symptom_cough", "symptom_chest"]);

const RESULT = "health.model.followup_result";
const ASSUME = "health.model.assumptions";
const A = (label: string) => share(ASSUME, label);
const STAGE_LABEL = ["국한", "국소", "원격"] as const;

const SITES: Record<Sex, [string, number][]> = {
  male: [["위", 25], ["대장", 25], ["폐", 20], ["간", 15], ["전립선", 15]],
  female: [["유방", 30], ["대장", 25], ["위", 20], ["폐", 15], ["간", 10]],
};
const CHRONIC = ["고혈압", "당뇨병", "이상지질혈증"];
const CHRONIC_CAUSE: Record<string, string> = { 고혈압: "고혈압성 질환", 당뇨병: "당뇨병", 이상지질혈증: "심장 질환" };

/** 선택 비용(만원, D등급 가정). 소득과 나이에 맞춰 달라진다: 낮은 소득은 본인부담 상한제로 덜 내고, 70대부터는 노인 의료비 지원으로 덜 낸다 */
const scale = (income: number, age: number) => (income < 200 ? 0.6 : income < 400 ? 1 : 1.3) * (age >= 65 ? 0.8 : 1);
const round5 = (n: number) => Math.round(n / 5) * 5;
const treatCost = (kind: DzKind, stage: Stage, income: number, age: number) =>
  -round5(({ cancer: [400, 900, 1800], heart: [250, 600, 1200], chronic: [30, 30, 30] }[kind][stage]) * scale(income, age));

export interface Finding { kind: DzKind | "none"; name: string; stage: Stage }
/** 이 나이에 정밀검사를 하면 나오는 결과. 선택과 무관하게 해마다 같은 줄기에서 뽑는다 */
export function drawFinding(r: Rng, age: number, sex: Sex): Finding {
  const w = [
    share(RESULT, "이상 없음"),
    share(RESULT, "만성질환"),
    share(RESULT, "암") * (age >= 60 ? 1.5 : age < 50 ? 0.6 : 1),
    share(RESULT, "심혈관 질환") * (age >= 60 ? 1.5 : age < 50 ? 0.6 : 1),
  ];
  const kinds: Finding["kind"][] = ["none", "chronic", "cancer", "heart"];
  const kind = pick(r, kinds, w);
  const stage = pick(r, [0, 1, 2] as Stage[], [70, 25, 5]);
  if (kind === "none") return { kind, name: "", stage: 0 };
  if (kind === "chronic") return { kind, name: pick(r, CHRONIC, [1, 1, 1]), stage: 0 };
  if (kind === "heart") return { kind, name: ["협심증", "심근경색 위험이 높은 협심증", "심부전"][stage], stage };
  const site = pick(r, SITES[sex].map((s) => s[0]), SITES[sex].map((s) => s[1]));
  return { kind, name: `${site}암`, stage };
}
function pick<T>(r: Rng, items: T[], w: number[]): T {
  const total = w.reduce((a, b) => a + b, 0);
  let x = r.next() * total;
  for (let i = 0; i < items.length; i++) { x -= w[i]; if (x < 0) return items[i]; }
  return items[items.length - 1];
}

const organ = (name: string) => name.replace("암", "");
function reveal(f: Pick<Finding, "kind" | "name" | "stage">, how: "test" | "symptom"): string {
  const lead = how === "symptom" ? "몸이 먼저 신호를 보냈습니다. " : "";
  if (f.kind === "chronic") return `${lead}정밀검사 끝에 ${f.name} 진단을 받았습니다. 한 번 얻으면 평생 약으로 관리하는 병이라 매달 병원에서 약을 받기로 했습니다.`;
  if (f.kind === "heart") {
    const body = [
      "심장 혈관 일부가 좁아진 초기라서 약과 생활 관리로 다스리는 길이 열려 있다는 설명이었습니다.",
      "혈관이 많이 좁아져 막히기 전에 스텐트 시술을 받아야 한다는 설명이었습니다.",
      "심장이 피를 제대로 내보내지 못하는 단계라 약과 시술을 오래 이어 가야 한다는 설명이었습니다.",
    ][f.stage];
    return `${lead}${f.name}이라는 결과가 나왔습니다. ${body}`;
  }
  const body = [
    `${organ(f.name)} 안에만 머문 초기라서 병든 부분을 수술로 떼어 내면 대부분 회복을 바라볼 수 있다는 설명이었습니다.`,
    `${organ(f.name)} 주변 조직과 림프절까지 번진 단계라 수술 뒤에 항암 치료가 이어진다는 설명이었습니다.`,
    `${organ(f.name)}을 떠나 다른 장기까지 퍼진 단계라 완치보다 병을 누르며 오래 가는 치료를 해야 한다는 설명이었습니다.`,
  ][f.stage];
  const path = "중증 등록을 하면 치료비의 대부분을 건강보험이 맡아 본인 부담이 줄어든다는 안내도 받았습니다.";
  return `${lead}${f.name} 진단을 받았습니다. ${body} ${path}`;
}
const toneOf = (f: Pick<Finding, "kind" | "stage">): HLine["tone"] => (f.kind === "chronic" || f.stage === 0 ? "plain" : "bad");

/**
 * 건강검진 이상 소견 선택 뒤. pick 0은 받는다, 그 밖은 미루거나 민간요법(folk). 새로 드러난 이야기 줄과 통장 변화를 돌려준다.
 * dz는 갱신한 상태로 돌려준다(받아서 평균 그대로 가는 경우 만성질환 약값만 남긴다).
 */
export function onCheckup(dz: Dz | null, f: Finding, pick0: boolean, folk: boolean, age: number, income: number): { dz: Dz | null } & HResult {
  if (!pick0) {
    // 미룸: 병이 있으면 숨은 상태로 둔다(이미 숨은 병이 있으면 그대로 자란다)
    if (dz) return { dz: { ...dz, folk: dz.folk || folk }, lines: [], cash: 0 };
    return { dz: f.kind === "none" ? null : { kind: f.kind, name: f.name, stage: f.stage, dx: null, late: false, folk }, lines: [], cash: 0 };
  }
  if (dz && dz.dx === null) {
    // 미뤄 둔 병을 지금 확인: 그동안 자란 병기로 진단받는다
    const cash = treatCost(dz.kind, dz.stage, income, age);
    const nd: Dz = { ...dz, dx: age, late: true };
    return { dz: nd, lines: [{ text: reveal(dz, "test"), tone: toneOf(dz), cash }], cash };
  }
  if (dz) return { dz, lines: [{ text: "정밀검사를 받았고 이미 치료 중인 병의 경과를 확인했습니다. 의사가 지금처럼 관리하면 된다고 했습니다.", tone: "plain" }], cash: 0 };
  if (f.kind === "none") return { dz: null, lines: [{ text: "정밀검사 결과 큰 문제는 없다는 말을 들었습니다. 검진센터를 나와 결과지를 가방에 접어 넣었습니다.", tone: "good" }], cash: 0 };
  const cash = treatCost(f.kind, f.stage, income, age);
  // 제때 받으면 통계 평균 그대로: 위험은 얹지 않는다. 만성질환만 약값이 이어진다
  const nd: Dz | null = f.kind === "chronic" ? { kind: "chronic", name: f.name, stage: 0, dx: age, late: false, folk: false } : null;
  return { dz: nd, lines: [{ text: reveal(f, "test"), tone: toneOf(f), cash }], cash };
}

/** 해마다: 숨은 병이 자라거나 몸이 먼저 신호를 보내 진단받는다. 만성질환은 약값이 나간다. 난수는 health+나이 줄기 하나 */
export function yearStep(dz: Dz | null, age: number, income: number, r: Rng): { dz: Dz | null } & HResult {
  if (!dz) return { dz, lines: [], cash: 0 };
  if (dz.dx !== null) {
    if (dz.kind === "chronic") {
      const cash = -round5(A("만성질환 연 약값(만원)") * scale(income, age)) || -5;
      return { dz, lines: [], cash };
    }
    return { dz, lines: [], cash: 0 };
  }
  let stage = dz.stage;
  if (dz.kind !== "chronic" && stage < 2 && r.chance(A("매해 병기 진행 확률(%)") / 100)) stage = (stage + 1) as Stage;
  const sym = (dz.kind === "chronic" ? 0.08 : 0.06 + 0.2 * stage) * (dz.folk ? 0.7 : 1);
  if (r.chance(sym)) {
    const cash = treatCost(dz.kind, stage, income, age);
    const nd: Dz = { ...dz, stage, dx: age, late: true };
    return { dz: nd, lines: [{ text: reveal({ ...dz, stage }, "symptom") + " 미뤄 둔 검사 안내문은 서랍에 그대로 있었습니다.", tone: "bad", cash }], cash };
  }
  return { dz: { ...dz, stage }, lines: [], cash: 0 };
}

const cancerH = (stage: Stage) => 1 - Math.pow(share("health.cancer.survival5y_stage", STAGE_LABEL[stage]) / 100, 1 / 5);
const heartH = (stage: Stage) => A(["심혈관 연 초과사망 초기(%)", "심혈관 연 초과사망 중기(%)", "심혈관 연 초과사망 말기(%)"][stage]) / 100;
/** 올해 통계 평균에 더 얹히는 사망 확률. 제때 받은 사람은 0, 숨은 병은 미치료 배수, 늦게 진단받은 사람은 진단 뒤 5년 */
export function excessHazard(dz: Dz | null, age: number): number {
  if (!dz) return 0;
  const base = dz.kind === "cancer" ? cancerH(dz.stage) : dz.kind === "heart" ? heartH(dz.stage) : 0;
  if (dz.dx === null) return dz.kind === "chronic" ? A("만성질환 미치료 연 초과사망(%)") / 100 : base * A("미치료 연 초과위험 배수");
  return dz.late && age - dz.dx < 5 ? base : 0;
}
/** 죽은 해에 병이 이 죽음의 주된 몫이면 사망 원인을 병으로 맞춘다. share는 얹힌 위험 / 전체 위험 */
export function causeOf(dz: Dz | null): string | null {
  if (!dz) return null;
  return dz.kind === "cancer" ? "암" : dz.kind === "heart" ? "심장 질환" : CHRONIC_CAUSE[dz.name] ?? null;
}
