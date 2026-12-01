// 서버 전용 DB 연결(2026-12-01). app/api의 경로 처리기만 이 파일을 가져온다(components에서는 eslint가 막는다).
// DATABASE_URL은 Supabase 트랜잭션 풀러(6543)라 prepared statement를 끈다. 값이 없으면 한마디와 플레이 수는 꺼진다.
import { createHash } from "node:crypto";
import postgres from "postgres";

let client: postgres.Sql | null = null;

export function db(): postgres.Sql | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  client ??= postgres(url, { prepare: false, max: 1, ssl: "require", idle_timeout: 20, connect_timeout: 5 });
  return client;
}

/** DB 일을 ms 안에 못 끝내면 연결을 버리고 실패로 돌린다. 연결이 하나뿐이라 한 번 멈추면 뒤 요청이 모두 멈추기 때문(2026-12-01 로컬에서 겪음) */
export async function timed<T>(work: Promise<T>, ms = 8000): Promise<T> {
  let t: ReturnType<typeof setTimeout> | undefined;
  const stop = new Promise<never>((_, no) => { t = setTimeout(() => no(new Error("db timeout")), ms); });
  try {
    return await Promise.race([work, stop]);
  } catch (e) {
    if ((e as Error).message === "db timeout" && client) { const c = client; client = null; void c.end({ timeout: 0 }); }
    throw e;
  } finally {
    clearTimeout(t);
  }
}

export const sha = (s: string) => createHash("sha256").update(s).digest("hex");

/** 기기 표시(브라우저가 만든 무작위 값)는 그대로 두지 않고 해시로만 남긴다 */
export const deviceKey = (d: unknown) => (typeof d === "string" && /^[0-9a-f-]{36}$/.test(d) ? sha(`bik|${d}`).slice(0, 32) : null);

// IP는 저장하지 않고 이 함수 인스턴스의 메모리에서만 짧게 센다
const hits = new Map<string, number[]>();
export function tooFast(req: Request, max = 12, windowMs = 10 * 60_000): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}
