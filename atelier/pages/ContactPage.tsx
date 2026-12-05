// src/templates/fashion/atelier/pages/ContactPage.tsx

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Lock,
  LogIn,
} from "lucide-react";
import { saveContactQueryAction } from "@/lib/actions";

type FormState = {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  subject: string;
  message: string;
};

export function FashionAtelierContactPage({
  slug,
  store,
  customer,
}: {
  slug: string;
  store: any;
  customer?: any;
}) {
  const base = `/store/${slug}`;

  const contacts = [
    { Icon: Mail, label: "Email", value: store?.email || "studio@atelier.com" },
    { Icon: Phone, label: "Phone", value: store?.phone || "+91 98765 43210" },
    {
      Icon: MapPin,
      label: "Studio",
      value: store?.address || "Bandra West, Mumbai",
    },
    { Icon: Clock, label: "Hours", value: "Mon – Sat · 11 AM – 8 PM" },
  ];

  // ═══════════════════════════════════════════════════════════
  // AUTO-FILL from customer (locked when logged in)
  // ═══════════════════════════════════════════════════════════
  const [form, setForm] = useState<FormState>({
    customerName: customer?.name || "",
    customerEmail: customer?.email || "",
    customerPhone: customer?.phone || "",
    subject: "",
    message: "",
  });

  // Sync when customer loads
  useEffect(() => {
    if (customer) {
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || customer.name || "",
        customerEmail: prev.customerEmail || customer.email || "",
        customerPhone: prev.customerPhone || customer.phone || "",
      }));
    }
  }, [customer]);

  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const update = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (status === "error") {
      setStatus("idle");
      setErrorMsg("");
    }
  };

  const isLoggedIn = !!customer;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // ⭐ AUTH GATE — must be logged in
    if (!customer) {
      setStatus("error");
      setErrorMsg("Please sign in to send a message.");
      return;
    }

    // ⭐ Validation
    if (!form.customerName.trim()) {
      setStatus("error");
      setErrorMsg("Name is missing. Please update your profile.");
      return;
    }
    if (
      !form.customerEmail.trim() ||
      !/\S+@\S+\.\S+/.test(form.customerEmail)
    ) {
      setStatus("error");
      setErrorMsg("Email is missing. Please update your profile.");
      return;
    }
    if (!form.message.trim() || form.message.trim().length < 5) {
      setStatus("error");
      setErrorMsg("Please write a message (at least 5 characters).");
      return;
    }

    setSubmitting(true);
    setStatus("idle");

    try {
      const fd = new FormData();
      fd.set("storeSlug", slug);
      fd.set("customerName", form.customerName.trim());
      fd.set("customerEmail", form.customerEmail.trim().toLowerCase());
      fd.set("customerPhone", form.customerPhone.trim());
      fd.set("subject", form.subject.trim());
      fd.set("message", form.message.trim());
      fd.set("source", "contact_form");

      const res = await saveContactQueryAction(fd);

      if (res?.error) {
        setStatus("error");
        setErrorMsg(res.error || "Something went wrong. Please try again.");
      } else {
        setStatus("success");
        setForm((prev) => ({
          ...prev,
          subject: "",
          message: "",
        }));
      }
    } catch (err: any) {
      setStatus("error");
      setErrorMsg(err?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Fields (Atelier dark style) ───
  const field =
    "w-full border-b border-white/15 bg-transparent py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white disabled:opacity-60";

  // Locked field — muted, cursor-not-allowed
  const lockedField =
    "w-full border-b border-white/10 bg-transparent py-3 pr-8 text-sm text-white/60 outline-none cursor-not-allowed";

  return (
    <section className="min-h-screen bg-black text-white">
      {/* ═══ HERO ═══ */}
      <div className="border-b border-white/10">
        <div className="mx-auto max-w-[1600px] px-5 py-16 lg:px-10 lg:py-24">
          <nav className="text-[10px] font-bold uppercase tracking-[0.28em] text-white/40">
            Home · Contact
          </nav>
          <h1 className="mt-6 font-[family-name:var(--store-display)] text-[clamp(2.5rem,6vw,5rem)] leading-[0.95] tracking-[-0.03em] text-white">
            Get in <span className="italic">touch</span>
          </h1>
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-white/60">
            {isLoggedIn
              ? "Have a question? Send us a message and we'll get back within 24 hours."
              : "Sign in to send us a message. Your details will be auto-filled."}
          </p>
        </div>
      </div>

      {/* ═══ FORM SECTION ═══ */}
      <div className="mx-auto max-w-[1600px] px-5 py-16 lg:px-10 lg:py-24">
        <div className="grid gap-16 lg:grid-cols-2">
          {/* ═══ LEFT: Info ═══ */}
          <div className="space-y-8">
            <p className="max-w-md text-sm leading-relaxed text-white/60">
              For bespoke inquiries, custom orders, and studio appointments —
              reach us directly or send a message.
            </p>

            <div className="space-y-5">
              {contacts.map(({ Icon, label, value }) => (
                <div key={label} className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.02]">
                    <Icon
                      className="h-4 w-4 text-white/70"
                      strokeWidth={1.8}
                    />
                  </span>
                  <div className="pt-1">
                    <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-white/40">
                      {label}
                    </p>
                    <p className="mt-1 text-sm font-medium text-white">
                      {value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ═══ RIGHT: Form ═══ */}
          <div>
            {status === "success" ? (
              /* ═══ SUCCESS ═══ */
              <div className="flex min-h-[400px] flex-col items-center justify-center border border-emerald-500/30 bg-emerald-500/[0.05] p-10 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10">
                  <CheckCircle2
                    className="h-8 w-8 text-emerald-400"
                    strokeWidth={2}
                  />
                </div>
                <h4 className="mt-5 font-serif text-2xl text-white">
                  Message sent!
                </h4>
                <p className="mt-3 max-w-sm text-sm text-white/60">
                  Thanks for reaching out. We'll get back to you within 24
                  hours.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-8 text-[10px] font-bold uppercase tracking-[0.28em] text-emerald-400 hover:underline"
                >
                  Send another message →
                </button>
              </div>
            ) : !isLoggedIn ? (
              /* ═══ NOT LOGGED IN — SIGN-IN GATE ═══ */
              <div className="flex min-h-[400px] flex-col items-center justify-center border border-dashed border-white/20 bg-white/[0.02] p-10 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/15 bg-white/[0.03]">
                  <Lock className="h-7 w-7 text-white/70" strokeWidth={2} />
                </div>
                <h4 className="mt-5 font-serif text-2xl text-white">
                  Sign in to contact us
                </h4>
                <p className="mt-3 max-w-sm text-sm text-white/60">
                  To prevent spam and ensure we can respond to you, please sign
                  in first. Your name, email, and phone will be auto-filled.
                </p>

                <Link
                  href={`${base}?page=account&redirect=${encodeURIComponent(
                    `${base}?page=contact`
                  )}`}
                  className="mt-8 inline-flex items-center justify-center gap-2 bg-white px-8 py-4 text-[10px] font-bold uppercase tracking-[0.28em] text-black transition hover:bg-neutral-200"
                >
                  <LogIn className="h-3.5 w-3.5" strokeWidth={2.4} />
                  Sign in to continue
                </Link>

                <p className="mt-5 text-[10px] text-white/40">
                  New here?{" "}
                  <Link
                    href={`${base}?page=account&mode=register`}
                    className="font-bold text-white hover:underline"
                  >
                    Create an account
                  </Link>
                </p>
              </div>
            ) : (
              /* ═══ FORM (LOGGED IN — LOCKED FIELDS) ═══ */
              <form
                onSubmit={handleSubmit}
                className="space-y-6 border border-white/10 bg-white/[0.02] p-8 lg:p-10"
              >
                {/* Locked notice */}
                <div className="flex items-start gap-3 border border-white/10 bg-white/[0.02] p-4 text-[11px] text-white/60">
                  <Lock
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/70"
                    strokeWidth={2.4}
                  />
                  <span>
                    Your name, email, and phone are auto-filled from your
                    account. To change them,{" "}
                    <Link
                      href={`${base}?page=account`}
                      className="font-bold text-white hover:underline"
                    >
                      update your profile
                    </Link>
                    .
                  </span>
                </div>

                {/* ═══ ROW 1: Name + Email (LOCKED) ═══ */}
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.28em] text-white/50">
                      Your name
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={form.customerName}
                        readOnly
                        disabled
                        className={`mt-3 ${lockedField}`}
                      />
                      <Lock className="pointer-events-none absolute right-0 top-[18px] h-3.5 w-3.5 text-white/30" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.28em] text-white/50">
                      Email
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        value={form.customerEmail}
                        readOnly
                        disabled
                        className={`mt-3 ${lockedField}`}
                      />
                      <Lock className="pointer-events-none absolute right-0 top-[18px] h-3.5 w-3.5 text-white/30" />
                    </div>
                  </div>
                </div>

                {/* ═══ ROW 2: Phone (LOCKED) ═══ */}
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.28em] text-white/50">
                    Phone number
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={form.customerPhone || "Not provided"}
                      readOnly
                      disabled
                      className={`mt-3 ${lockedField}`}
                    />
                    <Lock className="pointer-events-none absolute right-0 top-[18px] h-3.5 w-3.5 text-white/30" />
                  </div>
                </div>

                {/* ═══ Divider ═══ */}
                <div className="flex items-center gap-3 py-2">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-white/40">
                    Your message
                  </span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>

                {/* ═══ ROW 3: Subject (editable) ═══ */}
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.28em] text-white/50">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={(e) => update("subject", e.target.value)}
                    disabled={submitting}
                    className={`mt-3 ${field}`}
                    placeholder="Custom order enquiry"
                  />
                </div>

                {/* ═══ ROW 4: Message (editable) ═══ */}
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.28em] text-white/50">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => update("message", e.target.value)}
                    disabled={submitting}
                    className={`mt-3 ${field} resize-none`}
                    placeholder="Tell us about your enquiry..."
                  />
                </div>

                {/* Error alert */}
                {status === "error" && errorMsg && (
                  <div className="flex items-start gap-2 border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="group flex w-full items-center justify-center gap-2 bg-white px-8 py-4 text-[10px] font-bold uppercase tracking-[0.28em] text-black transition hover:bg-neutral-200 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Sending…
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" strokeWidth={2.4} />
                      Send Message
                    </>
                  )}
                </button>

                <p className="text-center text-[10px] text-white/40">
                  By sending, you agree to our privacy policy.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}