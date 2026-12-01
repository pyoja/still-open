// 한마디 목록(GET)과 남기기(POST). 결말과 나이는 서버가 다시 굴려 정한다
import { connection } from "next/server";
import { checkRun } from "@/lib/server/run";
import { db, deviceKey, timed, tooFast } from "@/lib/server/db";
import { checkNote, DAILY_LIMIT } from "@/lib/voices/voices";

export async function GET() {
  await connection();
  const sql = db();
  if (!sql) return Response.json({ off: true });
  try {
    const [notes, recent, stats] = await timed(Promise.all([
      sql`select id, text, death_age as age, title from notes where not hidden order by created_at desc limit 30`,
      sql`select death_age as age, title, region from plays order by created_at desc limit 6`,
      sql`select (select count(*)::int from plays) as total, (select title from plays group by title order by count(*) desc, title limit 1) as top`,
    ]));
    return Response.json({ notes, recent, total: stats[0].total, top: stats[0].top }, { headers: { "Cache-Control": "public, s-maxage=20, stale-while-revalidate=60" } });
  } catch {
    return Response.json({ off: true });
  }
}

export async function POST(req: Request) {
  const sql = db();
  if (!sql) return Response.json({ off: true });
  if (tooFast(req)) return Response.json({ error: "busy" }, { status: 429 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const device = body && deviceKey(body.device);
  if (!body || !device) return Response.json({ error: "bad" }, { status: 400 });
  const c = checkNote(typeof body.text === "string" ? body.text : "");
  if (!c.ok) return Response.json({ error: c.code }, { status: 400 });
  const run = checkRun(body, device);
  if (!run) return Response.json({ error: "bad" }, { status: 400 });
  try {
    const [{ today, same }] = await timed(sql`select
      (select count(*)::int from notes where device = ${device} and created_at > now() - interval '1 day') as today,
      (select count(*)::int from notes where text = ${c.text} and created_at > now() - interval '7 days') as same`);
    if (today >= DAILY_LIMIT) return Response.json({ error: "limit" }, { status: 429 });
    if (same > 0) return Response.json({ error: "dup" }, { status: 409 });
    const rows = await timed(sql`insert into notes (text, seed, basis, death_age, title, region, run_key, device)
      values (${c.text}, ${run.seed}, ${run.basis}, ${run.deathAge}, ${run.title}, ${run.region}, ${run.runKey}, ${device})
      on conflict (run_key) do nothing returning id`);
    if (!rows.length) return Response.json({ error: "done" }, { status: 409 });
    await timed(sql`insert into plays (run_key, death_age, title, region) values (${run.runKey}, ${run.deathAge}, ${run.title}, ${run.region}) on conflict (run_key) do nothing`);
    return Response.json({ ok: true, id: rows[0].id });
  } catch {
    return Response.json({ error: "db" }, { status: 503 });
  }
}
