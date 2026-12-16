// src/templates/fashion/atelier/ui/primitives.tsx

"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export function Eyebrow({
  children,
  className = "",
  light = false,
}: {
  children: ReactNode;
  className?: string;
  light?: boolean;
}) {
  return (
    <p
      className={`flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] ${
        light ? "text-white/60" : "text-stone"
      } ${className}`}
    >
      <span className={`h-px w-8 ${light ? "bg-white/40" : "bg-ink/30"}`} />
      {children}
    </p>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  emphasis,
  description,
  action,
  light = false,
}: any) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
        <h2
          className={`mt-4 font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.02em] ${
            light ? "text-white" : "text-ink"
          }`}
        >
          {title}{" "}
          {emphasis && <em className="italic font-normal text-accent">{emphasis}</em>}
        </h2>
        {description && (
          <p
            className={`mt-4 max-w-lg text-[15px] leading-relaxed ${
              light ? "text-white/60" : "text-graphite"
            }`}
          >
            {description}
          </p>
        )}
      </div>
      {action && (
        <Link
          href={action.href}
          className={`group inline-flex shrink-0 items-center gap-2 text-sm font-semibold ${
            light ? "text-white" : "text-ink"
          }`}
        >
          {action.label}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

export function Button({
  href,
  children,
  variant = "primary",
  type = "button",
  onClick,
  disabled,
  className = "",
}: any) {
  const variants: any = {
    primary: "bg-ink text-white hover:bg-accent",
    outline:
      "border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-white",
    light: "bg-white text-ink hover:bg-bone",
  };
  const cls = `inline-flex h-12 items-center justify-center gap-2 px-7 text-[13px] font-semibold uppercase tracking-[0.14em] transition-all ${variants[variant]} ${className}`;
  if (href)
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls}>
      {children}
    </button>
  );
}

export function PageHeader({
  eyebrow,
  title,
  emphasis,
  description,
  meta,
  crumbs,
}: any) {
  return (
    <div className="border-b border-line bg-bone-2/40">
      <div className="mx-auto max-w-[1600px] px-5 pb-12 pt-10 lg:px-10 lg:pb-16 lg:pt-14">
        {crumbs && (
          <nav className="mb-8 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-stone">
            {crumbs.map((c: any, i: number) => (
              <span key={i} className="flex items-center gap-2">
                {i > 0 && <span className="text-line">/</span>}
                {c.href ? (
                  <Link href={c.href} className="hover:text-ink">
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-ink">{c.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h1 className="mt-4 font-display text-[clamp(2.75rem,6vw,5.5rem)] font-medium leading-[0.98] tracking-[-0.03em] text-ink">
              {title}{" "}
              {emphasis && <em className="italic font-normal text-accent">{emphasis}</em>}
            </h1>
            {description && (
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-graphite">
                {description}
              </p>
            )}
          </div>
          {meta && <div className="text-sm text-stone">{meta}</div>}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, body, action }: any) {
  return (
    <div className="mx-auto max-w-md px-5 py-28 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-line bg-white text-ink">
        {icon}
      </div>
      <h2 className="mt-8 font-display text-3xl font-medium tracking-tight text-ink">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-graphite">{body}</p>
      {action && (
        <div className="mt-8">
          <Button href={action.href}>{action.label}</Button>
        </div>
      )}
    </div>
  );
}

export function Stars({
  rating,
  className = "",
}: {
  rating: number;
  className?: string;
}) {
  return (
    <span className={`inline-flex gap-0.5 ${className}`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          className={`h-3.5 w-3.5 ${i < rating ? "fill-accent" : "fill-line"}`}
        >
          <path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L10 14.9l-5.3 2.8 1.1-5.9L1.5 7.7l5.9-.8z" />
        </svg>
      ))}
    </span>
  );
}