// src/templates/beauty/glow/pages/ConcernPage.tsx

"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import { useCart } from "@/components/cart";
import { useStockContext } from "@/components/stock";
import { ProductCard } from "../../core/primitives";
import { formatMoney } from "@/lib/format";

const CONCERN_DATA: Record<string, { title: string; desc: string; emoji: string }> = {
  hydration: { title: "Hydration", desc: "Quench thirsty skin with deeply moisturizing formulas", emoji: "💧" },
  brightening: { title: "Brightening", desc: "Even skin tone and reveal natural radiance", emoji: "✨" },
  acne: { title: "Acne Care", desc: "Clear breakouts and calm irritation", emoji: "🌿" },
  "anti-aging": { title: "Anti-Aging", desc: "Firm, smooth, and turn back the clock", emoji: "⏳" },
  glow: { title: "Glow", desc: "Luminous, dewy, glass-skin finish", emoji: "🌟" },
  sensitive: { title: "Sensitive Skin", desc: "Gentle, soothing, fragrance-free care", emoji: "🌸" },
};

export function BeautyConcernPage({
  slug,
  store,
  products = [],
  tag = "",
  stockMap: explicitStockMap = {},
}: any) {
  const { add, lines = [] } = useCart();
  const [added, setAdded] = useState<string | null>(null);

  let contextStock: Record<string, number> = {};
  try {
    const stockCtx = useStockContext();
    if (stockCtx?.stockMap) {
      contextStock = stockCtx.stockMap;
    }
  } catch {
    contextStock = {};
  }

  const liveStockMap = { ...contextStock, ...explicitStockMap };

  const cartQtyMap = useMemo(() => {
    const map: Record<string, number> = {};
    (lines || []).forEach((l: any) => {
      const pid = String(l.productId);
      map[pid] = (map[pid] || 0) + Number(l.qty || 1);
    });
    return map;
  }, [lines]);

  const concern = CONCERN_DATA[tag.toLowerCase()] || {
    title: tag,
    desc: `Curated products for ${tag}`,
    emoji: "💖",
  };

  const filtered = products.filter((p: any) =>
    p.tags?.some((t: string) => t.toLowerCase() === tag.toLowerCase())
  );

  const getEffectiveStock = (p: any) => {
    const live = liveStockMap[String(p.id)];
    if (live !== undefined) return live;
    if (p.stock !== undefined) return Number(p.stock);
    if (p.inventory !== undefined) return Number(p.inventory);
    return 999;
  };

  const handleAdd = (product: any, remaining: number) => {
    if (remaining <= 0) return;
    add({
      productId: String(product.id),
      name: product.name,
      image: product.image,
      price: Number(product.price),
      category: product.category,
    });
    setAdded(String(product.id));
    setTimeout(() => setAdded(null), 1500);
  };

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-12">
      <nav className="text-xs text-[#2A2438]/50">
        <Link href={`/store/${slug}?page=shop`} className="hover:text-pink-500">
          shop
        </Link>
        <span className="mx-2">·</span>
        <span className="text-[#2A2438]">concern: {concern.title}</span>
      </nav>

      <div className="mt-6 text-center">
        <p className="text-4xl">{concern.emoji}</p>
        <p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-pink-500">concern</p>
        <h1 className="mt-3 font-serif text-[clamp(2rem,4vw,3rem)] leading-tight tracking-tight text-[#2A2438]">
          for <span className="italic text-pink-500">{concern.title}</span>
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-sm text-[#2A2438]/60">{concern.desc}</p>
        <p className="mt-4 text-xs uppercase tracking-wider text-[#2A2438]/40">
          {filtered.length} {filtered.length === 1 ? "product" : "products"}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-pink-200 py-20 text-center">
          <p className="text-sm text-[#2A2438]/60">no products found for this concern yet.</p>
          <Link
            href={`/store/${slug}?page=shop`}
            className="mt-4 inline-block text-xs uppercase tracking-[0.15em] text-pink-500 hover:underline cursor-pointer"
          >
            browse all products →
          </Link>
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p: any) => {
            const effectiveStock = getEffectiveStock(p);
            const isOutOfStock = effectiveStock <= 0;
            const cartQty = cartQtyMap[String(p.id)] || 0;
            const remainingStock = Math.max(0, effectiveStock - cartQty);
            const isMaxStockReached = !isOutOfStock && cartQty >= effectiveStock;

            return (
              <ProductCard
                key={p.id}
                href={`/store/${slug}?page=product&product=${p.id}`}
                image={p.image}
                name={p.name}
                category={p.category}
                price={p.price}
                compareAt={p.compareAt}
                stock={effectiveStock}
                remainingStock={remainingStock}
                isOutOfStock={isOutOfStock}
                isMaxStockReached={isMaxStockReached}
                onAddToCart={() => handleAdd(p, remainingStock)}
                isAdded={added === String(p.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export default BeautyConcernPage;