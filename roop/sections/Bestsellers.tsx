// src/templates/beauty/glow/sections/Bestsellers.tsx

"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  Section,
  SectionHeader,
  ProductCard,
  Grid,
} from "../../core/primitives";
import { useCart } from "@/components/cart";
import { useStockContext } from "@/components/stock";

export function Bestsellers({ props }: { props: any }) {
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

  const liveStockMap = { ...contextStock, ...(props?.stockMap || {}) };

  const cartQtyMap = useMemo(() => {
    const map: Record<string, number> = {};
    (lines || []).forEach((l: any) => {
      const pid = String(l.productId ?? l.id ?? l._id ?? "");
      if (pid) {
        map[pid] = (map[pid] || 0) + Number(l.qty || 1);
      }
    });
    return map;
  }, [lines]);

  const basePath = props?.basePath || "";
  const data = props?.data || {};
  const products = (data.featuredProducts || data.products || []).slice(0, 8);

  if (products.length === 0) return null;

  const getEffectiveStock = (p: any): number => {
    const pId = String(p.id ?? p._id ?? p.productId ?? "");
    const live = liveStockMap[pId] ?? liveStockMap[p.id];
    if (live !== undefined && live !== null) return Number(live);
    if (p.stock !== undefined && p.stock !== null) return Number(p.stock);
    if (p.inventory !== undefined && p.inventory !== null) return Number(p.inventory);
    return 999;
  };

  const handleAdd = (product: any) => {
    const pId = String(product.id ?? product._id ?? product.productId ?? "");
    const effectiveStock = getEffectiveStock(product);
    const inCart = cartQtyMap[pId] || 0;

    if (effectiveStock <= 0 || inCart >= effectiveStock) {
      return;
    }
add({
  productId: pId,
  name: product.name,
  image: product.image,
  price: Number(product.price),
  category: product.category,
} as any);
    setAdded(pId);
    setTimeout(() => setAdded(null), 1500);
  };

  return (
    <Section>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeader
          eyebrow="curated for you"
          title="our"
          highlight="bestsellers"
          subtitle="the most-loved rituals from our collection, chosen by thousands."
          align="left"
        />

        <Link
          href={`${basePath}?page=shop`}
          className="group inline-flex items-center gap-2 rounded-full border border-[#2A2438]/15 bg-white px-6 py-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#2A2438] transition hover:border-pink-500 hover:text-pink-500 cursor-pointer"
        >
          view all
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div className={`mt-12 ${Grid.products}`}>
        {products.map((p: any) => {
          const pId = String(p.id ?? p._id ?? p.productId ?? "");
          const effectiveStock = getEffectiveStock(p);
          const isOutOfStock = effectiveStock <= 0;
          const cartQty = cartQtyMap[pId] || 0;
          const remainingStock = Math.max(0, effectiveStock - cartQty);
          const isMaxStockReached = !isOutOfStock && cartQty >= effectiveStock;

          return (
            <ProductCard
              key={pId}
              href={`${basePath}?page=product&product=${pId}`}
              image={p.image}
              name={p.name}
              category={p.category}
              price={p.price}
              compareAt={p.compareAt}
              stock={effectiveStock}
              remainingStock={remainingStock}
              isOutOfStock={isOutOfStock}
              isMaxStockReached={isMaxStockReached}
              onAddToCart={() => handleAdd(p)}
              isAdded={added === pId}
            />
          );
        })}
      </div>
    </Section>
  );
}

export default Bestsellers;