// src/templates/beauty/roop/sections/Newsletter.tsx

"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export function RoopNewsletter({
  brandName = "ROOP",
}: {
  brandName?: string;
}) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setDone(true);
    setEmail("");
  };

  return (
    <section className="border-t border-rose-200/70 bg-[#FBF2F3]">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row lg:px-10">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A6D75]">
            SHADE DROPS &amp; VIP ACCESS
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#1E191B]">
            Join The {String(brandName || "ROOP").toUpperCase()} Beauty List
          </h2>
          <p className="mt-1 text-xs text-[#6B5B60]">
            Early access to limited lip edits, festive kits, and shade launches.
          </p>
        </div>

        <form
          onSubmit={onSubmit}
          className="flex w-full max-w-md items-center gap-2"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="h-11 flex-1 rounded-sm border border-rose-200 bg-white px-4 text-xs text-[#1E191B] outline-none focus:border-[#1E191B]"
          />
          <button
            type="submit"
            className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm bg-[#1E191B] px-5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-rose-900"
          >
            <span>Join</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>

        {done && (
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            <span>Subscribed!</span>
          </p>
        )}
      </div>
    </section>
  );
}

export default RoopNewsletter;