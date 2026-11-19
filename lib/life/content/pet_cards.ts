// 반려동물 선택 카드(2026-11-14 3차 플레이 1번): 어떤 동물을 들일지와 이름을 직접 정한다.
// 종류는 기억 태그(pet_dog 등)로 남겨, 산책 같은 줄은 개에게만, 새장 줄은 새에게만 나온다.
// 양육비와 수명은 data/third.json(pet.cost.*, pet.lifespan.*). 소동물 값은 D 등급 가정.
import { dist } from "../../engine/data";
import type { LifeEvent } from "../events";

export const PET_KINDS = ["강아지", "고양이", "앵무새", "토끼", "물고기"] as const;
export type PetKind = (typeof PET_KINDS)[number];
/** 종류 → 기억 태그 */
export const KIND_MEM: Record<PetKind, string> = { 강아지: "pet_dog", 고양이: "pet_cat", 앵무새: "pet_bird", 토끼: "pet_rabbit", 물고기: "pet_fish" };
/** 이 태그가 있으면 개가 아니다(산책 줄을 막는다) */
export const NOT_DOG = [KIND_MEM.고양이, KIND_MEM.앵무새, KIND_MEM.토끼, KIND_MEM.물고기];
/** 개와 고양이가 아니다(털, 병원 수첩, 밥그릇 줄을 막는다) */
export const NOT_DOGCAT = [KIND_MEM.앵무새, KIND_MEM.토끼, KIND_MEM.물고기];
/** 사용자가 정한 이름 다듬기: 글자와 숫자만, 여섯 글자까지. 비면 null */
export function cleanPetName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const s = raw.replace(/[^가-힣A-Za-z0-9]/g, "").slice(0, 6);
  return s.length > 0 ? s : null;
}

const SPECIES_LABEL: Record<string, PetKind> = { 개: "강아지", 고양이: "고양이", 앵무새: "앵무새", 토끼: "토끼", 물고기: "물고기" };
/** 자동으로 정할 때 쓰는 종류 비중(pet.species.share, 농림축산식품부 2025) */
export function speciesWeights(): number[] {
  const d = dist("pet.species.share");
  return PET_KINDS.map((k) => d.find((x) => SPECIES_LABEL[x.label] === k)?.value ?? 0);
}
const byKind = (id: string, k: PetKind): number => {
  const d = dist(id);
  const label = k === "강아지" ? "개" : k;
  return d.find((x) => x.label === label)?.value ?? NaN;
};
/** 월 양육비(만 원) */
export function petCostMonthly(k: PetKind): number {
  return k === "강아지" || k === "고양이" ? byKind("pet.cost.monthly", k) : byKind("pet.cost.small_monthly", k);
}
/** 평균 수명(년) */
export function petLifespan(k: PetKind): number {
  return k === "강아지" || k === "고양이" ? byKind("pet.lifespan.dog_cat", k) : byKind("pet.lifespan.small", k);
}

const HINT: Record<PetKind, string> = {
  강아지: "산책과 돌봄이 매일 필요하지만 가장 정이 깊습니다.",
  고양이: "혼자서도 잘 지내지만 병원비가 들 수 있습니다.",
  앵무새: "말을 따라 하고 오래 삽니다. 소리와 새장 청소가 일입니다.",
  토끼: "조용하지만 먹이와 잠자리를 꼼꼼히 챙겨야 합니다.",
  물고기: "부담은 가장 적지만 정을 나누는 방식이 다릅니다.",
};
const cost = (k: PetKind) => `월 약 ${petCostMonthly(k)}만 원`;
const years = (k: PetKind) => `${Math.round(petLifespan(k))}년쯤 함께`;

/** 반려동물 카드. def는 자동으로 정해졌을 때의 종류(번호), defName은 입력칸 처음 값 */
export function petEvent(age: number, def: number, defName: string, child = false): LifeEvent {
  return {
    id: "pet_plan", major: true, p: 0, when: () => true, def, layer: "L3", tags: ["가족", "반려동물"],
    title: child ? "어떤 동물을 들일까요?" : "반려동물을 들일까요?",
    body: child ? `${age}세, 가족이 반려동물을 들이기로 했습니다. 어떤 동물을 들일지 고르고 이름을 지어 주세요. 돌보는 일은 아이 혼자 못 하니 가족이 함께 맡습니다.` : `${age}세, 집에 함께 지낼 동물을 들일 수 있는 때가 왔습니다. 어떤 동물을 들일지 고르고 이름을 지어 주세요. 한번 들이면 끝까지 돌봐야 하고, 돈과 시간이 꾸준히 듭니다.`,
    nameField: { label: "이름", def: defName, max: 6 },
    options: [
      ...PET_KINDS.map((k) => ({ label: `${k}를 들인다`, line: `${k}를 들였습니다.`, tone: "good" as const, fx: { mind: 3, bond: 1 }, desc: `${cost(k)}, ${years(k)}. ${HINT[k]}` })),
      ...(child ? [] : [{ label: "지금은 아니다", line: "반려동물은 마음의 여유가 생길 때로 미루기로 했습니다.", tone: "plain" as const, fx: { mind: 1 }, desc: "책임질 여유가 생기면 다시 생각합니다." }]),
    ],
  };
}

/** 들인 줄(종류마다 3가지). {반려}와 {반려종}은 pick.ts fill이 채운다 */
export const PET_ADOPT: Record<PetKind, string[]> = {
  강아지: [
    "{반려종} {반려}(을)를 식구로 맞았습니다. 첫날 밤 낑낑대는 소리에 이불을 끌어안고 잤습니다.",
    "{반려종} {반려}(을)를 데려와 현관에 작은 밥그릇을 놓으니 집이 조금 달라 보였습니다.",
    "산책 줄을 처음 손에 쥔 날 {반려}(이)가 앞서 달려 나가 팔이 끌려갔습니다.",
  ],
  고양이: [
    "{반려종} {반려}(을)를 식구로 맞았습니다. 첫날은 소파 밑에서 나오지 않아 사료만 문 앞에 두었습니다.",
    "{반려종} {반려}(이)가 오자 집에 모래 상자와 스크래처가 들어왔습니다.",
    "{반려}(이)라고 이름 지은 {반려종}가 둘째 날 밤 이불 위로 올라와 발치에서 잤습니다.",
  ],
  앵무새: [
    "{반려종} {반려}(을)를 들여 새장을 창가에 놓았습니다. 아침마다 짧은 울음소리가 알람이 되었습니다.",
    "{반려종} {반려}(이)가 온 지 며칠 만에 현관 도어락 소리를 흉내 내 가족이 저녁 내내 그 이야기만 했습니다.",
    "{반려}(이)라고 이름 지은 {반려종}의 새장 덮개를 저녁마다 내리는 일이 하루의 끝이 되었습니다.",
  ],
  토끼: [
    "{반려종} {반려}(을)를 식구로 맞았습니다. 거실 한쪽에 울타리를 치고 건초를 쌓아 두었습니다.",
    "{반려종} {반려}(이)가 온 첫날 귀를 세운 채 방 안을 한 바퀴 돌며 냄새를 맡다 구석에서 잠들었습니다.",
    "{반려}(이)라고 이름 지은 {반려종}가 밤마다 발을 굴러 가족을 깨웠습니다.",
  ],
  물고기: [
    "{반려종} {반려}(을)를 들여 거실 선반에 어항을 놓았습니다. 물이 맑아지기를 며칠 기다렸습니다.",
    "{반려종} {반려}(이)가 어항을 헤엄치는 모습을 보며 저녁 시간이 조금 느려졌습니다.",
    "{반려}(이)라고 이름 지은 {반려종}에게 먹이를 주는 일이 하루 일과가 되었습니다.",
  ],
};

/** 떠난 줄(종류마다 3가지). 위로로 뒤집지 않고 물건 하나로 닫는다 */
export const PET_LEAVE: Record<PetKind, string[]> = {
  강아지: [
    "{반려}(이)가 새벽에 숨을 거두어 동물병원 수건에 싸서 안고 돌아왔습니다. 밥그릇에는 어제 사료가 그대로 남아 있었습니다.",
    "{반려}를 보낸 날 수의사가 털을 한 줌 잘라 작은 봉투에 담아 주었습니다.",
    "{반려}(이)가 떠난 아침에도 알람은 같은 시각에 울렸고 현관에는 목줄이 걸려 있었습니다.",
  ],
  고양이: [
    "{반려}(이)가 늘 앉던 창가 자리에서 조용히 숨을 거두었습니다. 방석에는 아직 털이 붙어 있습니다.",
    "{반려}를 보낸 날 수의사가 발자국을 찍은 종이 한 장을 건네주었습니다.",
    "{반려}(이)가 떠난 뒤에도 한동안 밤마다 문 앞에서 발소리를 기다렸습니다.",
  ],
  앵무새: [
    "{반려}(이)가 새벽에 말없이 횃대에서 내려와 숨을 거두었습니다. 새장 덮개를 그날 저녁까지 올리지 못했습니다.",
    "{반려}(이)가 흉내 내던 현관 소리가 사라진 집에서 새장을 닦아 치웠습니다.",
    "{반려}를 보낸 날 깃털 한 장을 책 사이에 끼워 두었습니다.",
  ],
  토끼: [
    "{반려}(이)가 건초 위에서 조용히 숨을 거두었습니다. 울타리 안에는 먹다 만 풀이 남아 있었습니다.",
    "{반려}를 보낸 날 밤에는 발을 구르는 소리가 나지 않아 집이 유난히 조용했습니다.",
    "{반려}(이)가 쓰던 작은 밥그릇을 닦아 서랍 안쪽에 넣었습니다.",
  ],
  물고기: [
    "{반려}(이)가 어느 아침 수면 가까이 떠 있었습니다. 어항 불은 한동안 끄지 못했습니다.",
    "{반려}(이)가 떠난 어항의 물을 갈아 주고 수초 사이 빈 자리를 들여다보았습니다.",
    "{반려}를 보낸 뒤 먹이 통은 선반 위에 그대로 놓여 있습니다.",
  ],
};
