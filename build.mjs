// build.mjs
import esbuild from "esbuild";

const remoteBridgePlugin = {
  name: "yos-remote-bridge",
  setup(build) {
    // 1. React & JSX runtime
    build.onResolve({ filter: /^react$/ }, () => ({ path: "react", namespace: "yos-bridge" }));
    build.onResolve({ filter: /^react\/jsx-runtime$/ }, () => ({ path: "react/jsx-runtime", namespace: "yos-bridge" }));
    build.onResolve({ filter: /^react-dom$/ }, () => ({ path: "react-dom", namespace: "yos-bridge" }));

    // 2. Next.js modules (next/link, next/navigation, next/image)
    build.onResolve({ filter: /^next\/.+$/ }, (args) => ({ path: args.path, namespace: "yos-bridge" }));

    // 3. YOS internal aliases (@/components/..., @/lib/...)
    build.onResolve({ filter: /^@\/.+$/ }, (args) => ({ path: args.path, namespace: "yos-bridge" }));

    build.onLoad({ filter: /.*/, namespace: "yos-bridge" }, (args) => {
      const key = JSON.stringify(args.path);
      return {
        contents: `
          const mod = (typeof window !== "undefined" && window.__YOS_REMOTE__?.modules?.[${key}]) || {};
          export default mod.default ?? mod;
          export const {
            useState, useEffect, useMemo, useCallback, useRef, useContext, createContext, Fragment, Suspense,
            jsx, jsxs,
            CartProvider, useCart,
            WishlistProvider, useWishlist,
            StockProvider, useStockContext,
            Link, useRouter, usePathname, useSearchParams, useParams, notFound,
          } = mod;
          export * from "data:text/javascript,";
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
