import { readFile } from "node:fs/promises";

const RULES = [
  { id: "security-auth-or-permissions", pattern: /(^|\/)(?:auth|security|middleware|polic(?:y|ies)|rls)(\/|\.|$)|(^|\/)[^/]*(?:auth|security|permission)[^/]*\.(?:[cm]?[jt]sx?)$/i, priority: "P0", requiresOwnerApproval: true, reason: "Sigurnost, autentikacija ili ovlasti mogu utjecati na pristup i zaštitu podataka." },
  { id: "database-or-migrations", pattern: /(^|\/)(?:migrations?|supabase|database|db)(\/|\.|$)|schema\.(?:sql|json)$/i, priority: "P0", requiresOwnerApproval: true, reason: "Promjena podatkovne strukture ili migracije traže zaseban pregled i odobrenje." },
  { id: "deployment-or-ci", pattern: /(^|\/)(?:\.github\/workflows|\.cloudflare|wrangler)|(?:^|\/)(?:wrangler|vite|package(?:-lock)?)\.(?:jsonc?|ya?ml|toml)$/i, priority: "P1", requiresOwnerApproval: true, reason: "Promjena CI-ja, deploya ili konfiguracije može promijeniti isporuku i pristupne ovlasti." },
  { id: "api-or-worker", pattern: /(^|\/)(?:api|functions|workers?)(\/|\.|$)|worker\.(?:[cm]?js|jsonc?)$/i, priority: "P1", requiresOwnerApproval: false, reason: "Promjena API-ja ili Workera traži pregled ugovora, autorizacije i ponašanja." },
  { id: "dependencies", pattern: /(^|\/)(?:package\.json|package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$/i, priority: "P1", requiresOwnerApproval: false, reason: "Promjena ovisnosti traži provjeru verzije, licence i poznatih ranjivosti." },
  { id: "public-content-or-assets", pattern: /(^|\/)(?:public|kviz\/public|content|assets)(\/|$)/i, priority: "P2", requiresOwnerApproval: false, reason: "Javni sadržaj i mediji trebaju uredničku, činjeničnu i licencnu provjeru." }
];

function validateDiff(diff) {
  if (!diff || typeof diff !== "object" || !diff.comparison || !diff.summary || !diff.changes) {
    throw new Error("Neispravan izvještaj usporedbe: nedostaju comparison, summary ili changes.");
  }
  for (const key of ["added", "changed", "removed"]) {
    if (!Array.isArray(diff.changes[key])) throw new Error("Neispravan izvještaj: changes." + key + " mora biti polje.");
    for (const item of diff.changes[key]) {
      if (!item || typeof item.path !== "string" || !item.path.trim()) throw new Error("Neispravna putanja u changes." + key + ".");
    }
  }
}

function assessItem(item, changeType) {
  const matches = RULES.filter(rule => rule.pattern.test(item.path));
  const flags = matches.map(rule => ({
    rule: rule.id, priority: rule.priority,
    requires_owner_approval: rule.requiresOwnerApproval, reason: rule.reason
  }));
  if (changeType === "removed" && matches.some(rule => rule.priority === "P0") &&
      !flags.some(flag => flag.requires_owner_approval)) {
    flags.push({ rule: "critical-file-removal", priority: "P0", requires_owner_approval: true,
      reason: "Uklanjanje kritične datoteke zahtijeva izričito ljudsko odobrenje." });
  }
  return {
    path: item.path, change: changeType,
    priority: flags.some(x => x.priority === "P0") ? "P0" :
      flags.some(x => x.priority === "P1") ? "P1" : flags.length ? "P2" : "P3",
    flags
  };
}

export function assessInventoryChanges(diff) {
  validateDiff(diff);
  const items = [
    ...diff.changes.added.map(item => assessItem(item, "added")),
    ...diff.changes.changed.map(item => assessItem(item, "changed")),
    ...diff.changes.removed.map(item => assessItem(item, "removed"))
  ];
  const rank = { P0: 0, P1: 1, P2: 2, P3: 3 };
  items.sort((a, b) => rank[a.priority] - rank[b.priority] || a.path.localeCompare(b.path));
  const ownerApproval = items.filter(item => item.flags.some(flag => flag.requires_owner_approval));
  const counts = { P0: 0, P1: 0, P2: 0, P3: 0 };
  for (const item of items) counts[item.priority] += 1;
  return {
    schema_version: "1.0",
    source: { base_commit_sha: diff.comparison.base_commit_sha ?? null, current_commit_sha: diff.comparison.current_commit_sha ?? null },
    generated_at: new Date().toISOString(),
    mode: "advisory-read-only-change-review",
    summary: {
      total_changed_paths: items.length, priorities: counts,
      owner_approval_required: ownerApproval.length, human_review_required: items.length > 0
    },
    owner_approval_paths: ownerApproval.map(item => item.path),
    recommendations: items,
    policy: [
      "Procjena je heuristička i služi za određivanje redoslijeda ljudskog pregleda; nije sigurnosni audit.",
      "P0 promjene zahtijevaju izričito odobrenje vlasnika prije spajanja.",
      "P1 i P2 promjene zahtijevaju odgovarajući tehnički ili urednički pregled.",
      "Izvještaj ne odobrava, ne blokira i ne izvršava merge, deploy, migracije ni promjene korisničkih podataka.",
      "Putanja datoteke ne dokazuje stvarni učinak promjene; pregled diff-a i testova ostaje obvezan."
    ]
  };
}

async function main() {
  const inputPath = process.argv[2];
  if (!inputPath) throw new Error("Uporaba: node scripts/assess-cuvar-ai-change-risk.mjs <izvjestaj-usporedbe.json>");
  const diff = JSON.parse(await readFile(inputPath, "utf8"));
  process.stdout.write(JSON.stringify(assessInventoryChanges(diff), null, 2) + "\n");
}

if (process.argv[1] && import.meta.url === new URL("file://" + process.argv[1]).href) {
  main().catch(error => { process.stderr.write("Procjena rizika nije uspjela: " + error.message + "\n"); process.exitCode = 1; });
}
