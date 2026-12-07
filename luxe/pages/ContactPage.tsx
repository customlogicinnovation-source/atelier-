  "use client";

  import { useState, useEffect } from "react";
  import Link from "next/link";
  import {
    Mail,
    MapPin,
    Phone,
    ArrowRight,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Lock,
    LogIn,
    Sparkles,
    Clock,
    ShieldCheck,
    UserCheck,
    ArrowUpRight,
  } from "lucide-react";
  import { saveContactQueryAction } from "@/lib/actions";

  type FormState = {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    subject: string;
    message: string;
  };

  const QUICK_TOPICS = [
    "Sizing & Fit",
    "Bespoke / Custom Order",
    "Order & Delivery",
    "Returns & Exchange",
    "Styling Advice",
  ];

  export function FashionContactPage({
    slug,
    store,
    customer,
  }: {
    slug: string;
    store: any;
    customer?: any;
  }) {
    const resolvedSlug =
      slug && slug !== "undefined" ? slug : store?.slug || "";
    const base = resolvedSlug ? `/store/${resolvedSlug}` : "";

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
    const [sent, setSent] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    const update = (key: keyof FormState, value: string) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      if (errorMsg) setErrorMsg("");
    };

    const isLoggedIn = !!customer;

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();

      if (!customer) {
        setErrorMsg("Please sign in to send a message.");
        return;
      }

      if (!form.customerName.trim()) {
        setErrorMsg("Name is missing. Please update your profile.");
        return;
      }
      if (
        !form.customerEmail.trim() ||
        !/\S+@\S+\.\S+/.test(form.customerEmail)
      ) {
        setErrorMsg("Email is missing. Please update your profile.");
        return;
      }
      if (!form.message.trim() || form.message.trim().length < 5) {
        setErrorMsg("Please write a message (at least 5 characters).");
        return;
      }

      setSubmitting(true);
      setErrorMsg("");

      try {
        const fd = new FormData();
        fd.set("storeSlug", resolvedSlug);
        fd.set("customerName", form.customerName.trim());
        fd.set("customerEmail", form.customerEmail.trim().toLowerCase());
        fd.set("customerPhone", form.customerPhone.trim());
        fd.set("subject", form.subject.trim());
        fd.set("message", form.message.trim());
        fd.set("source", "contact_form");

        const res = await saveContactQueryAction(fd);

        if (res?.error) {
          setErrorMsg(res.error || "Something went wrong. Please try again.");
        } else {
          setSent(true);
          setForm((prev) => ({
            ...prev,
            subject: "",
            message: "",
          }));
          setTimeout(() => setSent(false), 3000);
        }
      } catch (err: any) {
        setErrorMsg(err?.message || "Something went wrong. Please try again.");
      } finally {
        setSubmitting(false);
      }
    };

    const customerInitial = (
      form.customerName?.trim()?.[0] ||
      form.customerEmail?.trim()?.[0] ||
      "C"
    ).toUpperCase();

    return (
      <section className="relative overflow-hidden bg-[#FAF7F2] text-[#1A1815]">
        {/* Subtle Ambient Champagne Glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 right-0 h-[460px] w-[460px] rounded-full bg-[#B8935A]/[0.07] blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 h-[380px] w-[380px] rounded-full bg-[#E5DDD0]/50 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1520px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            {/* ═══ Left Column — Atelier Concierge Info ═══ */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E5DDD0] bg-white/80 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.28em] text-[#8F6E3D] shadow-2xs backdrop-blur-md">
                <Sparkles className="h-3 w-3 text-[#B8935A]" />
                Atelier Client Concierge
              </div>

              <h1 className="mt-6 font-[family-name:var(--store-display)] text-[clamp(2.6rem,5vw,4.25rem)] font-normal leading-[0.96] tracking-[-0.03em] text-[#1A1815]">
                Let&apos;s <span className="italic text-[#8F6E3D]">talk</span>
              </h1>

              <p className="mt-5 max-w-md text-sm leading-relaxed text-[#6A6156] sm:text-[15px]">
                {isLoggedIn
                  ? "Have a question regarding garment sizing, bespoke tailoring, or an existing order? Our private client care team responds within 24 hours."
                  : "Sign in to connect directly with our client care atelier. Your account details will be securely pre-filled."}
              </p>

              {/* Concierge SLA Strip */}
              <div className="mt-7 inline-flex items-center gap-2.5 rounded-2xl border border-[#E5DDD0] bg-[#F4EDE0]/70 px-4 py-2.5 text-xs text-[#5C5347]">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#8F6E3D]" />
                <span>
                  Average response time:{" "}
                  <strong className="font-semibold text-[#1A1815]">
                    under 24 hours
                  </strong>
                </span>
              </div>

              {/* Contact Detail Cards */}
              {(store?.address || store?.phone || store?.email) && (
                <div className="mt-9 space-y-3.5">
                  {store?.address && (
                    <div className="group flex items-start gap-4 rounded-2xl border border-[#E5DDD0]/90 bg-white/85 p-4 shadow-2xs transition-all hover:border-[#B8935A]/60 hover:bg-white">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] text-[#8F6E3D] transition-colors group-hover:border-[#1A1815] group-hover:bg-[#1A1815] group-hover:text-[#F7F1E6]">
                        <MapPin className="h-4 w-4" strokeWidth={1.8} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A7F72]">
                          Flagship Atelier
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-[#1A1815]">
                          {store.address}
                        </p>
                      </div>
                    </div>
                  )}

                  {store?.phone && (
                    <a
                      href={`tel:${store.phone}`}
                      className="group flex items-center justify-between gap-4 rounded-2xl border border-[#E5DDD0]/90 bg-white/85 p-4 shadow-2xs transition-all hover:border-[#B8935A]/60 hover:bg-white"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] text-[#8F6E3D] transition-colors group-hover:border-[#1A1815] group-hover:bg-[#1A1815] group-hover:text-[#F7F1E6]">
                          <Phone className="h-4 w-4" strokeWidth={1.8} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A7F72]">
                            Direct Telephone
                          </p>
                          <p className="mt-0.5 truncate text-sm font-medium text-[#1A1815]">
                            {store.phone}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8A7F72] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1A1815]" />
                    </a>
                  )}

                  {store?.email && (
                    <a
                      href={`mailto:${store.email}`}
                      className="group flex items-center justify-between gap-4 rounded-2xl border border-[#E5DDD0]/90 bg-white/85 p-4 shadow-2xs transition-all hover:border-[#B8935A]/60 hover:bg-white"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] text-[#8F6E3D] transition-colors group-hover:border-[#1A1815] group-hover:bg-[#1A1815] group-hover:text-[#F7F1E6]">
                          <Mail className="h-4 w-4" strokeWidth={1.8} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8A7F72]">
                            Client Care Desk
                          </p>
                          <p className="mt-0.5 truncate text-sm font-medium text-[#1A1815]">
                            {store.email}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8A7F72] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1A1815]" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* ═══ Right Column — Form / Auth Gate / Confirmation ═══ */}
            <div className="lg:col-span-7">
              {sent ? (
                /* ═══ SUCCESS STATE ═══ */
                <div className="relative overflow-hidden rounded-[28px] border border-[#B8935A]/40 bg-white p-8 text-center shadow-[0_20px_50px_rgba(20,17,13,0.06)] sm:p-12 lg:p-14">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50/90 shadow-xs">
                    <CheckCircle2
                      className="h-8 w-8 text-emerald-600"
                      strokeWidth={1.8}
                    />
                  </div>
                  <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.28em] text-[#8F6E3D]">
                    Enquiry Logged
                  </p>
                  <h2 className="mt-2 font-[family-name:var(--store-display)] text-3xl text-[#1A1815] sm:text-4xl">
                    Thank you,{" "}
                    <span className="italic">
                      {form.customerName.split(" ")[0] || "Guest"}
                    </span>
                  </h2>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#6A6156]">
                    Your message has been assigned to our client care team. Expect
                    a thoughtful reply at{" "}
                    <span className="font-medium text-[#1A1815]">
                      {form.customerEmail}
                    </span>{" "}
                    within 24 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D8CEBE] bg-[#FAF7F2] px-6 py-2.5 text-[10px] font-bold uppercase tracking-[0.24em] text-[#1A1815] transition hover:border-[#1A1815] hover:bg-[#1A1815] hover:text-white"
                  >
                    Send another message
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : !isLoggedIn ? (
                /* ═══ SIGN-IN GATE ═══ */
                <div className="relative overflow-hidden rounded-[28px] border border-[#E5DDD0] bg-gradient-to-b from-white to-[#FAF7F2] p-8 text-center shadow-[0_20px_50px_rgba(20,17,13,0.05)] sm:p-12 lg:p-14">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E5DDD0] bg-[#FAF7F2] shadow-2xs">
                    <Lock
                      className="h-7 w-7 text-[#8F6E3D]"
                      strokeWidth={1.8}
                    />
                  </div>

                  <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.28em] text-[#8F6E3D]">
                    Member Verification
                  </p>
                  <h2 className="mt-2 font-[family-name:var(--store-display)] text-2xl text-[#1A1815] sm:text-3xl">
                    Sign in to message our atelier
                  </h2>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#6A6156]">
                    To protect our client care desk from spam and ensure priority
                    follow-ups, please sign in first. Your name, email, and phone
                    number will be auto-filled.
                  </p>

                  <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <Link
                      href={`${base}?page=account&redirect=${encodeURIComponent(
                        `${base}?page=contact`
                      )}`}
                      className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1A1815] px-8 py-4 text-[10px] font-bold uppercase tracking-[0.26em] text-white shadow-md transition hover:bg-[#8F6E3D] sm:w-auto"
                    >
                      <LogIn className="h-3.5 w-3.5" strokeWidth={2.4} />
                      Sign in to continue
                    </Link>

                    <Link
                      href={`${base}?page=account&mode=register`}
                      className="inline-flex w-full items-center justify-center rounded-full border border-[#D8CEBE] bg-white px-7 py-4 text-[10px] font-bold uppercase tracking-[0.24em] text-[#1A1815] transition hover:border-[#1A1815] sm:w-auto"
                    >
                      Create account
                    </Link>
                  </div>

                  <div className="mt-8 inline-flex items-center gap-2 text-[11px] text-[#8A7F72]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#8F6E3D]" />
                    <span>Direct priority routing to {store?.name || "Atelier"} support</span>
                  </div>
                </div>
              ) : (
                /* ═══ LOGGED-IN FORM ═══ */
                <form
                  onSubmit={handleSubmit}
                  className="space-y-7 rounded-[28px] border border-[#E5DDD0] bg-white p-6 shadow-[0_20px_50px_rgba(20,17,13,0.05)] sm:p-9 lg:p-11"
                >
                  {/* Verified Account Identity Card */}
                  <div className="rounded-2xl border border-[#E5DDD0] bg-gradient-to-r from-[#FAF7F2] to-[#F4EDE0]/70 p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1A1815] font-[family-name:var(--store-display)] text-base font-medium text-[#F7F1E6] ring-2 ring-[#B8935A]/40">
                          {customerInitial}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-semibold text-[#1A1815]">
                              {form.customerName}
                            </p>
                          
                          </div>
                          <p className="mt-0.5 truncate text-xs text-[#6A6156]">
                            {form.customerEmail}
                            {form.customerPhone ? ` · ${form.customerPhone}` : ""}
                          </p>
                        </div>
                      </div>

                      <Link
                        href={`${base}?page=account`}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#D8CEBE] bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#1A1815] transition hover:border-[#1A1815]"
                      >
                        <Lock className="h-2.5 w-2.5 text-[#8F6E3D]" />
                        Edit Profile
                      </Link>
                    </div>
                  </div>

                  {/* Quick Enquiry Topic Pills */}
                    {/* <div>
                      <label className="block text-[10px] font-bold uppercase tracking-[0.24em] text-[#8A7F72]">
                        Enquiry Topic
                      </label>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {QUICK_TOPICS.map((topic) => {
                          const active =
                            form.subject.trim().toLowerCase() ===
                            topic.toLowerCase();
                          return (
                            <button
                              key={topic}
                              type="button"
                              disabled={submitting}
                              onClick={() =>
                                update("subject", active ? "" : topic)
                              }
                              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[11px] font-medium transition-all ${
                                active
                                  ? "border-[#1A1815] bg-[#1A1815] text-[#F7F1E6] shadow-2xs"
                                  : "border-[#E5DDD0] bg-[#FAF7F2]/70 text-[#5C5347] hover:border-[#B8935A] hover:bg-white hover:text-[#1A1815]"
                              }`}
                            >
                              {topic}
                            </button>
                          );
                        })}
                      </div>
                    </div> */}

                  {/* Subject Input */}
                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-[10px] font-bold uppercase tracking-[0.24em] text-[#8A7F72]"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      value={form.subject}
                      onChange={(e) => update("subject", e.target.value)}
                      disabled={submitting}
                      placeholder="e.g. Custom tailoring enquiry for evening dress"
                      className="mt-2 w-full rounded-xl border border-[#E5DDD0] bg-[#FAF7F2]/50 px-4 py-3 text-sm text-[#1A1815] outline-none transition placeholder:text-[#8A7F72]/60 focus:border-[#B8935A] focus:bg-white disabled:opacity-60"
                    />
                  </div>

                  {/* Message Input */}
                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="contact-message"
                        className="block text-[10px] font-bold uppercase tracking-[0.24em] text-[#8A7F72]"
                      >
                        Message <span className="text-[#B8935A]">*</span>
                      </label>
                      <span className="text-[10px] tabular-nums text-[#8A7F72]">
                        {form.message.length} / 1000
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      rows={5}
                      maxLength={1000}
                      required
                      value={form.message}
                      onChange={(e) => update("message", e.target.value)}
                      disabled={submitting}
                      placeholder="Share your measurements, order number, or styling questions..."
                      className="mt-2 w-full resize-none rounded-2xl border border-[#E5DDD0] bg-[#FAF7F2]/50 p-4 text-sm leading-relaxed text-[#1A1815] outline-none transition placeholder:text-[#8A7F72]/60 focus:border-[#B8935A] focus:bg-white disabled:opacity-60"
                    />
                  </div>

                  {/* Error Alert */}
                  {errorMsg && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/90 p-3.5 text-xs text-red-700">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* Submit CTA */}
                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="group relative flex h-13 w-full cursor-pointer items-center justify-center gap-3 overflow-hidden rounded-full bg-[#1A1815] px-8 py-4 text-[10.5px] font-bold uppercase tracking-[0.26em] text-white shadow-md transition-all hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span
                        aria-hidden
                        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-[#8F6E3D] to-[#B8935A] transition-transform duration-500 group-hover:translate-x-0"
                      />
                      <span className="relative z-10 inline-flex items-center gap-2.5">
                        {submitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Sending Enquiry…
                          </>
                        ) : (
                          <>
                            Send Enquiry
                            <ArrowRight
                              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                              strokeWidth={2.4}
                            />
                          </>
                        )}
                      </span>
                    </button>

                    <p className="mt-3.5 text-center text-[10px] uppercase tracking-[0.2em] text-[#8A7F72]">
                      Protected by client privacy standards · Reply within 24h
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }