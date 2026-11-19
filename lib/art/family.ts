// 장면 선택: 나이·상태·가족 구성을 받아 "어떤 장면에 누가 나오는지"를 정한다. 순수 함수.
import type { Marital, Status } from "../life/simulate";
import { stageOf, type Outfit, type Sex, type Stage } from "./avatar";

export type SceneKind = "homeEarly" | "school" | "youth" | "work" | "family" | "elder";
export type Place = "home" | "road" | "campus" | "base" | "room" | "company" | "shop" | "yard" | "house" | "pavilion" | "care";
export type BizKind = "food" | "cafe" | "retail" | "service";
export type Role = "self" | "father" | "mother" | "sibling" | "spouse" | "child" | "grandchild";

export interface Person {
  role: Role;
  stage: Stage;
  sex: Sex;
  outfit: Outfit;
  /** 씨앗값에 더하는 값(3의 배수는 피부색을 가족과 같게, 1이 붙으면 다르게) */
  seedAdd: number;
}

export interface SceneInput {
  age: number;
  status: Status;
  marital: Marital;
  children: number;
  ownerHome: boolean;
  /** 형제자매 수 0~3 (기본 0) */
  siblings?: number;
  /** 살아 계신 부모 0~2 (기본 2) */
  parents?: number;
  /** 손주 수(기본: 60세 이상이고 자녀가 있으면 자녀 수만큼, 최대 2) */
  grandchildren?: number;
  sex?: Sex;
  /** 가게 업종(간판 그림) */
  biz?: BizKind;
  /** 지금 함께 사는 반려동물(바닥 한쪽에 작게 그린다) */
  pet?: "dog" | "cat" | "bird" | "rabbit" | "fish";
}

export interface ScenePlan {
  kind: SceneKind;
  place: Place;
  biz: BizKind;
  /** 왼쪽에서 오른쪽 순서로 그려질 인물 */
  cast: Person[];
  pet?: SceneInput["pet"];
}

const other = (s: Sex): Sex => (s === "male" ? "female" : "male");
const clampInt = (n: number | undefined, lo: number, hi: number, d: number) =>
  n === undefined || !Number.isFinite(n) ? d : Math.max(lo, Math.min(hi, Math.floor(n)));

function selfOutfit(kind: SceneKind, place: Place, age: number): Outfit {
  if (kind === "homeEarly") return age === 1 ? "hanbok" : "casual";
  if (kind === "school") return age >= 13 ? "uniform" : "casual";
  if (place === "base") return "military";
  if (place === "company") return "work";
  if (place === "shop") return "apron";
  return "casual";
}

export function pickScene(i: SceneInput): ScenePlan {
  const age = Math.max(0, Math.floor(i.age));
  const sex: Sex = i.sex ?? "male";
  const sib = clampInt(i.siblings, 0, 3, 0);
  const par = clampInt(i.parents, 0, 2, 2);
  const kids = clampInt(i.children, 0, 4, 0);
  const grand = clampInt(i.grandchildren, 0, 2, age >= 60 && kids > 0 ? Math.min(2, kids) : 0);
  const biz = i.biz ?? "food";
  const married = i.marital === "married";

  let kind: SceneKind;
  let place: Place;
  if (age <= 5) { kind = "homeEarly"; place = "home"; }
  else if (age <= 18) { kind = "school"; place = "road"; }
  else if (i.status === "retired" || age >= 65) {
    kind = "elder";
    place = age >= 82 ? "care" : !married && grand === 0 ? "pavilion" : "house";
  } else if (i.status === "military") { kind = "youth"; place = "base"; }
  else if (i.status === "college" || i.status === "school") { kind = "youth"; place = "campus"; }
  else if (i.status === "prep" || (i.status === "seeking" && age < 35 && i.marital === "single")) { kind = "youth"; place = "room"; }
  else if (i.status === "selfemp") { kind = "work"; place = "shop"; }
  else if (i.status === "job" && !married && kids === 0) { kind = "work"; place = "company"; }
  else { kind = "family"; place = "yard"; }

  const sibs = (): Person[] =>
    Array.from({ length: sib }, (_, k) => ({
      role: "sibling" as Role,
      stage: stageOf(k % 2 === 0 ? age + 3 + k : Math.max(0, age - 2 - k)),
      sex: k % 2 === 0 ? other(sex) : sex,
      outfit: "casual" as Outfit,
      seedAdd: 3 * (11 + k * 5),
    }));
  const parents = (): Person[] => {
    const l: Person[] = [];
    if (par >= 1) l.push({ role: "mother", stage: "middle", sex: "female", outfit: "casual", seedAdd: 3 * 7 });
    if (par >= 2) l.unshift({ role: "father", stage: "middle", sex: "male", outfit: "casual", seedAdd: 3 * 3 });
    return l;
  };
  const me: Person = { role: "self", stage: stageOf(age), sex, outfit: selfOutfit(kind, place, age), seedAdd: 0 };
  const spouse = (): Person[] =>
    married ? [{ role: "spouse", stage: stageOf(age), sex: other(sex), outfit: kind === "work" ? "apron" : "casual", seedAdd: 3 * 5 + 1 }] : [];
  const children = (): Person[] =>
    Array.from({ length: kids }, (_, k) => ({
      role: "child" as Role,
      stage: stageOf(Math.max(0, Math.min(30, age - 27 - k * 3))),
      sex: k % 2 === 0 ? sex : other(sex),
      outfit: "casual" as Outfit,
      seedAdd: 3 * (20 + k * 4),
    }));
  const grandkids = (): Person[] =>
    Array.from({ length: grand }, (_, k) => ({
      role: "grandchild" as Role, stage: stageOf(3 + k * 3), sex: k % 2 === 0 ? other(sex) : sex, outfit: "casual" as Outfit, seedAdd: 3 * (30 + k * 4),
    }));

  let cast: Person[];
  switch (kind) {
    case "homeEarly": {
      const [dad, mom] = [parents().find((x) => x.role === "father"), parents().find((x) => x.role === "mother")];
      cast = [...(dad ? [dad] : []), ...sibs(), me, ...(mom ? [mom] : [])];
      break;
    }
    case "school": {
      cast = [...parents(), ...sibs(), me];
      break;
    }
    case "youth": cast = [me]; break;
    case "work": cast = [me, ...(place === "shop" ? spouse() : [])]; break;
    case "family": cast = [me, ...spouse(), ...children()]; break;
    default:
      cast = place === "care" ? [me, ...grandkids().slice(0, 1)] : [me, ...spouse(), ...grandkids()];
  }
  return { kind, place, biz, cast, pet: i.pet };
}

const ROLE_KO: Record<Role, string> = { self: "나", father: "아버지", mother: "어머니", sibling: "형제자매", spouse: "배우자", child: "자녀", grandchild: "손주" };
const PLACE_KO: Record<Place, string> = {
  home: "집 안", road: "학교 가는 길", campus: "대학 캠퍼스", base: "군부대 정문", room: "원룸·고시원", company: "직장 건물 앞",
  shop: "가게 앞", yard: "집 앞", house: "노년의 집 앞", pavilion: "동네 정자", care: "요양 시설 앞",
};

/** 화면 읽기용 설명: "학교 가는 길: 나, 아버지, 어머니, 형제자매 1명" */
export function sceneLabel(plan: ScenePlan): string {
  const count = new Map<Role, number>();
  plan.cast.forEach((c) => count.set(c.role, (count.get(c.role) ?? 0) + 1));
  const parts = [...count].map(([r, n]) => (n > 1 || r === "sibling" || r === "child" || r === "grandchild" ? `${ROLE_KO[r]} ${n}명` : ROLE_KO[r]));
  return `${PLACE_KO[plan.place]}: ${parts.join(", ")}`;
}
