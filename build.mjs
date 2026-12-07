import fs from "node:fs";
import path from "node:path";
import esbuild from "esbuild";

const ROOT = process.cwd();

const IGNORED_DIRS = new Set([
  "node_modules",
  ".git",
  ".next",
  "dist",
  "scripts",
  "src",
  ".github",
  "public",
  "shared",
]);

const BRIDGE_MODULE_REGEX =
  /^(react|react\/jsx-runtime|react-dom|next\/.+|@\/.+)$/;

// Always include standard React, JSX & Next primitives so libraries like lucide-react never fail
const CORE_BRIDGE_EXPORTS = [
  "jsx",
  "jsxs",
  "jsxDEV",
  "Fragment",
  "Children",
  "Component",
  "PureComponent",
  "StrictMode",
  "Suspense",
  "Profiler",
  "createElement",
  "cloneElement",
  "isValidElement",
  "createContext",
  "forwardRef",
  "memo",
  "lazy",
  "startTransition",
  "useId",
  "useState",
  "useEffect",
  "useLayoutEffect",
  "useInsertionEffect",
  "useMemo",
  "useCallback",
  "useRef",
  "useContext",
  "useReducer",
  "useImperativeHandle",
  "useDebugValue",
  "useSyncExternalStore",
  "useTransition",
  "useDeferredValue",
  "useOptimistic",
  "useActionState",
  "useFormStatus",
  "useFormState",
  "Link",
  "useRouter",
  "usePathname",
  "useSearchParams",
  "useParams",
  "notFound",
  "redirect",
  "permanentRedirect",
];

function walkFiles(dirPath, acc = []) {
  if (!fs.existsSync(dirPath)) return acc;
  for (const item of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (item.name.startsWith(".")) continue;
    const full = path.join(dirPath, item.name);
    if (item.isDirectory()) {
      walkFiles(full, acc);
    } else if (/\.(ts|tsx|js|jsx|mjs)$/i.test(item.name)) {
      acc.push(full);
    }
  }
  return acc;
}

function scanAutoBridgedExports(templateDir) {
  const names = new Set(CORE_BRIDGE_EXPORTS);
  const files = walkFiles(templateDir);

  const namedImportRegex =
    /import\s+(?:type\s+)?\{([\s\S]*?)\}\s+from\s+["']([^"']+)["']/g;

  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    let match;

    while ((match = namedImportRegex.exec(content)) !== null) {
      const specifiers = match[1];
      const modName = match[2];
      if (!BRIDGE_MODULE_REGEX.test(modName)) continue;

      for (const rawPart of specifiers.split(",")) {
        const cleaned = rawPart.replace(/\btype\b/g, "").trim();
        if (!cleaned) continue;
        const importedName = cleaned.split(/\s+as\s+/i)[0].trim();
        if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(importedName)) {
          names.add(importedName);
        }
      }
    }
  }

  return Array.from(names);
}

function discoverTemplates() {
  const map = {};
  for (const dirent of fs.readdirSync(ROOT, { withFileTypes: true })) {
    if (!dirent.isDirectory()) continue;
    const slug = dirent.name.toLowerCase();
    if (IGNORED_DIRS.has(slug)) continue;

    const candidates = [
      `${slug}/index.ts`,
      `${slug}/index.tsx`,
      `${slug}/Template.tsx`,
      `${slug}/index.js`,
      `${slug}/index.jsx`,
    ];
    const entryFile = candidates.find((rel) =>
      fs.existsSync(path.join(ROOT, rel))
    );

    if (entryFile) {
      map[slug] = {
        dir: path.join(ROOT, slug),
        entry: entryFile,
        outfile: `dist/${slug}/${slug}.bundle.js`,
      };
    }
  }
  return map;
}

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

function createRemoteBridgePlugin(autoExports) {
  return {
    name: "yos-remote-bridge",
    setup(build) {
      build.onResolve({ filter: BRIDGE_MODULE_REGEX }, (args) => ({
        path: args.path,
        namespace: "yos-bridge",
      }));

      build.onLoad({ filter: /.*/, namespace: "yos-bridge" }, (args) => {
        const key = JSON.stringify(args.path);
        const exportLines = autoExports
          .map((name) => `export const ${name} = mod[${JSON.stringify(name)}];`)
          .join("\n");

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
}

const TEMPLATES = discoverTemplates();
const requestedArg = (process.argv[2] || "all").toLowerCase().trim();
const targets =
  requestedArg === "all"
    ? Object.entries(TEMPLATES)
    : TEMPLATES[requestedArg]
      ? [[requestedArg, TEMPLATES[requestedArg]]]
      : [];

if (targets.length === 0) {
  console.error(
    `No template found for "${requestedArg}". Discovered: ${
      Object.keys(TEMPLATES).join(", ") || "none"
    }`
  );
  process.exit(1);
}

let builtCount = 0;

for (const [slug, cfg] of targets) {
  try {
    const autoExports = scanAutoBridgedExports(cfg.dir);
    fs.mkdirSync(path.dirname(cfg.outfile), { recursive: true });

    await esbuild.build({
      entryPoints: [cfg.entry],
      bundle: true,
      format: "esm",
      platform: "browser",
      jsx: "automatic",
      minify: true,
      outfile: cfg.outfile,
      plugins: [stripStyledJsxPlugin, createRemoteBridgePlugin(autoExports)],
    });

    console.log(
      `[built] ${slug} -> ${cfg.outfile} (${autoExports.length} auto-bridged exports)`
    );
    builtCount++;
  } catch (err) {
    console.error(`[error] Failed building "${slug}":`, err?.message || err);
    if (requestedArg !== "all") {
      process.exit(1);
    }
  }
}

if (builtCount === 0) {
  process.exit(1);
}
