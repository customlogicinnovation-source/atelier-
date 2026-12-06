// src/templates/beauty/roop/layout/RoopShell.tsx

"use client";

import React from "react";
import { CartProvider } from "@/components/cart";
import { RoopCartDrawer } from "../ui/CartDrawer";
import { RoopHeader } from "./Header";
import { RoopFooter } from "./Footer";
import type {
  UICategory,
  UIProduct,
  UISubcategory,
  UIStore,
} from "@/lib/store-data";

export type ShellData = {
  store: UIStore;
  categories: UICategory[];
  subcategories?: UISubcategory[];
  products: UIProduct[];
  customer: { id: number; name: string; email: string } | null;
  page: string;
};

function makeResolveHref(base: string) {
  return (href: string): string => {
    if (!href) return base;
    if (href.startsWith("http")) return href;
    if (href.startsWith("/")) return href;
    if (href.startsWith("?")) return `${base}${href}`;
    return `${base}?page=${href}`;
  };
}

function Announcement({
  text,
  bg,
  color,
}: {
  text?: string | null;
  bg?: string;
  color?: string;
}) {
  if (!text || !text.trim()) return null;
  return (
    <div
      className="w-full border-b border-black/10"
      style={{
        backgroundColor: bg || "#1C1719",
        color: color || "#F7ECEE",
      }}
    >
      <div className="mx-auto flex max-w-[1600px] items-center justify-center px-4 py-2">
        <p className="text-center text-[10.5px] font-semibold uppercase tracking-[0.2em]">
          ✦ {text} ✦
        </p>
      </div>
    </div>
  );
}

export function RoopShell({
  children,
  data,
  slug,
  discounts = [],
}: {
  children: React.ReactNode;
  data: ShellData;
  slug: string;
  discounts?: any[];
}) {
  const { store, customer } = data;
  const base = `/store/${slug}`;
  const resolveHref = makeResolveHref(base);

  const sections = ((store as any)?.sections || []) as any[];
  const headerProps = sections.find((s) => s?.type === "header")?.props;
  const footerProps = sections.find((s) => s?.type === "footer")?.props;

  return (
    <CartProvider>
      <div className="min-h-screen bg-white text-[#1E191B]">
        <Announcement
          text={store?.announcement || headerProps?.announcement}
          bg={headerProps?.announcementBg}
          color={headerProps?.announcementText}
        />

        <RoopHeader
          props={headerProps}
          base={base}
          customer={customer}
          resolveHref={resolveHref}
          categories={data.categories}
          subcategories={data.subcategories ?? []}
          products={data.products}
        />

        <main>{children}</main>

        <RoopFooter
          props={footerProps}
          base={base}
          resolveHref={resolveHref}
          store={store}
          discounts={discounts}
        />

        <RoopCartDrawer base={base} />
      </div>
    </CartProvider>
  );
}

export default RoopShell;