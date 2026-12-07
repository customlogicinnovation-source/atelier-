import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import esbuild from "esbuild";

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, "dist");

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

function findTemplateCssFiles(dirPath) {
  const found = [];
  function walk(current) {
    if (!fs.existsSync(current)) return;
    for (const item of fs.readdirSync(current, { withFileTypes: true })) {
      if (
        item.name.startsWith(".") ||
        item.name === "node_modules" ||
        item.name === "dist"
      ) {
        continue;
      }
      const full = path.join(current, item.name);
      if (item.isDirectory()) {
        walk(full);
      } else if (item.name.endsWith(".css") && !item.name.startsWith("_")) {
        found.push(full.replace(/\\/g, "/"));
      }
    }
  }
  walk(dirPath);
  return found;
}

function getTailwindCliBin() {
  const binName =
    process.platform === "win32" ? "tailwindcss.cmd" : "tailwindcss";
  const localBin = path.join(ROOT, "node_modules", ".bin", binName);
  if (fs.existsSync(localBin)) return localBin;
  return binName;
}

function buildTemplateCss(slug, templateDir, outCssFile) {
  const tempInput = path.join(
    path.dirname(outCssFile),
    `_${slug}.tailwind.input.css`
  );
  const absDir = path.resolve(templateDir).replace(/\\/g, "/");
  const extraCssImports = findTemplateCssFiles(templateDir)
    .map((cssPath) => `@import "${cssPath}";`)
    .join("\n");

  const cssEntry = `
@import "tailwindcss/theme.css";
@import "tailwindcss/utilities.css";
@source "${absDir}";
${extraCssImports}
`.trim();

  fs.mkdirSync(path.dirname(outCssFile), { recursive: true });
  fs.writeFileSync(tempInput, cssEntry, "utf8");

  try {
    const cliBin = getTailwindCliBin();
    execFileSync(cliBin, ["-i", tempInput, "-o", outCssFile, "--minify"], {
      stdio: "inherit",
    });
  } catch (err) {
    console.warn(`[css] Warning for "${slug}":`, err?.message || err);
    if (!fs.existsSync(outCssFile)) {
      fs.writeFileSync(outCssFile, "", "utf8");
    }
  } finally {
    if (fs.existsSync(tempInput)) {
      fs.unlinkSync(tempInput);
    }
  }
}

function readRootManifest() {
  const rootManifestPath = path.join(ROOT, "manifest.json");
  if (!fs.existsSync(rootManifestPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(rootManifestPath, "utf8"));
  } catch {
    return null;
  }
}

function resolveTemplateId(slug, rootManifest) {
  if (rootManifest?.templates && typeof rootManifest.templates === "object") {
    for (const [id, entry] of Object.entries(rootManifest.templates)) {
      const entrySlug = String(entry?.slug || entry?.path || id.split(".").pop() || "")
        .toLowerCase()
        .trim();
      if (entrySlug === slug) {
        return id;
      }
    }
  }
  return slug;
}

function resolveBuildVersion(rootManifest) {
  if (rootManifest?.version) return String(rootManifest.version);
  const distManifestPath = path.join(DIST_DIR, "manifest.json");
  if (fs.existsSync(distManifestPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(distManifestPath, "utf8"));
      if (parsed?.version) return String(parsed.version);
    } catch {}
  }
  return "1.0.0";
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
        outcss: `dist/${slug}/${slug}.bundle.css`,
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

const rootManifest = readRootManifest();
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
const templatesManifest = {};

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

    buildTemplateCss(slug, cfg.dir, cfg.outcss);

    const templateId = resolveTemplateId(slug, rootManifest);
    templatesManifest[slug] = {
      id: templateId,
      slug,
      js: `${slug}.bundle.js`,
      css: `${slug}.bundle.css`,
    };

    console.log(
      `[built] ${slug} -> ${cfg.outfile} + ${cfg.outcss} (${autoExports.length} auto-bridged exports)`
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

fs.mkdirSync(DIST_DIR, { recursive: true });
fs.writeFileSync(
  path.join(DIST_DIR, "manifest.json"),
  JSON.stringify(
    {
      version: resolveBuildVersion(rootManifest),
      builtAt: new Date().toISOString(),
      templates: templatesManifest,
    },
    null,
    2
  ) + "\n",
  "utf8"
);
