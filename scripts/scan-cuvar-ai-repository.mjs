import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const MAX_HASH_BYTES = 5 * 1024 * 1024;
const MAX_ANALYSIS_BYTES = 512 * 1024;
const SECRET_PATH = /(^|\/)(?:\.env(?:\..*)?|\.dev\.vars|secrets?|credentials?)(?:\/|$)|(^|\/)(?:id_rsa|id_ed25519|[^/]*\.(?:pem|key|p12|pfx))$/i;
const TEXT_EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".html", ".json", ".md", ".css", ".scss", ".vue", ".svelte"]);
const SOURCE_EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".vue", ".svelte"]);
const SKIP_PREFIXES = [".git/", "node_modules/", "dist/", "coverage/", ".wrangler/", "playwright-report/", "test-results/"];

function git(args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 }).trim();
}
function extension(file) {
  return path.posix.extname(file).toLowerCase() || "[bez-ekstenzije]";
}
function kind(file) {
  const ext = extension(file);
  if (file.startsWith("src/") || file.startsWith("kviz/src/")) return "application-source";
  if (file.startsWith("public/") || file.startsWith("kviz/public/")) return "public-asset";
  if (file.startsWith("docs/")) return "documentation";
  if (file.startsWith(".github/")) return "automation";
  if ([".json", ".yml", ".yaml", ".toml"].includes(ext)) return "configuration";
  if ([".html"].includes(ext)) return "page";
  if ([".md"].includes(ext)) return "documentation";
  return "other";
}
function unique(items) {
  const seen = new Set();
  return items.filter(item => {
    const key = item.value + "\u0000" + item.source;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
function extractCandidates(file, source) {
  const routes = [];
  const components = [];
  const addMatches = (regex, target, type) => {
    for (const match of source.matchAll(regex)) {
      const value = match[1];
      if (!value || value.length > 180) continue;
      target.push({ value, source: file, detection: type, confidence: "heuristic" });
    }
  };

  addMatches(/<Route\b[^>]*\bpath\s*=\s*["']([^"'{}]+)["']/g, routes, "react-router-route");
  addMatches(/\bpath\s*:\s*["'](\/[^"'\s]*)["']/g, routes, "path-property-candidate");
  addMatches(/\bhref\s*=\s*["'](\/[^"'#?\s]*)["']/g, routes, "internal-link-candidate");

  addMatches(/\b(?:export\s+default\s+)?function\s+([A-Z][A-Za-z0-9_$]*)\s*\(/g, components, "function-component-candidate");
  addMatches(/\b(?:export\s+)?(?:const|let)\s+([A-Z][A-Za-z0-9_$]*)\s*=\s*(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/g, components, "arrow-component-candidate");
  addMatches(/\bclass\s+([A-Z][A-Za-z0-9_$]*)\s+extends\s+(?:React\.)?Component\b/g, components, "class-component-candidate");
  return { routes, components };
}

const commitSha = git(["rev-parse", "HEAD"]);
const tracked = git(["ls-files", "-z"]).split("\0").filter(Boolean).sort();
const files = [];
const routeCandidates = [];
const componentCandidates = [];
const byExtension = {};
const byKind = {};
let excludedSensitive = 0;
let skippedMissing = 0;
let analysisFiles = 0;

for (const relativePath of tracked) {
  const normalized = relativePath.replaceAll("\\", "/");
  if (SKIP_PREFIXES.some(prefix => normalized.startsWith(prefix))) continue;
  if (SECRET_PATH.test(normalized)) {
    excludedSensitive += 1;
    continue;
  }

  const absolutePath = path.resolve(root, relativePath);
  if (!absolutePath.startsWith(root + path.sep)) continue;
  let info;
  try {
    info = await stat(absolutePath);
  } catch {
    skippedMissing += 1;
    continue;
  }
  if (!info.isFile()) continue;

  const ext = extension(normalized);
  byExtension[ext] = (byExtension[ext] ?? 0) + 1;
  const fileKind = kind(normalized);
  byKind[fileKind] = (byKind[fileKind] ?? 0) + 1;

  let sha256 = null;
  let analysisStatus = "metadata-only";
  if (info.size <= MAX_HASH_BYTES) {
    const bytes = await readFile(absolutePath);
    sha256 = createHash("sha256").update(bytes).digest("hex");
    analysisStatus = "hashed";
    if (TEXT_EXTENSIONS.has(ext) && SOURCE_EXTENSIONS.has(ext) && info.size <= MAX_ANALYSIS_BYTES) {
      const extracted = extractCandidates(normalized, bytes.toString("utf8"));
      routeCandidates.push(...extracted.routes);
      componentCandidates.push(...extracted.components);
      analysisFiles += 1;
      analysisStatus = "hashed-and-statically-inspected";
    }
  } else {
    analysisStatus = "too-large-to-hash";
  }

  files.push({
    path: normalized,
    kind: fileKind,
    extension: ext,
    size_bytes: info.size,
    sha256,
    analysis: analysisStatus
  });
}

const manifest = {
  schema_version: "1.0",
  repository: "cn-dom/cuvari-nasljeda",
  commit_sha: commitSha,
  generated_at: new Date().toISOString(),
  scan_mode: "read-only-git-tracked-files",
  limitations: [
    "Inventar obuhvaća samo datoteke praćene Gitom u ovom commitu; ne uključuje runtime, produkcijske podatke ni nepredane lokalne datoteke.",
    "Rute i React komponente su statički kandidati dobiveni heuristikama, a ne potpuna potvrda stvarne navigacije ili izvršavanja.",
    "Sadržaj datoteka, tajne i osobni podaci ne uključuju se u manifest.",
    "Datoteke veće od 5 MiB evidentiraju se bez SHA-256 sažetka; datoteke veće od 512 KiB ne analiziraju se za kandidate."
  ],
  summary: {
    git_tracked_paths: tracked.length,
    inventoried_files: files.length,
    excluded_sensitive_paths: excludedSensitive,
    missing_or_unreadable_files: skippedMissing,
    statically_inspected_source_files: analysisFiles,
    route_candidates: unique(routeCandidates).length,
    component_candidates: unique(componentCandidates).length,
    by_extension: byExtension,
    by_kind: byKind
  },
  route_candidates: unique(routeCandidates).sort((a, b) => a.value.localeCompare(b.value) || a.source.localeCompare(b.source)),
  component_candidates: unique(componentCandidates).sort((a, b) => a.value.localeCompare(b.value) || a.source.localeCompare(b.source)),
  files
};

process.stdout.write(JSON.stringify(manifest, null, 2) + "\n");
