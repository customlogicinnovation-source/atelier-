
// src/templates/fashion/luxe/Template.tsx

"use client";

import { useMemo } from "react";
import type { ReactNode } from "react";

import { CartProvider } from "@/components/cart";
import { WishlistProvider } from "@/components/wishlist";
import { StockProvider, useStockContext } from "@/components/stock";

import type {
  UICategory,
  UISubcategory,
  UIProduct,
  UIReview,
  UIStore,
} from "@/lib/store-data";

// Layout
import { FashionLuxeShell } from "./layout/FashionLuxeShell";

// Sections
import { FashionLuxeBannerCarousel } from "./sections/BannerCarousel";

// Pages
import { FashionHomePage } from "./pages/HomePage";
import { FashionShopPage } from "./pages/ShopPage";
import { FashionCollectionPage } from "./pages/CollectionPage";
import { LuxeProductPage as FashionProductPage } from "./pages/ProductPage";
import { FashionCartPage } from "./pages/CartPage";
import { FashionCheckoutPage } from "./pages/CheckoutPage";
import { FashionOrderPage } from "./pages/OrderPage";
import { FashionOrdersListPage } from "./pages/OrdersListPage";
import { FashionAccountPage } from "./pages/AccountPage";
import { FashionWishlistPage } from "./pages/WishlistPage";
import { FashionAboutPage } from "./pages/AboutPage";
import { FashionContactPage } from "./pages/ContactPage";
import { FashionSearchPage } from "./pages/SearchPage";

// ======================================================
// TYPES
// ======================================================

export type FashionLuxeTemplateProps = {
  slug: string;
  page: string;

  store: UIStore;

  categories: UICategory[];
  subcategories?: UISubcategory[];

  products: UIProduct[];
  reviews?: UIReview[];

  customer: any;

  banners?: any[];

  product?: UIProduct | null;
  related?: UIProduct[];

  category?: UICategory | null;
  categoryProducts?: UIProduct[];

  subcategory?: string;

  query?: string;
  filter?: string;
  redirect?: string;

  orders?: any[];
  order?: any;
};

// ======================================================
// HELPERS
// ======================================================

function slugifyVal(value: unknown): string {
  let raw = String(value ?? "").trim();

  try {
    raw = decodeURIComponent(raw);
  } catch {
    // Keep original value if decoding fails.
  }

  return raw
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// ======================================================
// INNER TEMPLATE
// ======================================================

function TemplateInner({
  props,
  page,
}: {
  props: FashionLuxeTemplateProps;
  page: string;
}) {
  const { stockMap } = useStockContext();

  const {
    store,
    categories,
    products,
    customer,
  } = props;

  // Resolve tenant slug safely.
  const resolvedSlug =
    props.slug && props.slug !== "undefined"
      ? props.slug
      : store?.slug || "";

  const base = resolvedSlug
    ? `/store/${resolvedSlug}`
    : "";

  const subcategories = props.subcategories ?? [];
  const banners = props.banners ?? [];
  const reviews = props.reviews ?? [];
  const discounts = store?.discounts ?? [];

  let content: ReactNode;

  switch (page) {
    // ------------------------------------------
    // SHOP / PRODUCTS
    // ------------------------------------------

    case "products":
    case "shop": {
      content = ( 
        <FashionShopPage
          base={base}
          storeId={store?.id}
          storeSlug={resolvedSlug}
          products={products}
          categories={categories}
          initialQuery={props.query}
          initialCategory={props.filter}
          stockMap={stockMap}
        
        />
      );

      break;
    }

    // ------------------------------------------
    // COLLECTION
    // ------------------------------------------

    case "collection": {
      const rawFilter = String(props.filter || "").trim();

      const resolvedCategory: UICategory | null =
        props.category ??
        (rawFilter
          ? categories.find(
              (category) =>
                slugifyVal(category.slug) === slugifyVal(rawFilter) ||
                slugifyVal(category.name) === slugifyVal(rawFilter)
            ) ?? null
          : null);

      const collectionProducts =
        Array.isArray(props.categoryProducts) &&
        props.categoryProducts.length > 0
          ? props.categoryProducts
          : products;

      content = resolvedCategory ? (
        <FashionCollectionPage
          key={`collection-${resolvedCategory.slug}`}
          slug={resolvedSlug}
          store={store}
          products={collectionProducts}
          categories={categories}
          subcategories={subcategories}
          categorySlug={resolvedCategory.slug}
          initialSubcategory={props.subcategory}
          stockMap={stockMap}
        />
      ) : (
        <FashionShopPage
          base={base}
          storeId={store?.id}
          storeSlug={resolvedSlug}
          products={products}
          categories={categories}
          stockMap={stockMap}
        />
      );

      break;
    }

    // ------------------------------------------
    // PRODUCT DETAILS
    // ------------------------------------------

    case "product": {
      content = (
        <FashionProductPage
          base={base}
          slug={resolvedSlug}
          product={props.product ?? null}
          related={props.related ?? []}
          reviews={reviews}
          stockMap={stockMap}
          discounts={discounts}
        />
      );

      break;
    }

    // ------------------------------------------
    // CART
    // ------------------------------------------

    case "cart": {
      content = (
        <FashionCartPage
          slug={resolvedSlug}
          store={store}
          customer={customer}
          stockMap={stockMap}
        />
      );

      break;
    }

    // ------------------------------------------
    // CHECKOUT
    // ------------------------------------------

    case "checkout": {
      content = (
        <FashionCheckoutPage
          slug={resolvedSlug}
          store={store}
          customer={customer}
          stockMap={stockMap}
          discounts={discounts}
        />
      );

      break;
    }

    // ------------------------------------------
    // ORDER CONFIRMATION
    // ------------------------------------------

    case "order-confirmed":
    case "order": {
      content = (
        <FashionOrderPage
          slug={resolvedSlug}
          store={store}
          orderId={props.order?.orderNumber ?? ""}
          order={props.order}
        />
      );

      break;
    }

    // ------------------------------------------
    // ORDERS LIST
    // ------------------------------------------

    case "orders": {
      content = (
        <FashionOrdersListPage
          slug={resolvedSlug}
          store={store}
          customer={customer}
          orders={props.orders ?? []}
        />
      );

      break;
    }

    // ------------------------------------------
    // ACCOUNT
    // ------------------------------------------

    case "account":
    case "account-login":
    case "account-register": {
      content = (
        <FashionAccountPage
          slug={resolvedSlug}
          store={store}
          customer={customer}
          redirectTo={props.redirect}
          reason={props.redirect ? "checkout" : undefined}
        />
      );

      break;
    }

    // ------------------------------------------
    // WISHLIST
    // ------------------------------------------

    case "wishlist": {
      content = (
        <FashionWishlistPage
          slug={resolvedSlug}
          store={store}
          products={products}
          stockMap={stockMap}
        />
      );

      break;
    }

    // ------------------------------------------
    // ABOUT
    // ------------------------------------------

    case "about": {
      content = (
        <FashionAboutPage
          slug={resolvedSlug}
          store={store}
        />
      );

      break;
    }

    // ------------------------------------------
    // CONTACT
    // ------------------------------------------

    case "contact": {
      content = (
        <FashionContactPage
          slug={resolvedSlug}
          store={store}
          customer={customer}
        />
      );

      break;
    }

    // ------------------------------------------
    // SEARCH
    // ------------------------------------------

    case "search": {
      content = (
        <FashionSearchPage
          slug={resolvedSlug}
          store={store}
          products={products}
          query={props.query}
          stockMap={stockMap}
        />
      );

      break;
    }

    // ------------------------------------------
    // HOME PAGE
    // ------------------------------------------

    default: {
      content = (
        <>
          <FashionLuxeBannerCarousel
            store={store}
            slug={resolvedSlug}
            page="home"
            banners={banners}
          />

          <FashionHomePage
            slug={resolvedSlug}
            store={store}
            products={products}
            categories={categories}
            stockMap={stockMap}
          />
        </>
      );

      break;
    }
  }

  return (
    <FashionLuxeShell
      slug={resolvedSlug}
      store={store}
      customer={customer}
      products={products}
      categories={categories}
      subcategories={subcategories}
    >
      {content}
    </FashionLuxeShell>
  );
}

// ======================================================
// MAIN TEMPLATE
// ======================================================

export function FashionLuxeTemplate(
  props: FashionLuxeTemplateProps
) {
  const {
    slug,
    page,
    store,
    products,
    product,
    related,
    categoryProducts,
  } = props;

  const resolvedSlug =
    slug && slug !== "undefined"
      ? slug
      : store?.slug || "";

  // Collect all product IDs for live stock tracking.
  const allProductIds = useMemo(() => {
    const ids = new Set<string>();

    (products ?? []).forEach((item) => {
      if (item?.id != null) {
        ids.add(String(item.id));
      }
    });

    if (product?.id != null) {
      ids.add(String(product.id));
    }

    (related ?? []).forEach((item) => {
      if (item?.id != null) {
        ids.add(String(item.id));
      }
    });

    (categoryProducts ?? []).forEach((item) => {
      if (item?.id != null) {
        ids.add(String(item.id));
      }
    });

    return [...ids];
  }, [products, product, related, categoryProducts]);

  return (
    <WishlistProvider slug={resolvedSlug}>
      <CartProvider
        storageKey={`luxe-cart:${resolvedSlug}`}
      >
        <StockProvider
          slug={resolvedSlug}
          initialProductIds={allProductIds}
        >
          <TemplateInner
            props={props}
            page={page}
          />
        </StockProvider>
      </CartProvider>
    </WishlistProvider>
  );
}

export const FashionLuxe = FashionLuxeTemplate;

export default FashionLuxeTemplate;



// // src/templates/fashion/luxe/Template.tsx
// "use client";

// import { useMemo } from "react";
// import { CartProvider } from "@/components/cart";
// import { WishlistProvider } from "@/components/wishlist";
// import { StockProvider, useStockContext } from "@/components/stock";
// import { FashionLuxeShell } from "./layout/FashionLuxeShell";

// // ═══ sections ═══
// import { FashionLuxeBannerCarousel } from "./sections/BannerCarousel";

// // ═══ pages ═══
// import { FashionHomePage } from "./pages/HomePage";
// import { FashionShopPage } from "./pages/ShopPage";
// import { FashionCollectionPage } from "./pages/CollectionPage";
// import { FashionProductPage } from "./pages/ProductPage";
// import { FashionCartPage } from "./pages/CartPage";
// import { FashionCheckoutPage } from "./pages/CheckoutPage";
// import { FashionOrderPage } from "./pages/OrderPage";
// import { FashionOrdersListPage } from "./pages/OrdersListPage";
// import { FashionAccountPage } from "./pages/AccountPage";
// import { FashionWishlistPage } from "./pages/WishlistPage";
// import { FashionAboutPage } from "./pages/AboutPage";
// import { FashionContactPage } from "./pages/ContactPage";
// import { FashionSearchPage } from "./pages/SearchPage";

// export type FashionLuxeTemplateProps = {
//   slug: string;
//   page: string;
//   store: any;
//   categories: any[];
//   subcategories?: any[];
//   products: any[];
//   reviews?: any[];
//   customer: any;
//   banners?: any[];
//   product?: any | null;
//   related?: any[];
//   category?: any | null;
//   categoryProducts?: any[];
//   subcategory?: string;
//   query?: string;
//   filter?: string;
//   redirect?: string;
//   orders?: any[];
//   order?: any;
// };

// // ═══════════════════════════════════════════════════════
// // inner template
// // ═══════════════════════════════════════════════════════
// function TemplateInner({
//   props,
//   page,
// }: {
//   props: FashionLuxeTemplateProps;
//   page: string;
// }) {
//   const { stockMap } = useStockContext();

//   const {
//     slug,
//     store,
//     categories,
//     products,
//     customer,
//   } = props;

//   const resolvedSlug =
//     slug && slug !== "undefined" ? slug : store?.slug || "";
//   const base = resolvedSlug ? `/store/${resolvedSlug}` : "";

//   const subcategories = (props as any).subcategories ?? [];
//   const banners = (props as any).banners ?? [];
//   const discounts = store?.discounts ?? (props as any).discounts ?? [];

//   let content: React.ReactNode;

//   switch (page) {
//     case "products":
//     case "shop":
//       content = (
//         <FashionShopPage
//           base={base}
//           storeId={store?.id}
//           storeSlug={resolvedSlug}
//           products={products}
//           categories={categories}
//           initialQuery={props.query}
//           initialCategory={props.filter}
//           stockMap={stockMap}
//         />
//       );
//       break;

//     case "collection": {
//       const collectionSourceProducts =
//         Array.isArray(props.categoryProducts) && props.categoryProducts.length > 0
//           ? props.categoryProducts
//           : products;

//       content = props.category ? (
//         <FashionCollectionPage
//           slug={resolvedSlug}
//           store={store}
//           products={collectionSourceProducts}
//           categories={categories}
//           subcategories={subcategories}
//           categorySlug={props.category.slug}
//           initialSubcategory={props.subcategory}
//           stockMap={stockMap}
//         />
//       ) : (
//         <FashionShopPage
//           base={base}
//           storeId={store?.id}
//           storeSlug={resolvedSlug}
//           products={products}
//           categories={categories}
//           stockMap={stockMap}
//         />
//       );
//       break;
//     }

//   case "product":
//       content = (
//         <FashionProductPage
//           slug={resolvedSlug}
//           store={store}
//           product={props.product}
//           relatedProducts={props.related ?? []}
//           stockMap={stockMap}
//         />
//       );
//       break;

//     case "cart":
//       content = (
//         <FashionCartPage
//           slug={resolvedSlug}
//           store={store}
//           customer={customer}
//           stockMap={stockMap}
//         />
//       );
//       break;

//     case "checkout":
//       content = (
//         <FashionCheckoutPage
//           slug={resolvedSlug}
//           store={store}
//           customer={customer}
//           stockMap={stockMap}
//           discounts={discounts}
//         />
//       );
//       break;

//     case "order-confirmed":
//     case "order":
//       content = (
//         <FashionOrderPage
//           slug={resolvedSlug}
//           store={store}
//           orderId={props.order?.orderNumber ?? ""}
//           order={props.order}
//         />
//       );
//       break;

//     case "orders":
//       content = (
//         <FashionOrdersListPage
//           slug={resolvedSlug}
//           store={store}
//           customer={customer}
//           orders={props.orders ?? []}
//         />
//       );
//       break;

//     case "account":
//     case "account-login":
//     case "account-register":
//       content = (
//         <FashionAccountPage
//           slug={resolvedSlug}
//           store={store}
//           customer={customer}
//           redirectTo={props.redirect}
//           reason={props.redirect ? "checkout" : undefined}
//         />
//       );
//       break;

//     case "wishlist":
//       content = (
//         <FashionWishlistPage
//           slug={resolvedSlug}
//           store={store}
//           products={products}
//           stockMap={stockMap}
//         />
//       );
//       break;

//     case "about":
//       content = <FashionAboutPage slug={resolvedSlug} store={store} />;
//       break;

//     case "contact":
//       content = (
//         <FashionContactPage
//           slug={resolvedSlug}
//           store={store}
//           customer={customer}
//         />
//       );
//       break;

//     case "search":
//       content = (
//         <FashionSearchPage
//           slug={resolvedSlug}
//           store={store}
//           products={products}
//           query={props.query}
//           stockMap={stockMap}
//         />
//       );
//       break;

//     default:
//       content = (
//         <>
//           <FashionLuxeBannerCarousel
//             store={store}
//             slug={resolvedSlug}
//             page="home"
//             banners={banners}
//           />
//           <FashionHomePage
//             slug={resolvedSlug}
//             store={store}
//             products={products}
//             categories={categories}
//             stockMap={stockMap}
//           />
//         </>
//       );
//   }

//   return (
//     <FashionLuxeShell
//       slug={resolvedSlug}
//       store={store}
//       customer={customer}
//       products={products}
//       categories={categories}
//       subcategories={subcategories}
//     >
//       {content}
//     </FashionLuxeShell>
//   );
// }

// // ═══════════════════════════════════════════════════════
// // outer template
// // ═══════════════════════════════════════════════════════
// export function FashionLuxeTemplate(props: FashionLuxeTemplateProps) {
//   const { slug, page, store, products, product, related, categoryProducts } = props;
//   const resolvedSlug =
//     slug && slug !== "undefined" ? slug : store?.slug || "";

//   const allProductIds = useMemo(() => {
//     const ids = new Set<string>();

//     (products ?? []).forEach((p: any) => ids.add(String(p.id)));
//     if (product?.id) ids.add(String(product.id));
//     (related ?? []).forEach((p: any) => ids.add(String(p.id)));
//     (categoryProducts ?? []).forEach((p: any) => ids.add(String(p.id)));

//     return [...ids];
//   }, [products, product, related, categoryProducts]);

//   return (
//     <WishlistProvider slug={resolvedSlug}>
//       <CartProvider storageKey={`luxe-cart:${resolvedSlug}`}>
//         <StockProvider
//           slug={resolvedSlug}
//           initialProductIds={allProductIds}
//         >
//           <TemplateInner props={props} page={page} />
//         </StockProvider>
//       </CartProvider>
//     </WishlistProvider>
//   );
// }

// export default FashionLuxeTemplate;