// 이동 결정(상경·이사, 귀향·귀촌)의 목적지 후보와 선택 창을 만든다. 순수 함수 + 씨앗값 난수(fork된 줄기)만 쓴다.
// 기본 선택(남는다)은 아무 난수도 쓰지 않으므로 이 파일은 기본 인생에 영향을 주지 않는다.
import { dist } from "../engine/data";
import type { Rng } from "../engine/rng";
import type { EventOption, LifeEvent } from "./events";
import { P } from "./params";

export type MoveKind = "metro" | "bigcity" | "regional" | "home" | "rural";
export type MovePhase = "young" | "late";
export interface MoveOffer { kind: MoveKind; region: string; label: string; line: string; hint?: { text: string; id: string } }

const POP = dist("region.pop.sigungu");
const NET20_ID = "region.migration.net.age20_29.sido";
const NET20 = new Map(dist(NET20_ID).map((d) => [d.label, d.value]));
const METRO = ["서울", "경기", "인천"];
const BIG = ["부산", "대구", "광주", "대전", "울산"];
const sidoOf = (region: string) => region.split(" ")[0];
const isGun = (region: string) => region.endsWith("군");
const groupOf = (sido: string): "metro" | "bigcity" | "regional" => (METRO.includes(sido) ? "metro" : BIG.includes(sido) ? "bigcity" : "regional");
const signed = (n: number) => `${n >= 0 ? "+" : "−"}${Math.abs(n).toLocaleString("ko-KR")}명`;

/** 20대 순이동이 큰 시·도일수록 더 자주 뽑는다(게임 가정: 순이동 1만 명당 가중 ±1) */
export const netFactor = (sido: string) => Math.min(P.moveNetMax, Math.max(P.moveNetMin, 1 + (NET20.get(sido) ?? 0) / P.moveNetScale));

function pool(kind: MoveKind, region: string): { label: string; value: number }[] {
  const sido = sidoOf(region);
  if (kind === "rural") return POP.filter((d) => isGun(d.label) && d.label !== region);
  return POP.filter((d) => !isGun(d.label) && sidoOf(d.label) !== sido && groupOf(sidoOf(d.label)) === (kind === "metro" ? "metro" : kind === "bigcity" ? "bigcity" : "regional"));
}

/** 선택한 지역 유형 안에서 시·군·구를 인구 비례로 뽑는다(청년기에는 20대 순이동으로 가중) */
export function drawDestination(rng: Rng, kind: MoveKind, region: string, phase: MovePhase): string {
  const p = pool(kind, region);
  return rng.pickWeighted(p, p.map((d) => (phase === "young" && kind !== "rural" ? d.value * netFactor(sidoOf(d.label)) : d.value))).label;
}

const GO_NAME: Record<MoveKind, string> = { metro: "수도권으로", bigcity: "다른 광역시로", regional: "지방 거점 도시로", home: "고향으로", rural: "농촌으로" };
export const MEM: Record<MoveKind, string> = { metro: "상경함", bigcity: "이사함", regional: "이사함", home: "귀향함", rural: "귀촌함" };

/** 지금 사는 곳에서 고를 수 있는 이동 후보. 후보가 없으면 빈 배열(갈림길을 건너뛴다) */
export function moveOffers(phase: MovePhase, region: string, birthRegion: string, rngFor: (kind: MoveKind) => Rng): MoveOffer[] {
  const sido = sidoOf(region);
  const offers: MoveOffer[] = [];
  if (phase === "young") {
    const kinds: MoveKind[] = ["metro", "bigcity", "regional"];
    for (const kind of kinds) {
      if (kind === "metro" && METRO.includes(sido)) continue;
      const to = drawDestination(rngFor(kind), kind, region, "young");
      const n = NET20.get(sidoOf(to));
      offers.push({
        kind, region: to,
        label: `${GO_NAME[kind]} 간다(${to})`,
        line: kind === "metro" ? `${to}(으)로 올라갔습니다.` : `${to}(으)로 옮겼습니다.`,
        hint: n === undefined ? undefined : { text: `${sidoOf(to)}의 20대 순이동은 ${signed(n)}입니다(${n >= 0 ? "들어온 사람이 더 많음" : "나간 사람이 더 많음"})`, id: NET20_ID },
      });
    }
  } else {
    if (region !== birthRegion) offers.push({ kind: "home", region: birthRegion, label: `고향으로 돌아간다(${birthRegion})`, line: `고향 ${birthRegion}(으)로 돌아왔습니다.` });
    if (POP.some((d) => isGun(d.label) && d.label !== region) && !isGun(region)) {
      const to = drawDestination(rngFor("rural"), "rural", region, "late");
      offers.push({ kind: "rural", region: to, label: `농촌으로 간다(${to})`, line: `${to}(으)로 내려가 새 삶을 시작했습니다.` });
    }
  }
  return offers;
}

/** 선택 창. 0번이 지금 사는 곳에 남는 기본 선택이다. 나머지는 offers 순서대로 */
export function moveEvent(phase: MovePhase, offers: MoveOffer[], region: string): LifeEvent {
  const young = phase === "young";
  const options: EventOption[] = [
    { label: young ? `지금 사는 곳에 남는다(${region})` : `지금 사는 곳에서 계속 산다(${region})`, line: young ? "살던 곳에 남기로 했습니다." : "지금 사는 곳에서 계속 살기로 했습니다.", tone: "plain", fx: {} },
    ...offers.map((o): EventOption => ({
      label: o.label, line: o.line, tone: "plain", hint: o.hint,
      fx: young ? { skill: 2, mind: -2, bond: -4 } : { bond: -3, mind: 2 },
    })),
  ];
  const sorted = [...NET20].sort((a, b) => b[1] - a[1]);
  return {
    id: young ? "move_young" : "move_late", major: true, layer: "L3", p: 0, when: () => true, def: 0, options, tags: ["move"],
    title: young ? "어디서 시작할까요?" : "어디서 살아갈까요?",
    body: young ? "진학과 취업의 때가 왔습니다. 지금 사는 곳에 남을 수도, 일자리와 학교를 따라 떠날 수도 있습니다." : "일터에서 물러날 즈음입니다. 지금 사는 곳에 계속 살 수도, 고향이나 농촌으로 갈 수도 있습니다.",
    note: () => young
      ? { text: `2025년 20대 순이동(들어온 사람 − 나간 사람): ${sorted[0][0]} ${signed(sorted[0][1])}, ${sorted.at(-1)![0]} ${signed(sorted.at(-1)![1])}. 어디로 가든 소득·집값·출산율이 그 시·도 기준으로 바뀌는 것은 게임 가정입니다`, id: NET20_ID }
      : { text: `지금 사는 ${region}의 인구는 ${POP.find((d) => d.label === region)?.value.toLocaleString("ko-KR") ?? "?"}명입니다. 50~60대의 이동 통계는 아직 못 찾아, 이동의 결과는 게임 가정입니다`, id: "region.pop.sigungu" },
  };
}
