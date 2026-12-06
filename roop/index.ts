// src/templates/beauty/roop/index.ts

export const ROOP_TEMPLATE_CONFIG = {
  id: "beauty.roop",
  name: "Roop",
  palette: {
    ink: "#1E191B",
    mutedInk: "#5C4E53",
    surface: "#FFFFFF",
    blushSoft: "#FBF2F4",
    blushCard: "#F5EBEE",
    accent: "#8E3B52",
  },
  productPage: {
    // Laptop viewports (e.g. 1280x720 / 1366x768) par image bina scroll ke fit rahe
    desktopImageMaxHeightClass: "lg:max-h-[min(540px,calc(100vh-140px))]",
  },
} as const;

export { RoopTemplate, default } from "./Template";
export type { RoopTemplateProps } from "./Template";

export { RoopShell } from "./layout/RoopShell";
export { RoopHeader } from "./layout/Header";
export { RoopFooter } from "./layout/Footer";

export { RoopHomePage } from "./pages/HomePage";
export { RoopShopPage } from "./pages/ShopPage";
export { RoopCollectionPage } from "./pages/CollectionPage";
export { RoopSubcategoryView } from "./pages/RoopSubcategoryView";
export { RoopProductPage } from "./pages/ProductPage";
export { RoopCartPage } from "./pages/CartPage";
export {
  RoopCheckoutPage,
  RoopOrderConfirmedPage,
} from "./pages/CheckoutPage";
export { RoopOrderPage } from "./pages/OrderPage";
export { RoopWishlistPage } from "./pages/WishlistPage";
export { RoopAccountPage } from "./pages/AccountPage";
export { RoopMyReviewsPage } from "./pages/MyReviewsPage";
export { RoopContactPage } from "./pages/ContactPage";
export { RoopStaticPage } from "./pages/StaticPages";

export { RoopFilterUI } from "./sections/RoopFilterUI";
export { default as FilteredVariantResultsGrid } from "./sections/FilteredVariantResultsGrid";
export { ProductCardRating } from "./sections/ProductCardRating";
export { ProductReviewsSection } from "./sections/ProductReviewsSection";
export { OrderReviewSection } from "./sections/OrderReviewSection";
export { RoopHeroSection } from "./sections/Hero";
export { RoopBannerCarousel } from "./sections/BannerCarousel";
export { RoopCategoryGrid } from "./sections/CategoryGrid";
export { RoopEditorial } from "./sections/Editorial";
export { RoopFeaturedDrops } from "./sections/FeaturedDrops";
export { RoopNewsletter } from "./sections/Newsletter";
export { SubcategoryCard } from "./sections/SubcategoryCard";
export { RoopTestimonials } from "./sections/Testimonials";

export { ProductCard } from "./ui/ProductCard";
export { RoopCartDrawer } from "./ui/CartDrawer";
export { PageHeader, EmptyState } from "./ui/primitives";