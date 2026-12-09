// src/templates/fashion/aakar/sections/Newsletter.tsx

"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Eyebrow } from "../ui/primitives";

export function AakarNewsletter({
  slug,
  image,
}: {
  slug: string;
  image?: string | null;
}) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [msg, setMsg] = useState("");

  return (
    <section className="bg-bone py-20 lg:py-28">
      <div className="mx-auto max-w-[1600px] px-5 lg:px-10">
        <div className="relative overflow-hidden rounded-3xl border border-line bg-ink text-white shadow-xl">
          {image && (
            <img
              src={image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-30"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/50" />
          <div className="relative grid gap-10 px-6 py-16 lg:grid-cols-2 lg:px-16 lg:py-24">
            <div>
              <Eyebrow light>06 — Private List</Eyebrow>
              <h2 className="mt-5 font-display text-[clamp(2.4rem,5vw,4.5rem)] font-medium leading-[1] tracking-[-0.025em]">
                Enter <em className="italic font-normal text-accent">Aakar</em>
              </h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/70">
                Priority invitations to seasonal capsules, bespoke releases, and
                private studio previews.
              </p>
            </div>

            <div className="flex flex-col justify-center">
              {state === "done" ? (
                <div className="flex animate-[aakarCardUp_360ms_cubic-bezier(0.22,1,0.36,1)_both] items-center gap-4 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-6 backdrop-blur-md">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <Check className="h-5 w-5" strokeWidth={3} />
                  </span>
                  <div>
                    <p className="font-display text-2xl">You&apos;re in.</p>
                    <p className="text-sm text-white/70">
                      Watch your inbox for upcoming Aakar editions.
                    </p>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setState("loading");
                    try {
                      const res = await fetch(
                        `/api/newsletter?slug=${slug}`,
                        {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ email }),
                        }
                      );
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
                  <label className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-white/60">
                    Email address
                  </label>
                  <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="h-14 flex-1 rounded-2xl border border-white/20 bg-white/[0.06] px-5 text-sm text-white placeholder:text-white/40 backdrop-blur-md transition focus:border-white focus:bg-white/[0.1] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={state === "loading"}
                      className="flex h-14 cursor-pointer items-center justify-center gap-3 rounded-2xl bg-white px-8 text-[12px] font-bold uppercase tracking-[0.18em] text-ink shadow-lg transition-all duration-300 hover:bg-accent hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {state === "loading" ? "Joining…" : "Join"}
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                  </div>
                  {state === "error" && (
                    <p className="mt-3 text-xs font-medium text-accent">
                      {msg}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}