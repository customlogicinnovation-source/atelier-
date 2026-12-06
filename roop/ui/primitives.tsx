// src/templates/beauty/roop/ui/primitives.tsx

"use client";

import React from "react";
import Link from "next/link";

export function PageHeader({
  eyebrow,
  title,
  emphasis,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  emphasis?: string;
  subtitle?: string;
}) {
  return (
    <div
      className="relative overflow-hidden border-b border-rose-200/70"
      style={{
        background:
          "linear-gradient(125deg, #FBF0EE 0%, #F6DFE2 52%, #EED0D6 100%)",
      }}
    >
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
        {eyebrow && (
          <p className="text-[10.5px] font-bold uppercase tracking-[0.22em] text-rose-900/70">
            — {eyebrow} —
          </p>
        )}
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1E191B] sm:text-4xl lg:text-[42px]">
          {title}{" "}
          {emphasis && (
            <span className="italic font-normal text-rose-800/85">
              {emphasis}
            </span>
          )}
        </h1>
        {subtitle && (
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5C4E53]">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-rose-200 bg-[#FBF0EE] text-rose-900">
        {icon}
      </div>
      <h3 className="font-display text-lg font-semibold capitalize text-[#1E191B]">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#6B5B60] sm:text-sm">
        {body}
      </p>
      {action && (
        <Link
          href={action.href}
          className="mt-5 inline-flex items-center justify-center rounded-sm bg-[#1E191B] px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-rose-900"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}