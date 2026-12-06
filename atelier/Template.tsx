// src/templates/fashion/atelier/Template.tsx

"use client";

import { useMemo } from "react";
import { CartProvider } from "@/components/cart";
import { WishlistProvider } from "@/components/wishlist";
import { StockProvider, useStockContext } from "@/components/stock";
import { AtelierShell } from "./pages/layout/AtelierShell";
import { AtelierHero } from "./sections/Hero";
import { AtelierCategoryGrid } from "./sections/CategoryGrid";
import { AtelierFeaturedDrops } from "./sections/FeaturedDrops";
import { AtelierTestimonials } from "./sections/Testimonials";
import { AtelierNewsletter } from "./sections/Newsletter";

// banner carousel
import { FashionAtelierBannerCarousel } from "./sections/BannerCarousel";

import { AtelierShopPage } from "./pages/ShopPage";
import { AtelierCollectionPage } from "./pages/CollectionPage";
import { AtelierProductPage } from "./pages/ProductPage";
import { AtelierCartPage } from "./pages/CartPage";
import {
  AtelierCheckoutPage,
  AtelierOrderConfirmedPage,
} from "./pages/CheckoutPage";

import {
  AtelierAccountPage,
  AtelierWishlistPage,
} from "./pages/AccountPage";

import {
  AtelierOrdersPage,
  AtelierOrderDetailPage,
} from "./pages/OrderPage";

import {
  AtelierAboutPage,
  AtelierLookbookPage,
} from "./pages/StaticPages";

import { FashionAtelierContactPage } from "./pages/ContactPage";

import type {
  UICategory,
  UISubcategory,
  UIProduct,
  UIReview,
  UIStore,
} from "@/lib/store-data";
import AtelierMyReviewsPage from "./pages/MyReviewsPage";

// ═══════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════
export type AtelierTemplateProps = {
  slug: string;
  page: string;
  store: UIStore;
  categories: UICategory[];
  subcategories?: UISubcategory[];
  products: UIProduct[];
  reviews: UIReview[];
  customer: {
    id: number;
    name: string;
    email: string;
    phone: string | null;
  } | null;
  banners?: any[];
  product?: UIProduct | null;
  related?: UIProduct[];
  category?: UICategory | null;
  categoryProducts?: UIProduct[];
  subcategory?: string;
  query?: string;
  filter?: string;
  redirect?: string;
  orders?: Parameters<typeof AtelierOrdersPage>[0]["orders"];
  order?: Parameters<typeof AtelierOrderConfirmedPage>[0]["order"];
};

function slugifyVal(val: string): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// ═══════════════════════════════════════════════════════
// INNER TEMPLATE
// ═══════════════════════════════════════════════════════
function TemplateInner({
  props,
  page,
}: {
  props: AtelierTemplateProps;
  page: string;
}) {
  const { stockMap } = useStockContext();
  const {
    slug,
    store,
    categories,
    subcategories = [],
    products,
    reviews,
    customer,
  } = props;
  const banners = (props as any).banners ?? [];
  const base = `/store/${slug}`;

  let content: React.ReactNode;

  switch (page) {
    case "products":
      content = (
        <AtelierShopPage
          base={base}
          products={products}
          categories={categories}
          initialQuery={props.query}
          initialFilter={props.filter}
          title={props.filter === "new" ? "New" : "All"}
          emphasis={props.filter === "new" ? "arrivals" : "pieces"}
          description="Every piece from the current drop and the archive. Limited runs — when a size is gone, it's gone."
          stockMap={stockMap}
        />
      );
      break;

    case "collection": {
      const rawFilter = String(props.filter || "").trim();
      const resolvedCategory: UICategory | null =
        props.category ||
        (rawFilter
          ? categories.find(
              (c) =>
                slugifyVal(c.slug) === slugifyVal(rawFilter) ||
                slugifyVal(c.name) === slugifyVal(rawFilter)
            ) || ({
              id: slugifyVal(rawFilter),
              name: rawFilter,
              slug: slugifyVal(rawFilter),
              description: "",
              image: "",
              count: 0,
            } as UICategory)
          : null);

      content = resolvedCategory ? (
        <AtelierCollectionPage
          key={`collection-${resolvedCategory.slug}`}
          base={base}
          storeId={(store as any)?.id}
          storeSlug={slug}
          category={resolvedCategory}
          categories={categories}
          subcategories={subcategories}
          products={props.categoryProducts ?? []}
          allProducts={products}
          initialSubcategory={props.subcategory}
          stockMap={stockMap}
        />
      ) : (
        <AtelierShopPage
          base={base}
          products={products}
          categories={categories}
          stockMap={stockMap}
        />
      );
      break;
    }


     case "my-reviews":
  content = (
    <AtelierMyReviewsPage
      base={base}
      customer={customer}
    />
  );
  break;
    case "product":
      content = (
        <AtelierProductPage
          base={base}
          product={props.product ?? null}
          related={props.related ?? []}
          reviews={reviews}
          stockMap={stockMap}
          discounts={store?.discounts ?? []}
        />
      );
      break;

    case "cart":
      content = (
        <AtelierCartPage
          base={base}
          suggestions={products.filter((p) => p.featured)}
          stockMap={stockMap}
        />
      );
      break;

    case "checkout":
      content = (
        <AtelierCheckoutPage
          base={base}
          slug={slug}
          customer={customer}
          stockMap={stockMap}
          discounts={store?.discounts ?? []}
        />
      );
      break;

    case "order-confirmed":
      content = (
        <AtelierOrderConfirmedPage
          base={base}
          order={props.order ?? null}
        />
      );
      break;

    case "account":
    case "account-login":
    case "account-register":
      content = (
        <AtelierAccountPage
          base={base}
          slug={slug}
          customer={customer}
          mode={
            page === "account-login"
              ? "login"
              : page === "account-register"
                ? "register"
                : "dashboard"
          }
          redirect={props.redirect}
          orders={props.orders ?? []}
          storeName={store.name}
        />
      );
      break;

    case "orders":
      content = (
        <AtelierOrdersPage
          base={base}
          customer={customer}
          orders={props.orders ?? []}
        />
      );
      break;

    case "order":
      content = (
        <AtelierOrderDetailPage base={base} order={props.order ?? null} />
      );
      break;

    case "wishlist":
      content = (
        <AtelierWishlistPage
          base={base}
          products={products}
          stockMap={stockMap}
        />
      );
      break;

    case "lookbook":
      content = <AtelierLookbookPage base={base} products={products} />;
      break;

    case "about":
      content = (
        <AtelierAboutPage
          base={base}
          store={store}
          templateProps={
            (store as any).sections?.find((s: any) => s.type === "about")?.props
          }
        />
      );
      break;

    case "contact":
      content = (
        <FashionAtelierContactPage
          slug={slug}
          store={store}
          customer={customer}
        />
      );
      break;

    default:
      content = (
        <>
          <FashionAtelierBannerCarousel
            store={store}
            slug={slug}
            page="home"
            banners={banners}
          />

          <AtelierHero
            store={store}
            base={base}
            spotlight={products.find((p) => p.featured) ?? null}
          />
          <AtelierCategoryGrid categories={categories} base={base} />
          <AtelierFeaturedDrops
            products={products}
            base={base}
            stockMap={stockMap}
          />
          <AtelierTestimonials reviews={reviews} />
          <AtelierNewsletter
            slug={slug}
            image={products[3]?.image ?? store.heroImage}
          />
        </>
      );
  }

  return (
    <AtelierShell
      slug={slug}
      data={{ store, categories, subcategories, products, customer, page }}
    >
      {content}
    </AtelierShell>
  );
}

// ═══════════════════════════════════════════════════════
// MAIN TEMPLATE
// ═══════════════════════════════════════════════════════
export function AtelierTemplate(props: AtelierTemplateProps) {
  const { slug, page, products, product, related, categoryProducts } = props;

  const allProductIds = useMemo(() => {
    const ids = new Set<string>();

    (products ?? []).forEach((p: any) => ids.add(String(p.id)));
    if (product?.id) ids.add(String(product.id));
    (related ?? []).forEach((p: any) => ids.add(String(p.id)));
    (categoryProducts ?? []).forEach((p: any) => ids.add(String(p.id)));

    return [...ids];
  }, [products, product, related, categoryProducts]);

  return (
    <WishlistProvider slug={slug}>
      <CartProvider storageKey={`atelier-cart:${slug}`}>
        <StockProvider slug={slug} initialProductIds={allProductIds}>
          <TemplateInner props={props} page={page} />
        </StockProvider>
      </CartProvider>
    </WishlistProvider>
  );
}

export const FashionAtelierTemplate = AtelierTemplate;
export default AtelierTemplate;
