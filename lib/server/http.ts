import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { ConfigError } from "./config";
import { PricingError } from "../pricing";

/** Maps internal errors to safe client messages. Never leaks stack traces, secrets or PII. */
export function errorResponse(err: unknown) {
  if (err instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const i of err.issues) fields[String(i.path.join("."))] ||= i.message;
    return NextResponse.json({ error: "Please check the highlighted fields.", fields }, { status: 400 });
  }
  if (err instanceof PricingError) return NextResponse.json({ error: err.message }, { status: 400 });
  if (err instanceof ConfigError) {
    console.error("[config]", err.message);
    const msg = process.env.NODE_ENV === "production" ? "The store is not fully configured yet. Please try again later." : err.message;
    return NextResponse.json({ error: msg }, { status: 503 });
  }
  console.error("[api] unexpected error", err instanceof Error ? err.message : "unknown");
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}

export async function readJson(req: Request, maxBytes = 20_000) {
  const text = await req.text();
  if (text.length > maxBytes) throw new PricingError("Request too large.");
  try {
    return JSON.parse(text);
  } catch {
    throw new PricingError("Invalid request.");
  }
}

export const tooMany = () => NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
