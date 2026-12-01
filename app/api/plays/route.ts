// 끝난 인생 한 판 기록(나이, 결말, 지역만). 커스텀 판은 화면이 보내지 않는다
import { checkRun } from "@/lib/server/run";
import { db, deviceKey, timed, tooFast } from "@/lib/server/db";

export async function POST(req: Request) {
  const sql = db();
  if (!sql) return Response.json({ off: true });
  if (tooFast(req, 30)) return Response.json({ error: "busy" }, { status: 429 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const device = body && deviceKey(body.device);
  const run = body && device ? checkRun(body, device) : null;
  if (!run) return Response.json({ error: "bad" }, { status: 400 });
  try {
    await timed(sql`insert into plays (run_key, death_age, title, region) values (${run.runKey}, ${run.deathAge}, ${run.title}, ${run.region}) on conflict (run_key) do nothing`);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "db" }, { status: 503 });
  }
}
