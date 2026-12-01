// 브라우저가 보낸 씨앗과 답을 서버가 다시 굴려 결말을 직접 낸다(lib/life/replay.ts)
import { lifeTitle } from "@/lib/life/ending";
import { parseReplay, replayLife } from "@/lib/life/replay";
import { sha } from "./db";

export interface CheckedRun { seed: number; basis: "births" | "pop"; deathAge: number; title: string; region: string; runKey: string }

export function checkRun(body: Record<string, unknown>, device: string): CheckedRun | null {
  const { seed, basis } = body;
  if (!Number.isSafeInteger(seed) || (seed as number) < 0) return null;
  if (basis !== "births" && basis !== "pop") return null;
  const r = parseReplay(body.replay);
  if (!r) return null;
  const life = replayLife(seed as number, basis, r);
  if (!life) return null;
  return { seed: seed as number, basis, deathAge: life.deathAge, title: lifeTitle(life).title, region: life.region, runKey: sha(`${seed}|${basis}|${JSON.stringify(r)}|${device}`) };
}
