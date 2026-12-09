// src/templates/fashion/aakar/layout/AakarShell.tsx

"use client";

import { CartDrawer, Toasts } from "../../ui/CartDrawer";
import { AakarHeader } from "./Header";
import { AakarFooter } from "./Footer";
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

function Announcement({ text }: { text?: string | null }) {
  if (!text || !text.trim()) return null;
  return (
    <div className="relative w-full overflow-hidden border-b border-white/10 bg-[#0D0C0B] text-[#F7F3EC]">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-amber-400/10 to-transparent" />
      <div className="relative mx-auto flex max-w-[1600px] items-center justify-center gap-3 px-4 py-2">
        <span className="h-1 w-1 rotate-45 bg-accent" />
        <p className="animate-[aakarFadeDown_420ms_cubic-bezier(0.22,1,0.36,1)_both] text-center text-[10.5px] font-medium uppercase tracking-[0.28em]">
          {text}
        </p>
        <span className="h-1 w-1 rotate-45 bg-accent" />
      </div>
    </div>
  );
}

export function AakarShell({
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
    <div className="min-h-screen overflow-x-clip bg-bone text-ink antialiased selection:bg-ink selection:text-white">
      <Announcement text={store.announcement} />

      <AakarHeader
        props={headerProps}
        base={base}
        customer={customer}
        resolveHref={resolveHref}
        categories={data.categories}
        subcategories={data.subcategories ?? []}
        products={data.products}
      />

      <main
        key={data.page}
        className="animate-[aakarPageReveal_420ms_cubic-bezier(0.22,1,0.36,1)_both]"
      >
        {children}
      </main>

      <AakarFooter
        props={footerProps}
        base={base}
        resolveHref={resolveHref}
        store={store}
      />

      <CartDrawer base={base} />
      <Toasts />

      <style jsx global>{`
        @keyframes aakarPageReveal {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes aakarFadeDown {
          from {
            opacity: 0;
            transform: translateY(-6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes aakarCardUp {
          from {
            opacity: 0;
            transform: translateY(16px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes aakarFloat {
          0%,
          100% {
            transform: translate(0, 0) scale(1);
          }
          50% {
            transform: translate(18px, -18px) scale(1.04);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}