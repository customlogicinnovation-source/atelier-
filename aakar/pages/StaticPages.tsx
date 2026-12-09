// src/templates/fashion/aakar/pages/StaticPages.tsx

"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, Clock, Check, Send } from "lucide-react";
import { PageHeader } from "../ui/primitives";
import type { UIProduct, UIStore } from "@/lib/store-data";

const ICON_MAP: Record<string, any> = {
  mapPin: MapPin,
  mail: Mail,
  phone: Phone,
  clock: Clock,
};

export function AakarLookbookPage({
  base,
  products,
}: {
  base: string;
  products: UIProduct[];
}) {
  const looks = products.filter((p) => p.image);
  return (
    <section className="bg-bone">
      <PageHeader
        crumbs={[{ label: "Home", href: base }, { label: "Lookbook" }]}
        title="The"
        emphasis="lookbook"
      />
      <div className="mx-auto max-w-[1600px] px-5 py-12 lg:px-10 lg:py-20">
        <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">
          {looks.map((p, idx) => (
            <Link
              key={p.id}
              href={`${base}?page=product&product=${p.slug || p.id}`}
              style={{
                animation: `aakarCardUp 420ms cubic-bezier(0.22,1,0.36,1) ${Math.min(
                  idx * 45,
                  320
                )}ms both`,
              }}
              className="group relative block aspect-[3/4] break-inside-avoid overflow-hidden rounded-2xl border border-line/70 bg-bone-2 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <img
                src={p.image as string}
                alt={p.name}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AakarAboutPage({
  base,
  store,
  templateProps,
}: {
  base: string;
  store: UIStore;
  templateProps?: any;
}) {
  const p = templateProps || {};

  const heroImage = p.heroImage || store.heroImage;
  const title = p.title || "About Aakar";
  const description = p.description || store.about || "";
  const storyParagraphs = p.story?.paragraphs || [
    store.about ||
      "We shape garments with quiet permanence—honoring silhouette, tactile weave, and modern Indian elegance.",
  ];

  return (
    <section className="bg-bone">
      {heroImage && (
        <div className="relative h-[50vh] min-h-[400px] overflow-hidden">
          <img
            src={heroImage}
            alt={title}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/35 to-transparent" />
          <div className="relative mx-auto flex h-full max-w-[1200px] flex-col justify-end px-5 pb-12 lg:px-10">
            <h1 className="font-display text-[clamp(2.5rem,6vw,5rem)] font-medium leading-[1.05] tracking-[-0.025em] text-white">
              {title}
            </h1>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-[800px] px-5 py-16 lg:py-24">
        {!heroImage && (
          <h1 className="mb-10 font-display text-[clamp(2.5rem,6vw,4rem)] font-medium leading-[1.05] tracking-[-0.025em] text-ink">
            {title}
          </h1>
        )}

        {description && (
          <p className="text-[18px] leading-relaxed text-ink">{description}</p>
        )}

        <div className="mt-10 space-y-6">
          {storyParagraphs.map((para: string, i: number) => (
            <p key={i} className="text-[16px] leading-relaxed text-graphite">
              {para}
            </p>
          ))}
        </div>

        <div className="mt-14 border-t border-line pt-10">
          <Link
            href={`${base}?page=products`}
            className="inline-flex cursor-pointer items-center gap-3 rounded-full bg-ink px-7 py-4 text-[12px] font-bold uppercase tracking-[0.18em] text-white shadow-sm transition hover:bg-accent"
          >
            Shop Collection
          </Link>
        </div>
      </div>
    </section>
  );
}

export function AakarContactPage({
  base,
  store,
  templateProps,
}: {
  base: string;
  store: UIStore;
  templateProps?: any;
}) {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const p = templateProps || {};

  const description =
    p.description ||
    "Have a question? Send us a message and we'll get back within 24 hours.";

  const contactInfo = p.contactInfo || [
    store.email && { icon: "mail", label: "Email", value: store.email },
    store.phone && { icon: "phone", label: "Phone", value: store.phone },
    store.address && { icon: "mapPin", label: "Address", value: store.address },
    { icon: "clock", label: "Hours", value: "Tue–Sun · 11:00–20:00 IST" },
  ].filter(Boolean);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 800);
  };

  const field =
    "mt-3 h-12 w-full rounded-xl border border-line bg-white px-4 text-[15px] text-ink outline-none transition focus:border-ink";
  const label =
    "text-[11px] font-semibold uppercase tracking-[0.18em] text-stone";

  return (
    <section className="bg-bone">
      <PageHeader
        crumbs={[{ label: "Home", href: base }, { label: "Contact" }]}
        title="Contact"
        emphasis="us"
      />

      <div className="mx-auto max-w-[1200px] px-5 py-16 lg:py-20">
        <div className="grid gap-16 lg:grid-cols-2">
          <div>
            <p className="max-w-md text-[16px] leading-relaxed text-graphite">
              {description}
            </p>

            <div className="mt-12 space-y-8">
              {contactInfo.map((item: any, i: number) => {
                const Icon = ICON_MAP[item.icon] || Mail;
                return (
                  <div key={i} className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-white">
                      <Icon className="h-4 w-4" strokeWidth={1.8} />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone">
                        {item.label}
                      </p>
                      <p className="mt-1 text-[15px] font-medium text-ink">
                        {item.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            {sent ? (
              <div className="rounded-3xl border border-line bg-white p-10 text-center shadow-2xs">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent text-white">
                  <Check className="h-7 w-7" strokeWidth={3} />
                </div>
                <h3 className="mt-6 font-display text-2xl font-medium text-ink">
                  Message Sent
                </h3>
                <p className="mt-3 text-[15px] text-graphite">
                  We&apos;ll reply within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-6 cursor-pointer text-[12px] font-semibold uppercase tracking-[0.16em] text-accent hover:underline"
                >
                  Send another
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-6 rounded-3xl border border-line bg-white p-6 shadow-2xs sm:p-8"
              >
                <div>
                  <label className={label}>Name</label>
                  <input required placeholder="Your name" className={field} />
                </div>

                <div>
                  <label className={label}>Email</label>
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    className={field}
                  />
                </div>

                <div>
                  <label className={label}>Message</label>
                  <textarea
                    required
                    rows={5}
                    placeholder="How can we help?"
                    className="mt-3 w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] text-ink outline-none transition focus:border-ink"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex cursor-pointer items-center gap-3 rounded-full bg-ink px-7 py-4 text-[12px] font-bold uppercase tracking-[0.18em] text-white transition hover:bg-accent disabled:opacity-50"
                >
                  {loading ? (
                    "Sending…"
                  ) : (
                    <>
                      Send Message
                      <Send className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}