// 한마디 신고. 기기 하나는 한 글에 한 번만 셀 수 있고, 서로 다른 기기 신고가 HIDE_AT번 모이면 숨긴다
import { db, deviceKey, timed, tooFast } from "@/lib/server/db";
import { HIDE_AT } from "@/lib/voices/voices";

export async function POST(req: Request) {
  const sql = db();
  if (!sql) return Response.json({ off: true });
  if (tooFast(req, 20)) return Response.json({ error: "busy" }, { status: 429 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const device = body && deviceKey(body.device);
  const id = body?.id;
  if (!device || !Number.isSafeInteger(id) || (id as number) < 1) return Response.json({ error: "bad" }, { status: 400 });
  try {
    await timed(sql.begin(async (tx) => {
      const added = await tx`insert into note_reports (note_id, device) select ${id as number}, ${device} where exists (select 1 from notes where id = ${id as number}) on conflict do nothing returning note_id`;
      if (added.length) await tx`update notes set reports = reports + 1, hidden = hidden or reports + 1 >= ${HIDE_AT} where id = ${id as number}`;
    }));
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "db" }, { status: 503 });
  }
}
