// 한 인생에 붙이는 제목(결말). 위에서부터 먼저 맞는 것을 쓴다. 평가가 아니라 이 인생의 모양을 한마디로 적은 것이다.
import { num } from "../engine/data";
import type { Life } from "./simulate";

export interface LifeTitle { title: string; why: string }

const years = (l: Life, f: (r: Life["rows"][number]) => boolean) => l.rows.filter(f).length;

export function lifeTitle(l: Life): LifeTitle {
  const worked = years(l, (r) => r.status === "job" || r.status === "selfemp");
  const shop = years(l, (r) => r.status === "selfemp");
  const seeking = years(l, (r) => r.status === "seeking");
  const owned = years(l, (r) => r.owner);
  const remarried = l.marriages.some((m) => m.remarriage);
  const avgMind = l.rows.reduce((s, r) => s + r.state.mind, 0) / l.rows.length;
  const avgBond = l.rows.reduce((s, r) => s + r.state.bond, 0) / l.rows.length;

  if (l.deathAge < 20) return { title: "너무 이른 작별", why: `${l.deathAge}세에 떠났습니다. 그 나이의 죽음은 드물지만 분명히 있습니다.` };
  // 희귀 성장 결말: 작은 가게가 회사가 된 사람(게임 가정값, 1만 판 기준 1% 미만이 되게 맞춤 — params.ts shopGrowChance)
  if (l.grown) return { title: "작은 가게가 회사가 된 사람", why: `${l.grown.openAge}세에 연 작은 가게 ${l.grown.name}이(가) ${l.grown.corpAge}세에 직원을 둔 회사가 되었습니다. 드문 결말(게임 가정값)입니다.` };
  if (l.deathAge < 50) return { title: "일찍 저문 해", why: `${l.deathAge}세에 떠났습니다. 같은 해 태어난 한국인 대부분이 훨씬 더 오래 삽니다.` };
  if (worked === 0) return { title: "일하지 않은 인생", why: "한 번도 일터에 나가지 않은 채 한 평생을 보냈습니다." };
  if (shop >= 15) return { title: "내 가게의 주인", why: `자영업으로 ${shop}년을 보냈습니다.` };
  if (remarried) return { title: "두 번째 봄", why: "한 번의 끝을 지나 다시 가족을 이뤘습니다." };
  if (l.divorces.length > 0 && l.births.length > 0) return { title: "혼자 다시 선 부모", why: "이혼 뒤에도 아이를 키우며 살았습니다." };
  // 혼자 산 인생이 한 결말로 몰리지 않게 셋으로 가른다(2026-11-19 10차 8순위). 일한 해가 많으면 일로 채운 인생, 마음과 유대가 모두 받쳐 주면 혼자서도 충분했던 삶, 나머지는 아래 규칙으로 흘려보낸다.
  // 38년, 마음 58, 유대 50은 게임 가정값이다. 두 조건에 못 미치면 아래 결말들로 내려간다.
  if (l.marriages.length === 0 && l.births.length === 0) {
    if (worked >= 38) return { title: "일로 채운 인생", why: `결혼과 출산 없이 일한 해가 ${worked}년이었습니다.` };
    if (avgMind >= 58 && avgBond >= 50) return { title: "혼자서도 충분했던 삶", why: "결혼과 출산 없이 자기 방식으로 살았습니다." };
  }
  if (l.births.filter((b) => b.diedAt === undefined).length >= 3) return { title: "북적이던 집", why: `아이 ${l.births.filter((b) => b.diedAt === undefined).length}명과 함께한 인생입니다. 오늘날 한국에서는 드문 일입니다.` };
  if (l.shops.some((x) => x.closed) && shop < 15) return { title: "한 번 문을 닫은 사람", why: `가게를 열었다가 ${l.shops.filter((x) => x.closed).length}번 문을 닫았습니다. 새로 연 사업체의 5년 생존율은 ${num("survival.firm.5y")}%입니다.` };
  if (seeking >= 8) return { title: "기다림이 길었던 인생", why: `일자리를 찾는 해가 ${seeking}년이었습니다.` };
  if (l.deathAge >= 95) return { title: "백세를 바라본 사람", why: `${l.deathAge}세까지 살았습니다.` };
  if (owned >= 40) return { title: "내 집에서 오래 산 사람", why: `내 집에서 ${owned}년을 살았습니다.` };
  if (owned === 0 && l.deathAge >= 60) return { title: "평생 세입자", why: "내 집 없이 한 평생을 보냈습니다. 한국 가구의 38%가 임차로 삽니다." };
  if (avgBond >= 66) return { title: "사람 곁의 인생", why: "가족과 이웃, 친구 곁에서 보낸 해가 많았습니다." };
  if (avgMind >= 72) return { title: "마음이 편안했던 사람", why: "마음을 크게 다치지 않고 지나온 인생입니다." };
  return { title: "평범해서 특별한 한 사람", why: "통계 한가운데를 걸어온, 단 한 번뿐인 인생입니다." };
}
