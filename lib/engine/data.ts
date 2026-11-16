// data/*.json을 id로 꺼낸다. 숫자는 여기서만 읽고, 엔진 코드에 통계 숫자를 직접 적지 않는다.
import ai from "../../data/ai.json";
import birth from "../../data/birth.json";
import early from "../../data/early.json";
import edu from "../../data/edu.json";
import events from "../../data/events.json";
import family from "../../data/family.json";
import future from "../../data/future.json";
import health from "../../data/health.json";
import jobs from "../../data/jobs.json";
import life from "../../data/life.json";
import money from "../../data/money.json";
import online from "../../data/online.json";
import region from "../../data/region.json";
import region2 from "../../data/region2.json";
import school from "../../data/school.json";
import start from "../../data/start.json";
import store from "../../data/store.json";
import support from "../../data/support.json";
import survival from "../../data/survival.json";
import third from "../../data/third.json";
import work from "../../data/work.json";
import type { Datum } from "../../data/types";

const byId = new Map<string, Datum>(
  ([...ai, ...birth, ...early, ...edu, ...events, ...family, ...future, ...health, ...jobs, ...life, ...money, ...online, ...region, ...region2, ...school, ...start, ...store, ...support, ...survival, ...third, ...work] as Datum[]).map((d) => [d.id, d]),
);

function get(id: string): Datum {
  const d = byId.get(id);
  if (!d) throw new Error(`데이터 없음: ${id}`);
  return d;
}

export function num(id: string): number {
  const d = get(id);
  if (d.value === undefined) throw new Error(`값이 아니라 분포: ${id}`);
  return d.value;
}

export function dist(id: string): { label: string; value: number }[] {
  const d = get(id);
  if (!d.values) throw new Error(`분포가 아니라 값: ${id}`);
  return d.values;
}

/** 분포에서 한 칸의 값(%) */
export function share(id: string, label: string): number {
  const hit = dist(id).find((v) => v.label === label);
  if (!hit) throw new Error(`분포에 칸 없음: ${id} / ${label}`);
  return hit.value;
}

/** 화면에 붙이는 출처 한 줄용: 이름·연도·등급 */
export function cite(id: string): { source: string; year: number; grade: string } {
  const d = get(id);
  return { source: d.source, year: d.year, grade: d.grade };
}
