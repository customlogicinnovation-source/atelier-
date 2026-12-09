// src/templates/fashion/aakar/Template.tsx

"use client";

import { useMemo } from "react";
import { CartProvider } from "@/components/cart";
import { WishlistProvider } from "@/components/wishlist";
import { StockProvider, useStockContext } from "@/components/stock";
import { AakarShell } from "./pages/layout/AakarShell";
import { AakarHero } from "./sections/Hero";
import { AakarCategoryGrid } from "./sections/CategoryGrid";
import { AakarFeaturedDrops } from "./sections/FeaturedDrops";
import { AakarEditorial } from "./sections/Editorial";
import { AakarTestimonials } from "./sections/Testimonials";
import { AakarNewsletter } from "./sections/Newsletter";
import { FashionAakarBannerCarousel } from "./sections/BannerCarousel";

import { AakarShopPage } from "./pages/ShopPage";
import { AakarCollectionPage } from "./pages/CollectionPage";
import { AakarProductPage } from "./pages/ProductPage";
import { AakarCartPage } from "./pages/CartPage";
import {
  AakarCheckoutPage,
  AakarOrderConfirmedPage,
} from "./pages/CheckoutPage";
import {
  AakarAccountPage,
  AakarWishlistPage,
} from "./pages/AccountPage";
import {
  AakarOrdersPage,
  AakarOrderDetailPage,
} from "./pages/OrderPage";
import {
  AakarAboutPage,
  AakarLookbookPage,
} from "./pages/StaticPages";
import { FashionAakarContactPage } from "./pages/ContactPage";
import AakarMyReviewsPage from "./pages/MyReviewsPage";

import type {
  UICategory,
  UISubcategory,
  UIProduct,
  UIReview,
  UIStore,
} from "@/lib/store-data";

export type AakarTemplateProps = {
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
  orders?: Parameters<typeof AakarOrdersPage>[0]["orders"];
  order?: Parameters<typeof AakarOrderConfirmedPage>[0]["order"];
};

function slugifyVal(val: string): string {
  return String(val || "")
    .toLowerCase()
    .trim()
    .replace(/&/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function TemplateInner({
  props,
  page,
}: {
  props: AakarTemplateProps;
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
        <AakarShopPage
          base={base}
          storeId={(store as any)?.id}
          storeSlug={slug}
          products={products}
          categories={categories}
          initialQuery={props.query}
          initialFilter={props.filter}
          title={props.filter === "new" ? "New" : "All"}
          emphasis={props.filter === "new" ? "silhouettes" : "editions"}
          description="Architectural cuts, fluid drapes, and limited-edition pieces crafted for modern wardrobes."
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
            ) ||
            ({
              id: slugifyVal(rawFilter),
              name: rawFilter,
              slug: slugifyVal(rawFilter),
              description: "",
              image: "",
              count: 0,
            } as UICategory)
          : null);

      content = resolvedCategory ? (
        <AakarCollectionPage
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
        <AakarShopPage
          base={base}
          storeId={(store as any)?.id}
          storeSlug={slug}
          products={products}
          categories={categories}
          stockMap={stockMap}
        />
      );
      break;
    }

    case "my-reviews":
      content = (
        <AakarMyReviewsPage base={base} slug={slug} customer={customer} />
      );
      break;

    case "product":
      content = (
        <AakarProductPage
          base={base}
          slug={slug}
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
        <AakarCartPage
          base={base}
          suggestions={products.filter((p) => p.featured)}
          stockMap={stockMap}
        />
      );
      break;

    case "checkout":
      content = (
        <AakarCheckoutPage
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
        <AakarOrderConfirmedPage base={base} order={props.order ?? null} />
      );
      break;

    case "account":
    case "account-login":
    case "account-register":
      content = (
        <AakarAccountPage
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
        <AakarOrdersPage
          base={base}
          customer={customer}
          orders={props.orders ?? []}
        />
      );
      break;

    case "order":
      content = (
        <AakarOrderDetailPage base={base} order={(props.order as any) ?? null} />
      );
      break;

    case "wishlist":
      content = (
        <AakarWishlistPage
          base={base}
          products={products}
          stockMap={stockMap}
        />
      );
      break;

    case "lookbook":
      content = <AakarLookbookPage base={base} products={products} />;
      break;

    case "about":
      content = (
        <AakarAboutPage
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
        <FashionAakarContactPage
          slug={slug}
          store={store}
          customer={customer}
        />
      );
      break;

    default:
      content = (
        <>
          <FashionAakarBannerCarousel
            store={store}
            slug={slug}
            page="home"
            banners={banners}
          />
          <AakarHero
            store={store}
            base={base}
            spotlight={products.find((p) => p.featured) ?? null}
          />
          <AakarCategoryGrid categories={categories} base={base} />
          <AakarFeaturedDrops
            products={products}
            base={base}
            stockMap={stockMap}
          />
          <AakarEditorial store={store} base={base} products={products} />
          <AakarTestimonials reviews={reviews} />
          <AakarNewsletter
            slug={slug}
            image={products[3]?.image ?? store.heroImage}
          />
        </>
      );
  }

  return (
    <AakarShell
      slug={slug}
      data={{ store, categories, subcategories, products, customer, page }}
    >
      {content}
    </AakarShell>
  );
}

export function AakarTemplate(props: AakarTemplateProps) {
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
      <CartProvider storageKey={`aakar-cart:${slug}`}>
        <StockProvider slug={slug} initialProductIds={allProductIds}>
          <TemplateInner props={props} page={page} />
        </StockProvider>
      </CartProvider>
    </WishlistProvider>
  );
}

export const FashionAakarTemplate = AakarTemplate;
export default AakarTemplate;