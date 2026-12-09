// src/templates/fashion/aakar/ui/primitives.tsx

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
      className={`flex items-center gap-3 text-[10.5px] font-semibold uppercase tracking-[0.24em] ${
        light ? "text-white/65" : "text-stone"
      } ${className}`}
    >
      <span
        className={`h-[1.5px] w-7 rounded-full ${
          light ? "bg-accent" : "bg-accent"
        }`}
      />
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
          className={`mt-4 font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.025em] ${
            light ? "text-white" : "text-ink"
          }`}
        >
          {title}{" "}
          {emphasis && (
            <em className="italic font-normal text-accent">{emphasis}</em>
          )}
        </h2>
        {description && (
          <p
            className={`mt-4 max-w-lg text-[15px] leading-relaxed ${
              light ? "text-white/65" : "text-graphite"
            }`}
          >
            {description}
          </p>
        )}
      </div>
      {action && (
        <Link
          href={action.href}
          className={`group inline-flex shrink-0 items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition-all duration-300 ${
            light
              ? "border-white/20 bg-white/5 text-white hover:border-white hover:bg-white hover:text-ink"
              : "border-line bg-white text-ink hover:border-ink hover:bg-ink hover:text-white"
          }`}
        >
          {action.label}
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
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
    primary:
      "bg-ink text-white hover:bg-accent shadow-sm hover:shadow-md",
    outline:
      "border border-ink/25 bg-white/60 text-ink hover:border-ink hover:bg-ink hover:text-white",
    light: "bg-white text-ink hover:bg-accent hover:text-white shadow-sm",
  };
  const cls = `group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-full px-7 text-[12px] font-semibold uppercase tracking-[0.16em] transition-all duration-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${variants[variant]} ${className}`;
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
    <div className="relative overflow-hidden border-b border-line bg-gradient-to-b from-bone-2/70 to-bone">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/10 blur-[100px]" />
      <div className="relative mx-auto max-w-[1600px] px-5 pb-12 pt-10 lg:px-10 lg:pb-16 lg:pt-14">
        {crumbs && (
          <nav className="mb-8 flex flex-wrap items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-stone">
            {crumbs.map((c: any, i: number) => (
              <span key={i} className="flex items-center gap-2">
                {i > 0 && <span className="text-line">/</span>}
                {c.href ? (
                  <Link href={c.href} className="transition hover:text-ink">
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
              {emphasis && (
                <em className="italic font-normal text-accent">{emphasis}</em>
              )}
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
    <div className="mx-auto max-w-md animate-[aakarCardUp_420ms_cubic-bezier(0.22,1,0.36,1)_both] px-5 py-24 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-line bg-white text-ink shadow-sm">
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
          className={`h-3.5 w-3.5 transition-transform duration-200 ${
            i < rating ? "fill-amber-400" : "fill-line"
          }`}
        >
          <path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L10 14.9l-5.3 2.8 1.1-5.9L1.5 7.7l5.9-.8z" />
        </svg>
      ))}
    </span>
  );
}