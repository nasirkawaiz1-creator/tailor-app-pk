import { NextResponse } from "next/server";
import { ensureSchema, isAuthed, pool } from "../../../lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!isAuthed(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  await ensureSchema();
  const { rows } = await pool().query("SELECT data FROM records ORDER BY created_at DESC, id DESC");
  return NextResponse.json({ records: rows.map((r) => r.data) });
}

// Bulk import (one-time migration of a browser's old local records). Existing ids are kept.
export async function POST(req: Request) {
  if (!isAuthed(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body || !Array.isArray(body.records)) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  await ensureSchema();
  for (const rec of body.records) {
    if (!rec || typeof rec.id !== "string") continue;
    await pool().query(
      "INSERT INTO records (id, data) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING",
      [rec.id, JSON.stringify(rec)]
    );
  }
  return NextResponse.json({ ok: true });
}
