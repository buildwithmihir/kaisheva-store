"use client";
import { useState } from "react";

export default function ContactForm() {
  const [state, setState] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [err, setErr] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const f = new FormData(form);
        setState("loading"); setErr({}); setMsg("");
        try {
          const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: f.get("name"), email: f.get("email"), message: f.get("message") }) });
          const j = await r.json();
          if (!r.ok) { setErr(j.fields ?? {}); throw new Error(j.error); }
          setState("ok"); form.reset();
        } catch (x) { setState("error"); setMsg(x instanceof Error ? x.message : "Please try again."); }
      }}
    >
      {([["name", "Name", "text"], ["email", "Email", "email"]] as const).map(([n, l, t]) => (
        <div key={n}><label htmlFor={n} className="label mb-2 block text-mute">{l}</label><input id={n} name={n} type={t} className="field" aria-invalid={!!err[n]} required />{err[n] && <p role="alert" className="mt-1 text-xs text-[#9b3b2e]">{err[n]}</p>}</div>
      ))}
      <div><label htmlFor="message" className="label mb-2 block text-mute">Message</label><textarea id="message" name="message" rows={5} className="field" aria-invalid={!!err.message} required />{err.message && <p role="alert" className="mt-1 text-xs text-[#9b3b2e]">{err.message}</p>}</div>
      <button className="btn btn-dark" disabled={state === "loading"}>{state === "loading" ? "Sending…" : "Send message"}</button>
      <p role="status" className={`text-sm ${state === "error" ? "text-[#9b3b2e]" : "text-mute"}`}>{state === "ok" ? "Thank you — we've received your message." : msg}</p>
    </form>
  );
}
