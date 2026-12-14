import test from "node:test";
import assert from "node:assert/strict";
import { assessInventoryChanges } from "./assess-cuvar-ai-change-risk.mjs";

const diff = (added = [], changed = [], removed = []) => ({
  comparison: { base_commit_sha: "base", current_commit_sha: "head" },
  summary: {}, changes: { added, changed, removed }
});
const item = path => ({ path });

test("prioritizira sigurnosne i podatkovne promjene kao P0 uz odobrenje vlasnika", () => {
  const result = assessInventoryChanges(diff([item("src/auth/session.js"), item("supabase/migrations/002.sql")]));
  assert.equal(result.summary.priorities.P0, 2);
  assert.equal(result.summary.owner_approval_required, 2);
  assert.deepEqual(result.owner_approval_paths, ["src/auth/session.js", "supabase/migrations/002.sql"]);
});

test("konfiguracija deploya traži odobrenje, a API promjena tehnički pregled", () => {
  const result = assessInventoryChanges(diff([], [item(".github/workflows/deploy.yml"), item("workers/api.js")]));
  assert.equal(result.recommendations[0].priority, "P1");
  assert.equal(result.recommendations[0].flags[0].requires_owner_approval, true);
  assert.equal(result.recommendations[1].priority, "P1");
  assert.equal(result.recommendations[1].flags[0].requires_owner_approval, false);
});

test("javni sadržaj dobiva uredničku provjeru, a nepoznata putanja ostaje P3", () => {
  const result = assessInventoryChanges(diff([item("public/articles/history.json"), item("src/widgets/clock.js")]));
  assert.equal(result.summary.priorities.P2, 1);
  assert.equal(result.summary.priorities.P3, 1);
  assert.equal(result.summary.human_review_required, true);
});

test("uklanjanje migracije i dalje traži odobrenje vlasnika", () => {
  const result = assessInventoryChanges(diff([], [], [item("supabase/migrations/001.sql")]));
  assert.equal(result.recommendations[0].priority, "P0");
  assert.deepEqual(result.owner_approval_paths, ["supabase/migrations/001.sql"]);
});

test("odbacuje neispravan izvještaj usporedbe", () => {
  assert.throws(() => assessInventoryChanges({ changes: { added: [], changed: [] } }), /Neispravan izvještaj/);
});
