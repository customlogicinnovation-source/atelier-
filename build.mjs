// build.mjs
import esbuild from "esbuild";

const BRIDGED_EXPORTS = [
  // React & JSX
  "useState",
  "useEffect",
  "useMemo",
  "useCallback",
  "useRef",
  "useContext",
  "createContext",
  "forwardRef",
  "createElement",
  "cloneElement",
  "isValidElement",
  "Fragment",
  "Suspense",
  "Children",
  "memo",
  "lazy",
  "jsx",
  "jsxs",
  "jsxDEV",

  // Next.js
  "Link",
  "useRouter",
  "usePathname",
  "useSearchParams",
  "useParams",
  "notFound",
  "redirect",

  // Store & Cart / Wishlist / Stock
  "CartProvider",
  "useCart",
  "useReveal",
  "WishlistProvider",
  "useWishlist",
  "StockProvider",
  "useStockContext",

  // Beauty shades & variant helpers
  "getSwatchHex",
  "getUndertoneLabel",
  "isColorOption",
  "normalizeShadeToken",
  "useProductVariants",
  "toArray",
  "ProductVariantSelector",

  // Formatting, shipping, discounts & API endpoints
  "formatMoney",
  "formatDate",
  "SHIPPING_FREE_OVER",
  "shippingFor",
  "resolveProductPrice",
  "API_ENDPOINTS",
];

const remoteBridgePlugin = {
  name: "yos-remote-bridge",
  setup(build) {
    const matchers = [
      /^react$/,
      /^react\/jsx-runtime$/,
      /^react-dom$/,
      /^next\/.+$/,
      /^@\/.+$/,
    ];

    for (const rx of matchers) {
      build.onResolve({ filter: rx }, (args) => ({
        path: args.path,
        namespace: "yos-bridge",
      }));
    }

    build.onLoad({ filter: /.*/, namespace: "yos-bridge" }, (args) => {
      const key = JSON.stringify(args.path);
      return {
        contents: `
          const rawMod = (typeof window !== "undefined" && window.__YOS_REMOTE__?.modules?.[${key}]) || {};
          const mod = new Proxy(rawMod, {
            get(target, prop, receiver) {
              if (prop in target) return Reflect.get(target, prop, receiver);
              if (target.default && prop in target.default) return target.default[prop];
              return undefined;
            },
          });
          export default mod.default ?? mod;
          export const {
            ${BRIDGED_EXPORTS.join(",\n            ")}
          } = mod;
        `,
        loader: "js",
      };
    });
  },
};

await esbuild.build({
  entryPoints: ["roop/index.ts"],
  bundle: true,
  format: "esm",
  platform: "browser",
  jsx: "automatic",
  minify: true,
  outfile: "dist/roop/roop.bundle.js",
  plugins: [remoteBridgePlugin],
});
