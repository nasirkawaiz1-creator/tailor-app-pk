import { NextResponse } from "next/server";
import { ensureSchema, isAuthed, pool } from "../../../../lib/db";

export const dynamic = "force-dynamic";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  if (!isAuthed(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body || typeof body.record !== "object" || body.record === null) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  const record = { ...body.record, id: params.id };
  await ensureSchema();
  await pool().query(
    `INSERT INTO records (id, data) VALUES ($1, $2)
     ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
    [params.id, JSON.stringify(record)]
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  if (!isAuthed(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  await ensureSchema();
  await pool().query("DELETE FROM records WHERE id = $1", [params.id]);
  return NextResponse.json({ ok: true });
}
