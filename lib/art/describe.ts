// 그림을 못 보는 사람을 위한 설명 글(대체 글). 화면의 그림은 모두 이 글을 단다.
import type { ArtPath, SceneState } from "./scenes";

const NAME: Record<ArtPath, string> = { cafe: "카페 가게 앞", chicken: "치킨집 가게 앞", bunsik: "분식집 가게 앞", academy: "동네 학원 앞", online: "스마트스토어 작업방", ai: "AI 앱 작업 책상" };

export function describeScene(path: ArtPath, s: SceneState): string {
  const shop = path !== "online" && path !== "ai";
  const parts = [s.night ? "밤" : "낮"];
  parts.push(shop ? `손님 ${["없음", "보통", "많음"][s.crowd]}` : path === "online" ? `주문 상자 ${["거의 없음", "조금", "가득"][s.crowd]}` : `화면의 그래프 ${["내려감", "보합", "오름"][s.crowd]}`);
  if (shop) parts.push(["셔터 열림", "셔터 반쯤 내림", "셔터 닫힘, 폐업"][s.shutter], `간판 ${s.lit ? "켜짐" : "꺼짐"}`);
  else parts.push(["영업 중", "창에 블라인드가 반쯤 내려옴, 어려운 때", "불이 꺼지고 화면이 꺼짐, 폐업"][s.shutter]);
  return `${NAME[path]}: ${parts.join(", ")}`;
}
