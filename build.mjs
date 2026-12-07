import fs from "node:fs";
import path from "node:path";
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

  // Hooks, Actions & Storage helpers
  "useProductFilter",
  "useOrderItemReview",
  "saveContactQueryAction",
  "getPublicStorageUrl",

  // Beauty shades, sizes, measurements & variant helpers
  "getSwatchHex",
  "getUndertoneLabel",
  "isColorOption",
  "isMeasurementOption",
  "SIZE_LABELS",
  "sortVariantValues",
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

const TEMPLATES = {
  roop: {
    entry: "roop/index.ts",
    outfile: "dist/roop/roop.bundle.js",
  },
  atelier: {
    entry: "atelier/index.ts",
    outfile: "dist/atelier/atelier.bundle.js",
  },
};

const stripStyledJsxPlugin = {
  name: "strip-styled-jsx",
  setup(build) {
    build.onLoad({ filter: /\.(tsx|jsx)$/ }, async (args) => {
      let source = await fs.promises.readFile(args.path, "utf8");
      if (source.includes("<style")) {
        source = source.replace(/<style\s+[^>]*\bjsx\b[^>]*>/g, "<style>");
      }
      return {
        contents: source,
        loader: args.path.endsWith(".tsx") ? "tsx" : "jsx",
      };
    });
  },
};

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
      const exportLines = BRIDGED_EXPORTS.map(
        (name) => `export const ${name} = mod[${JSON.stringify(name)}];`
      ).join("\n");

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
          ${exportLines}
        `,
        loader: "js",
      };
    });
  },
};

const requestedArg = (process.argv[2] || "all").toLowerCase().trim();
const targets =
  requestedArg === "all"
    ? Object.entries(TEMPLATES)
    : TEMPLATES[requestedArg]
      ? [[requestedArg, TEMPLATES[requestedArg]]]
      : [];

if (targets.length === 0) {
  console.error(
    `Unknown template "${requestedArg}". Available: all, ${Object.keys(TEMPLATES).join(", ")}`
  );
  process.exit(1);
}

for (const [name, cfg] of targets) {
  if (!fs.existsSync(cfg.entry)) {
    console.warn(`[skip] ${name}: entry file not found at ${cfg.entry}`);
    continue;
  }
  fs.mkdirSync(path.dirname(cfg.outfile), { recursive: true });
  await esbuild.build({
    entryPoints: [cfg.entry],
    bundle: true,
    format: "esm",
    platform: "browser",
    jsx: "automatic",
    minify: true,
    outfile: cfg.outfile,
    plugins: [stripStyledJsxPlugin, remoteBridgePlugin],
  });
  console.log(`[built] ${name} -> ${cfg.outfile}`);
}
