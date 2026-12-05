// src/templates/fashion/atelier/sections/Newsletter.tsx

"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Eyebrow } from "../ui/primitives";

export function AtelierNewsletter({ slug, image }: { slug: string; image?: string | null }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  return (
    <section className="bg-bone py-20 lg:py-28">
      <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
        <div className="relative overflow-hidden bg-ink text-white">
          {image && <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />}
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-transparent" />
          <div className="relative grid gap-10 px-6 py-16 lg:grid-cols-2 lg:px-16 lg:py-24">
            <div>
              <Eyebrow light>06 — Members</Eyebrow>
              <h2 className="mt-5 font-display text-[clamp(2.4rem,5vw,4.5rem)] font-medium leading-[1] tracking-[-0.02em]">
                Join the <em className="italic font-normal text-accent-2">Atelier</em>
              </h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/65">
                48-hour early access to every drop, restock alerts and private archive pricing.
              </p>
            </div>

            <div className="flex flex-col justify-center">
              {state === "done" ? (
                <div className="flex items-center gap-4 border border-accent-2/40 bg-accent/10 p-6">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent">
                    <Check className="h-5 w-5" strokeWidth={3} />
                  </span>
                  <div>
                    <p className="font-display text-2xl">You're in.</p>
                    <p className="text-sm text-white/70">Watch your inbox for the next drop.</p>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setState("loading");
                    try {
                      const res = await fetch(`/api/newsletter?slug=${slug}`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ email }),
                      });
                      const d = await res.json().catch(() => ({}));
                      if (res.ok) setState("done");
                      else {
                        setState("error");
                        setMsg(d.error || "Please try again");
                      }
                    } catch {
                      setState("error");
                      setMsg("Please try again");
                    }
                  }}
                >
                  <label className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60">Email address</label>
                  <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="h-14 flex-1 border border-white/25 bg-white/5 px-5 text-sm text-white placeholder:text-white/40 backdrop-blur transition focus:border-white focus:outline-none"
                    />
                    <button type="submit" disabled={state === "loading"} className="flex h-14 items-center justify-center gap-3 bg-white px-8 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink transition hover:bg-accent hover:text-white disabled:opacity-50">
                      {state === "loading" ? "Joining…" : "Join"}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                  {state === "error" && <p className="mt-3 text-xs text-accent-2">{msg}</p>}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}