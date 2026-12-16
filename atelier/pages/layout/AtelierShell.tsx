// src/templates/fashion/atelier/layout/AtelierShell.tsx

"use client";

import { CartDrawer, Toasts } from "../../ui/CartDrawer";
import { AtelierHeader } from "./Header";
import { AtelierFooter } from "./Footer";
import type { UICategory, UIProduct, UISubcategory, UIStore } from "@/lib/store-data";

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

function Announcement({ text }: { text?: string | null }) {
  if (!text || !text.trim()) return null;
  return (
    <div className="w-full bg-[#f5f0e8] text-black border-b border-black/10">
      <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-2.5">
        <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-center">
          {text}
        </p>
      </div>
    </div>
  );
}

export function AtelierShell({
  children,
  data,
  slug,
}: {
  children: React.ReactNode;
  data: ShellData;
  slug: string;
}) {
  const { store, customer } = data;
  const base = `/store/${slug}`;
  const resolveHref = makeResolveHref(base);

  const sections = (store.sections || []) as any[];
  const headerProps = sections.find((s) => s.type === "header")?.props;
  const footerProps = sections.find((s) => s.type === "footer")?.props;

  return (
    <div className="min-h-screen bg-bone text-ink">
      <Announcement text={store.announcement} />

      <AtelierHeader
        props={headerProps}
        base={base}
        customer={customer}
        resolveHref={resolveHref}
        categories={data.categories}
        subcategories={data.subcategories ?? []}
        products={data.products}
      />

      <main>{children}</main>

      <AtelierFooter
        props={footerProps}
        base={base}
        resolveHref={resolveHref}
        store={store}
      />

      <CartDrawer base={base} />
      <Toasts />
    </div>
  );
}