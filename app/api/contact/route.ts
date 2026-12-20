import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation";
import { db } from "@/lib/server/db";
import { clientIp, rateLimit } from "@/lib/server/security";
import { errorResponse, readJson, tooMany } from "@/lib/server/http";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    if (!rateLimit(`contact:${clientIp(req)}`, 5, 60_000)) return tooMany();
    const b = contactSchema.parse(await readJson(req, 6_000));
    const { error } = await db().from("contact_messages").insert(b);
    if (error) throw new Error("insert failed");
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
