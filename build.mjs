// build.mjs
import fs from "node:fs";
import path from "node:path";
import esbuild from "esbuild";

const BRIDGE_MATCHERS = [
  /^react$/,
  /^react\/jsx-runtime$/,
  /^react-dom$/,
  /^next\/.+$/,
  /^@\/.+$/,
];

function shouldBridge(specifier) {
  return BRIDGE_MATCHERS.some((rx) => rx.test(specifier));
}

function collectSourceFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectSourceFiles(full, acc);
    } else if (/\.(ts|tsx|js|jsx|mjs)$/.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

// Scan roop/ to automatically collect every named import per bridged module specifier
function collectNamedImportsMap(rootDir) {
  const map = new Map(); // specifier -> Set<string>
  const files = collectSourceFiles(rootDir);
