// src/templates/fashion/aakar/pages/ContactPage.tsx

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

export function FashionAakarContactPage({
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
    { Icon: Mail, label: "Email", value: store?.email || "studio@aakar.in" },
    { Icon: Phone, label: "Phone", value: store?.phone || "+91 98765 43210" },
    {
      Icon: MapPin,
      label: "Studio",
      value: store?.address || "Bandra West, Mumbai",
    },
    { Icon: Clock, label: "Hours", value: "Mon – Sat · 11 AM – 8 PM" },
  ];

  const [form, setForm] = useState<FormState>({
    customerName: customer?.name || "",
    customerEmail: customer?.email || "",
    customerPhone: customer?.phone || "",
    subject: "",
    message: "",
  });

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

    if (!customer) {
      setStatus("error");
      setErrorMsg("Please sign in to send a message.");
      return;
    }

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

  const field =
    "w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-accent disabled:opacity-60";

  const lockedField =
    "w-full rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 pr-9 text-sm text-white/60 outline-none cursor-not-allowed";

  return (
    <section className="relative min-h-screen overflow-hidden bg-[#0D0C0B] text-white">
      <div className="pointer-events-none absolute -right-40 top-20 h-[420px] w-[420px] rounded-full bg-accent/15 blur-[140px]" />

      <div className="relative border-b border-white/10">
        <div className="mx-auto max-w-[1600px] px-5 py-16 lg:px-10 lg:py-24">
          <nav className="text-[10px] font-bold uppercase tracking-[0.28em] text-white/45">
            Home · Contact
          </nav>
          <h1 className="mt-6 font-display text-[clamp(2.5rem,6vw,5rem)] leading-[0.95] tracking-[-0.03em] text-white">
            Get in <span className="italic text-accent">touch</span>
          </h1>
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-white/65">
            {isLoggedIn
              ? "Have a question about sizing, custom tailoring, or styling? Send us a message and we'll respond within 24 hours."
              : "Sign in to send us a message. Your profile details will be auto-filled."}
          </p>
        </div>
      </div>

      <div className="relative mx-auto max-w-[1600px] px-5 py-16 lg:px-10 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-8">
            <p className="max-w-md text-sm leading-relaxed text-white/65">
              For bespoke inquiries, bridal or festive consultations, and studio
              appointments — reach us directly or send a note.
            </p>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {contacts.map(({ Icon, label, value }) => (
                <div
                  key={label}
                  className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-white/20"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-accent/15 text-accent">
                    <Icon className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <div className="pt-0.5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-white/45">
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

          <div>
            {status === "success" ? (
              <div className="flex min-h-[400px] animate-[aakarCardUp_360ms_cubic-bezier(0.22,1,0.36,1)_both] flex-col items-center justify-center rounded-3xl border border-emerald-500/30 bg-emerald-500/[0.06] p-10 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15">
                  <CheckCircle2
                    className="h-8 w-8 text-emerald-400"
                    strokeWidth={2}
                  />
                </div>
                <h4 className="mt-5 font-display text-2xl text-white">
                  Message sent!
                </h4>
                <p className="mt-3 max-w-sm text-sm text-white/65">
                  Thanks for reaching out. Our studio team will get back to you
                  within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-8 cursor-pointer text-[10px] font-bold uppercase tracking-[0.28em] text-emerald-400 hover:underline"
                >
                  Send another message →
                </button>
              </div>
            ) : !isLoggedIn ? (
              <div className="flex min-h-[400px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/20 bg-white/[0.03] p-10 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/15 bg-white/[0.04]">
                  <Lock className="h-7 w-7 text-accent" strokeWidth={2} />
                </div>
                <h4 className="mt-5 font-display text-2xl text-white">
                  Sign in to contact us
                </h4>
                <p className="mt-3 max-w-sm text-sm text-white/65">
                  To prevent spam and ensure we can respond promptly, please
                  sign in first. Your name, email, and phone will be auto-filled.
                </p>

                <Link
                  href={`${base}?page=account&redirect=${encodeURIComponent(
                    `${base}?page=contact`
                  )}`}
                  className="mt-8 inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-8 py-4 text-[10.5px] font-bold uppercase tracking-[0.26em] text-black shadow-lg transition hover:bg-accent hover:text-white"
                >
                  <LogIn className="h-3.5 w-3.5" strokeWidth={2.4} />
                  Sign in to continue
                </Link>

                <p className="mt-5 text-[11px] text-white/45">
                  New here?{" "}
                  <Link
                    href={`${base}?page=account-register`}
                    className="font-bold text-white hover:underline"
                  >
                    Create an account
                  </Link>
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-6 rounded-3xl border border-white/10 bg-white/[0.03] p-7 backdrop-blur-md sm:p-10"
              >
                <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-[11px] text-white/65">
                  <Lock
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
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

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-white/50">
                      Your name
                    </label>
                    <div className="relative mt-2">
                      <input
                        type="text"
                        value={form.customerName}
                        readOnly
                        disabled
                        className={lockedField}
                      />
                      <Lock className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/30" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-white/50">
                      Email
                    </label>
                    <div className="relative mt-2">
                      <input
                        type="email"
                        value={form.customerEmail}
                        readOnly
                        disabled
                        className={lockedField}
                      />
                      <Lock className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/30" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-white/50">
                    Phone number
                  </label>
                  <div className="relative mt-2">
                    <input
                      type="tel"
                      value={form.customerPhone || "Not provided"}
                      readOnly
                      disabled
                      className={lockedField}
                    />
                    <Lock className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/30" />
                  </div>
                </div>

                <div className="flex items-center gap-3 py-1">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-white/40">
                    Your message
                  </span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-white/50">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={(e) => update("subject", e.target.value)}
                    disabled={submitting}
                    className={`mt-2 ${field}`}
                    placeholder="Custom order enquiry"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.26em] text-white/50">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => update("message", e.target.value)}
                    disabled={submitting}
                    className={`mt-2 ${field} resize-none`}
                    placeholder="Tell us about your enquiry..."
                  />
                </div>

                {status === "error" && errorMsg && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-xs text-red-400">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-8 py-4 text-[10.5px] font-bold uppercase tracking-[0.26em] text-black shadow-lg transition hover:bg-accent hover:text-white disabled:opacity-60"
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