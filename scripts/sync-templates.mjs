
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PKG_PATH = path.join(ROOT, "package.json");
const MANIFEST_PATH = path.join(ROOT, "manifest.json");
const DIST_MANIFEST_PATH = path.join(ROOT, "dist/manifest.json");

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

function readOptionalTemplateMeta(slug) {
  const metaPath = path.join(ROOT, slug, "template.json");
  if (!fs.existsSync(metaPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(metaPath, "utf8"));
  } catch {
    return null;
  }
}

function findEntryFile(slug, meta) {
  if (meta?.entry && fs.existsSync(path.join(ROOT, meta.entry))) {
    return meta.entry;
  }
  const candidates = [
    `${slug}/index.ts`,
    `${slug}/index.tsx`,
    `${slug}/Template.tsx`,
    `${slug}/index.js`,
    `${slug}/index.jsx`,
  ];
  return candidates.find((rel) => fs.existsSync(path.join(ROOT, rel))) || null;
}

function findComponentFile(slug, meta) {
  if (meta?.component && fs.existsSync(path.join(ROOT, meta.component))) {
    return meta.component;
  }
  const candidates = [`${slug}/Template.tsx`, `${slug}/index.tsx`, `${slug}/index.ts`];
  return candidates.find((rel) => fs.existsSync(path.join(ROOT, rel))) || `${slug}/Template.tsx`;
}

function discoverTemplatesFromFolders() {
  const found = [];

  for (const dirent of fs.readdirSync(ROOT, { withFileTypes: true })) {
    if (!dirent.isDirectory()) continue;
    const slug = dirent.name.toLowerCase();
    if (IGNORED_DIRS.has(slug)) continue;

    const meta = readOptionalTemplateMeta(slug);
    const entry = findEntryFile(slug, meta);
    if (!entry) continue;

    const category = String(meta?.category || "fashion").toLowerCase();
    const name =
      String(meta?.name || "").trim() ||
      slug.charAt(0).toUpperCase() + slug.slice(1);
    const id = String(meta?.id || `${category}.${slug}`).trim();
    const version = String(meta?.version || "1.0.0").trim();
    const component = findComponentFile(slug, meta);

    found.push({
      id,
      slug,
      name,
      category,
      version,
      entry,
      component,
      isDefault: Boolean(meta?.default),
    });
  }

  return found;
}

function syncPackageJson(templates) {
  let pkg = {
    name: "yos-remote-templates",
    version: "1.0.0",
    private: true,
    type: "module",
    scripts: {},
    devDependencies: {
      esbuild: "^0.24.0",
    },
  };

  if (fs.existsSync(PKG_PATH)) {
    try {
      pkg = JSON.parse(fs.readFileSync(PKG_PATH, "utf8"));
    } catch {
      // Fresh package object fallback
    }
  }

  pkg.name = pkg.name || "yos-remote-templates";
  pkg.version = pkg.version || "1.0.0";
  pkg.type = pkg.type || "module";
  pkg.scripts = pkg.scripts || {};
  pkg.devDependencies = pkg.devDependencies || {};
  if (!pkg.devDependencies.esbuild) {
    pkg.devDependencies.esbuild = "^0.24.0";
  }

  pkg.scripts["sync:templates"] = "node scripts/sync-templates.mjs";
  pkg.scripts["build"] = "node scripts/sync-templates.mjs && node build.mjs all";
  pkg.scripts["build:all"] = "node scripts/sync-templates.mjs && node build.mjs all";

  for (const tpl of templates) {
    pkg.scripts[`build:${tpl.slug}`] = `node build.mjs ${tpl.slug}`;
  }

  fs.writeFileSync(PKG_PATH, `${JSON.stringify(pkg, null, 2)}\n`, "utf8");
}

function syncManifest(templates) {
  let prev = {};
  if (fs.existsSync(MANIFEST_PATH)) {
    try {
      prev = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
    } catch {
      prev = {};
    }
  }

  const templateEntries = {};
  let explicitDefaultId = null;

  for (const tpl of templates) {
    if (tpl.isDefault && !explicitDefaultId) {
      explicitDefaultId = tpl.id;
    }

    templateEntries[tpl.id] = {
      id: tpl.id,
      name: tpl.name,
      category: tpl.category,
      version: tpl.version || prev.version || "1.0.0",
      path: tpl.slug,
      entry: tpl.entry,
      component: tpl.component,
      assets: {
        bundle: `dist/${tpl.slug}/${tpl.slug}.bundle.js`,
      },
    };
  }

  const defaultTemplate =
    explicitDefaultId ||
    (prev.defaultTemplate && templateEntries[prev.defaultTemplate]
      ? prev.defaultTemplate
      : templates[0]?.id || "fashion.luxe");

  const manifest = {
    $schema: "https://json-schema.org/draft-07/schema#",
    name: prev.name || "yos-templates",
    version: prev.version || "1.0.0",
    description: "Auto-discovered YOS templates manifest",
    defaultTemplate,
    templates: templateEntries,
  };

  const raw = `${JSON.stringify(manifest, null, 2)}\n`;
  fs.writeFileSync(MANIFEST_PATH, raw, "utf8");
  fs.mkdirSync(path.dirname(DIST_MANIFEST_PATH), { recursive: true });
  fs.writeFileSync(DIST_MANIFEST_PATH, raw, "utf8");
}

const templates = discoverTemplatesFromFolders();
syncPackageJson(templates);
syncManifest(templates);

console.log(
  `[sync:templates] Auto-discovered ${templates.length} template(s): ${
    templates.map((t) => `${t.id} -> ${t.slug}`).join(", ") || "none"
  }`
);
