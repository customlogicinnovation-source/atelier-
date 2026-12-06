// src/templates/beauty/roop/Template.tsx

"use client";

import React from "react";
import type {
  UICategory,
  UIProduct,
  UISubcategory,
  UIReview,
  UIStore,
} from "@/lib/store-data";
import { RoopShell } from "./layout/RoopShell";
import { RoopHomePage } from "./pages/HomePage";
import { RoopShopPage } from "./pages/ShopPage";
import { RoopCollectionPage } from "./pages/CollectionPage";
import { RoopProductPage } from "./pages/ProductPage";
import { RoopCartPage } from "./pages/CartPage";
import {
  RoopCheckoutPage,
  RoopOrderConfirmedPage,
} from "./pages/CheckoutPage";
import { RoopOrderPage } from "./pages/OrderPage";
import { RoopWishlistPage } from "./pages/WishlistPage";
import { RoopAccountPage } from "./pages/AccountPage";
import { RoopMyReviewsPage } from "./pages/MyReviewsPage";
import { RoopContactPage } from "./pages/ContactPage";
import { RoopStaticPage } from "./pages/StaticPages";

export interface RoopTemplateProps {
  page?: string;
  base: string;
  store?: UIStore | any;
  storeId?: string;
  storeSlug?: string;
  storeName?: string;
  customer?: { id: number; name: string; email: string; phone?: string | null } | null;
  products?: UIProduct[];
  categories?: UICategory[];
  subcategories?: UISubcategory[];
  category?: UICategory | null;
  product?: UIProduct | null;
  related?: UIProduct[];
  reviews?: UIReview[];
  orders?: any[];
  order?: any | null;
  stockMap?: Record<string, number>;
  discounts?: any[];
  initialCategory?: string;
  initialSubcategory?: string;
  initialQuery?: string;
  initialFilter?: string;
  useShell?: boolean;
}

export function RoopTemplate(props: RoopTemplateProps) {
  const {
    page = "home",
    base,
    store = null,
    storeSlug,
    storeName = "ROOP",
    customer = null,
    products = [],
    categories = [],
    subcategories = [],
    category = null,
    product = null,
    related = [],
    reviews = [],
    orders = [],
    order = null,
    stockMap = {},
    discounts = [],
    initialCategory,
    initialSubcategory,
    initialQuery,
    initialFilter,
    useShell = false,
  } = props;

  const resolvedSlug =
    storeSlug ||
    String(base || "")
      .replace(/^\/store\//i, "")
      .replace(/^\/+/, "")
      .split("/")[0]
      .split("?")[0]
      .trim();

  const resolvedStoreObj =
    store || {
      name: storeName || "ROOP",
    };

  const resolvedStoreName = storeName || resolvedStoreObj?.name || "ROOP";

  const activeCategory: UICategory =
    category ||
    (initialCategory
      ? categories.find(
          (c) =>
            c.slug.toLowerCase() === initialCategory.toLowerCase() ||
            c.name.toLowerCase() === initialCategory.toLowerCase()
        ) || {
          id: initialCategory,
          name: initialCategory,
          slug: initialCategory,
          description: null,
          image: null,
          count: 0,
        }
      : categories[0] || {
          id: "beauty",
          name: "Beauty",
          slug: "beauty",
          description: null,
          image: null,
          count: 0,
        });

  const activeSubcategory: UISubcategory | null = initialSubcategory
    ? subcategories.find(
        (s) =>
          s.slug.toLowerCase() === initialSubcategory.toLowerCase() ||
          s.name.toLowerCase() === initialSubcategory.toLowerCase()
      ) || null
    : null;

  const renderPageContent = () => {
    switch (page) {
      case "products":
      case "shop":
        return (
          <RoopShopPage
            base={base}
            storeName={resolvedStoreName}
            products={products}
            categories={categories}
            subcategories={subcategories}
            stockMap={stockMap}
            discounts={discounts}
            initialQuery={initialQuery}
            initialFilter={initialFilter}
          />
        );

      case "collection":
      case "category":
        return (
          <RoopCollectionPage
            base={base}
            storeName={resolvedStoreName}
            category={activeCategory}
            subcategory={activeSubcategory}
            categories={categories}
            subcategories={subcategories}
            products={products}
            stockMap={stockMap}
            discounts={discounts}
          />
        );

      case "product":
        return (
          <RoopProductPage
            base={base}
            slug={resolvedSlug}
            product={product}
            related={related.length > 0 ? related : products.slice(0, 6)}
            reviews={reviews}
            stockMap={stockMap}
            discounts={discounts}
          />
        );

      case "cart":
        return (
          <RoopCartPage
            base={base}
            products={products}
            stockMap={stockMap}
          />
        );

      case "checkout":
        return (
          <RoopCheckoutPage
            base={base}
            slug={resolvedSlug}
            customer={customer}
            stockMap={stockMap}
            discounts={discounts}
          />
        );

      case "order-confirmed":
        return <RoopOrderConfirmedPage base={base} order={order} />;

      case "orders":
      case "order":
        return (
          <RoopOrderPage
            base={base}
            slug={resolvedSlug}
            order={order}
            orders={orders}
          />
        );

      case "wishlist":
        return (
          <RoopWishlistPage
            base={base}
            products={products}
            stockMap={stockMap}
            discounts={discounts}
          />
        );
case "account":
      case "account-register":
      case "account-login":
      case "login":
      case "register":
        return (
          <RoopAccountPage
            base={base}
            slug={resolvedSlug}
            customer={customer}
            mode={page === "account" ? "dashboard" : page}
            storeName={resolvedStoreName}
            orders={orders}
            products={products}
            stockMap={stockMap}
            discounts={discounts}
          />
        );


        case "my-reviews":
      case "reviews":
        return (
          <RoopMyReviewsPage
            base={base}
            slug={resolvedSlug}
            customer={customer}
            reviews={reviews}
          />
        );

      case "contact":
        return (
          <RoopContactPage
            base={base}
            slug={resolvedSlug}
            store={resolvedStoreObj}
          />
        );

      case "about":
      case "privacy":
      case "privacy-policy":
      case "terms":
      case "terms-of-service":
        return (
          <RoopStaticPage
            page={page}
            base={base}
            store={resolvedStoreObj}
          />
        );

      case "home":
      default:
        return (
          <RoopHomePage
            base={base}
            storeName={resolvedStoreName}
            products={products}
            categories={categories}
            subcategories={subcategories}
            stockMap={stockMap}
            discounts={discounts}
          />
        );
    }
  };

  if (useShell && resolvedSlug) {
    return (
      <RoopShell
        slug={resolvedSlug}
        discounts={discounts}
        data={{
          store: resolvedStoreObj,
          categories,
          subcategories,
          products,
          customer,
          page,
        }}
      >
        {renderPageContent()}
      </RoopShell>
    );
  }

  return renderPageContent();
}

export default RoopTemplate;
