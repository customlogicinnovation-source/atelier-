"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useCart } from "@/components/cart";
import { useStockContext } from "@/components/stock";
import { ProductCard } from "../../core/primitives";
import { formatMoney } from "@/lib/format";

export function BeautySearchPage({
  slug,
  store,
  products = [],
  query: initialQuery,
  stockMap: explicitStockMap = {},
}: any) {
  const { add, lines = [] } = useCart();
  const [query, setQuery] = useState(initialQuery || "");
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

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return products.filter((p: any) =>
      [p.name, p.category, p.description].filter(Boolean).join(" ").toLowerCase().includes(q)
    );
  }, [query, products]);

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
    <div className="mx-auto max-w-[1400px] px-6 py-16">
      <div className="text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] text-pink-500">search</p>
        <h1 className="mt-3 font-serif text-[clamp(2rem,4vw,3rem)] leading-tight tracking-tight text-[#2A2438]">
          find your <span className="italic text-pink-500">glow</span>
        </h1>
      </div>

      <div className="mx-auto mt-8 flex max-w-2xl items-center gap-3 border-b-2 border-pink-200 pb-3">
        <Search className="h-5 w-5 text-pink-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
          placeholder="search products…"
          className="w-full bg-transparent text-lg text-[#2A2438] outline-none placeholder:text-[#2A2438]/40"
        />
      </div>

      {query.trim() && (
        <p className="mt-6 text-center text-[11px] uppercase tracking-[0.24em] text-[#2A2438]/40">
          {results.length} {results.length === 1 ? "result" : "results"}
        </p>
      )}

      {results.length > 0 && (
        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((p: any) => {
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

      {query.trim() && results.length === 0 && (
        <div className="mt-16 text-center">
          <p className="text-sm text-[#2A2438]/60">no products match your search.</p>
          <Link
            href={`/store/${slug}?page=shop`}
            className="mt-4 inline-block text-xs uppercase tracking-[0.15em] text-pink-500 hover:underline cursor-pointer"
          >
            browse all products →
          </Link>
        </div>
      )}
    </div>
  );
}

export default BeautySearchPage;