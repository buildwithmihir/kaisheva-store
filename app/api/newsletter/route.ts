import { NextResponse } from "next/server";
import { newsletterSchema } from "@/lib/validation";
import { db } from "@/lib/server/db";
import { clientIp, rateLimit } from "@/lib/server/security";
import { errorResponse, readJson, tooMany } from "@/lib/server/http";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    if (!rateLimit(`news:${clientIp(req)}`, 5, 60_000)) return tooMany();
    const b = newsletterSchema.parse(await readJson(req, 1_000));
    const { error } = await db().from("newsletter_subscribers").upsert({ email: b.email }, { onConflict: "email", ignoreDuplicates: true });
    if (error) throw new Error("insert failed");
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
