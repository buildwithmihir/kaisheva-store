"use client";
import { useState } from "react";

export default function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [state, setState] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [msg, setMsg] = useState("");
  return (
    <form
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        const email = String(new FormData(e.currentTarget).get("email") ?? "");
        setState("loading");
        try {
          const r = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
          const j = await r.json();
          if (!r.ok) throw new Error(j.fields?.email ?? j.error);
          setState("ok");
          setMsg("Thank you — you're on the list.");
        } catch (err) {
          setState("error");
          setMsg(err instanceof Error ? err.message : "Please try again.");
        }
      }}
    >
      <label htmlFor={`nl-${dark}`} className="sr-only">Email address</label>
      <div className={`flex border-b ${dark ? "border-ivory/40" : "border-ink/40"}`}>
        <input id={`nl-${dark}`} name="email" type="email" autoComplete="email" placeholder="Your email" className="min-h-12 w-full bg-transparent text-base placeholder:opacity-50 focus:outline-none" />
        <button type="submit" disabled={state === "loading"} className="label min-h-12 px-3 disabled:opacity-50">{state === "loading" ? "…" : "Join"}</button>
      </div>
      <p role="status" className={`mt-2 min-h-5 text-xs ${state === "error" ? "text-red-400" : "opacity-70"}`}>{msg}</p>
    </form>
  );
}
