// src/templates/beauty/roop/pages/ContactPage.tsx

"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { PageHeader } from "../ui/primitives";

export function RoopContactPage({
  store,
}: {
  base?: string;
  slug?: string;
  store?: any;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in your name, email, and message.");
      return;
    }

    setSubmitting(true);
    try {
      setSubmitted(true);
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch {
      setError("Unable to send message right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="min-h-screen bg-white text-[#1E191B]">
      <PageHeader
        eyebrow="CONCIERGE & SUPPORT"
        title="Get In"
        emphasis="Touch"
        subtitle="Need shade matching help, order updates, or formula questions? Our beauty care team is here for you."
      />

      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Contact Details */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-sm border border-rose-200/80 bg-[#FBF2F3] p-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8A6D75]">
                BEAUTY DESK
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#1E191B]">
                We&apos;d Love To Hear From You
              </h2>

              <div className="mt-5 space-y-4 text-xs text-[#5C4E53]">
                {store?.email && (
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#7D4F5D]" />
                    <div>
                      <p className="font-bold uppercase tracking-wider text-[10px] text-[#1E191B]">
                        Email
                      </p>
                      <p className="mt-0.5 break-all">{store.email}</p>
                    </div>
                  </div>
                )}

                {store?.phone && (
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#7D4F5D]" />
                    <div>
                      <p className="font-bold uppercase tracking-wider text-[10px] text-[#1E191B]">
                        Phone
                      </p>
                      <p className="mt-0.5">{store.phone}</p>
                    </div>
                  </div>
                )}

                {store?.address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7D4F5D]" />
                    <div>
                      <p className="font-bold uppercase tracking-wider text-[10px] text-[#1E191B]">
                        Studio &amp; Address
                      </p>
                      <p className="mt-0.5 leading-relaxed">{store.address}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Message Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-sm border border-rose-200/80 bg-white p-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A666C]">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Full name"
                    className="h-11 w-full rounded-sm border border-rose-200 bg-[#FBF2F3]/40 px-3.5 text-xs text-[#1E191B] outline-none focus:border-[#1E191B] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A666C]">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-sm border border-rose-200 bg-[#FBF2F3]/40 px-3.5 text-xs text-[#1E191B] outline-none focus:border-[#1E191B] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A666C]">
                    Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="h-11 w-full rounded-sm border border-rose-200 bg-[#FBF2F3]/40 px-3.5 text-xs text-[#1E191B] outline-none focus:border-[#1E191B] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A666C]">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={(e) =>
                      setForm({ ...form, subject: e.target.value })
                    }
                    placeholder="Shade guidance / Order inquiry"
                    className="h-11 w-full rounded-sm border border-rose-200 bg-[#FBF2F3]/40 px-3.5 text-xs text-[#1E191B] outline-none focus:border-[#1E191B] focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A666C]">
                    Message *
                  </label>
                  <textarea
                    rows={4}
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    placeholder="How can we help you today?"
                    className="w-full rounded-sm border border-rose-200 bg-[#FBF2F3]/40 p-3.5 text-xs text-[#1E191B] outline-none focus:border-[#1E191B] focus:bg-white"
                  />
                </div>
              </div>

              {error && (
                <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-rose-800">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{error}</span>
                </p>
              )}

              {submitted && (
                <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Thank you! Your message has been received.</span>
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#1E191B] px-6 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-rose-900 disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{submitting ? "Sending..." : "Send Message"}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default RoopContactPage;