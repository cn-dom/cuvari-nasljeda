import { readFile } from "node:fs/promises";

const RISK_RULES = [
  { id: "security-or-auth", pattern: /(^|\/)(?:auth|security|middleware|polic(?:y|ies)|rls)(\/|\.|$)|(^|\/)[^/]*(?:auth|security|permission)[^/]*\.(?:[cm]?[jt]sx?)$/i, severity: "high" },
  { id: "api-or-worker", pattern: /(^|\/)(?:api|functions|workers?)(\/|\.|$)|worker\.(?:[cm]?js|jsonc?)$/i, severity: "medium" },
  { id: "database-or-migrations", pattern: /(^|\/)(?:migrations?|supabase|database|db)(\/|\.|$)|schema\.(?:sql|json)$/i, severity: "high" },
  { id: "deployment-or-ci", pattern: /(^|\/)(?:\.github\/workflows|\.cloudflare|wrangler)|(?:^|\/)(?:wrangler|vite|package(?:-lock)?)\.(?:jsonc?|ya?ml|toml)$/i, severity: "medium" },
  { id: "dependencies", pattern: /(^|\/)(?:package\.json|package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$/i, severity: "medium" },
  { id: "public-content-or-assets", pattern: /(^|\/)(?:public|kviz\/public|content|assets)(\/|$)/i, severity: "low" }
];

function validateManifest(manifest, label) {
  if (!manifest || typeof manifest !== "object" || !Array.isArray(manifest.files)) {
    throw new Error(`${label}: neispravan manifest (nedostaje polje files).`);
  }
  const seen = new Set();
  for (const file of manifest.files) {
    if (!file || typeof file.path !== "string" || !file.path || seen.has(file.path)) {
      throw new Error(`${label}: neispravna ili duplicirana putanja u inventaru.`);
    }
    if (file.sha256 !== null && file.sha256 !== undefined &&
        (typeof file.sha256 !== "string" || !/^[a-f0-9]{64}$/i.test(file.sha256))) {
      throw new Error(`${label}: neispravan SHA-256 za ${file.path}.`);
    }
    seen.add(file.path);
  }
}

function riskFor(file) {
  const matches = RISK_RULES.filter(rule => rule.pattern.test(file.path));
  return matches.map(({ id, severity }) => ({ id, severity }));
}

export function compareInventories(base, current) {
  validateManifest(base, "Osnovni inventar");
  validateManifest(current, "Novi inventar");
  const before = new Map(base.files.map(file => [file.path, file]));
  const after = new Map(current.files.map(file => [file.path, file]));
  const added = [];
  const removed = [];
  const changed = [];
  const unchanged = [];

  for (const [filePath, next] of after) {
    const previous = before.get(filePath);
    if (!previous) {
      added.push({ path: filePath, size_bytes: next.size_bytes ?? null, risks: riskFor(next) });
      continue;
    }
    const hashKnown = typeof previous.sha256 === "string" && typeof next.sha256 === "string";
    const hashChanged = hashKnown && previous.sha256 !== next.sha256;
    const metadataChanged = previous.size_bytes !== next.size_bytes ||
      previous.kind !== next.kind || previous.extension !== next.extension;
    if (hashChanged || metadataChanged || (!hashKnown && previous.analysis !== next.analysis)) {
      changed.push({
        path: filePath,
        change: hashChanged ? "content-hash-changed" : "metadata-or-analysis-changed",
        previous_size_bytes: previous.size_bytes ?? null,
        current_size_bytes: next.size_bytes ?? null,
        hash_comparison: hashKnown ? (hashChanged ? "different" : "same") : "unavailable",
        risks: riskFor(next)
      });
    } else {
      unchanged.push(filePath);
    }
  }

  for (const [filePath, previous] of before) {
    if (!after.has(filePath)) {
      removed.push({ path: filePath, previous_size_bytes: previous.size_bytes ?? null, risks: riskFor(previous) });
    }
  }

  const sortByPath = (a, b) => a.path.localeCompare(b.path);
  added.sort(sortByPath);
  removed.sort(sortByPath);
  changed.sort(sortByPath);
  unchanged.sort();
  const riskCounts = { high: 0, medium: 0, low: 0 };
  for (const item of [...added, ...removed, ...changed]) {
    for (const risk of item.risks) riskCounts[risk.severity] += 1;
  }

  return {
    schema_version: "1.0",
    comparison: {
      base_commit_sha: base.commit_sha ?? null,
      current_commit_sha: current.commit_sha ?? null,
      generated_at: new Date().toISOString(),
      mode: "read-only-manifest-comparison"
    },
    summary: {
      added: added.length,
      changed: changed.length,
      removed: removed.length,
      unchanged: unchanged.length,
      high_risk_flags: riskCounts.high,
      medium_risk_flags: riskCounts.medium,
      low_risk_flags: riskCounts.low,
      hash_comparisons_unavailable: [...added, ...removed, ...changed].filter(item =>
        item.hash_comparison === "unavailable").length
    },
    limitations: [
      "Usporedba je točna samo za putanje i SHA-256 vrijednosti dostupne u oba manifesta.",
      "Datoteke veće od 5 MiB nemaju SHA-256; promjena sadržaja takve datoteke može ostati neotkrivena ako se metapodaci ne promijene.",
      "Oznake rizika su heurističke oznake za ljudski pregled, a ne sigurnosna procjena ili dokaz ranjivosti.",
      "Uklanjanje datoteke ne dokazuje da je funkcionalnost uklonjena iz produkcije.",
      "Manifesti ne sadrže sadržaj datoteka, tajne ni korisničke podatke."
    ],
    changes: { added, changed, removed },
    unchanged_paths: unchanged
  };
}

async function main() {
  const [basePath, currentPath] = process.argv.slice(2);
  if (!basePath || !currentPath) {
    throw new Error("Uporaba: node scripts/compare-cuvar-ai-inventories.mjs <osnovni-manifest.json> <novi-manifest.json>");
  }
  const [baseText, currentText] = await Promise.all([
    readFile(basePath, "utf8"),
    readFile(currentPath, "utf8")
  ]);
  const result = compareInventories(JSON.parse(baseText), JSON.parse(currentText));
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  main().catch(error => {
    process.stderr.write(`Usporedba inventara nije uspjela: ${error.message}\n`);
    process.exitCode = 1;
  });
}
