import test from "node:test";
import assert from "node:assert/strict";
import { compareInventories } from "./compare-cuvar-ai-inventories.mjs";

const file = (path, sha256, size_bytes = 10, extra = {}) => ({
  path, sha256, size_bytes, kind: "application-source", extension: ".js", analysis: "hashed", ...extra
});
const manifest = (commit_sha, files) => ({ commit_sha, files });

test("prepoznaje nove, promijenjene, uklonjene i nepromijenjene datoteke", () => {
  const result = compareInventories(
    manifest("base", [file("src/old.js", "a".repeat(64)), file("src/change.js", "b".repeat(64)), file("src/same.js", "c".repeat(64))]),
    manifest("head", [file("src/new.js", "d".repeat(64)), file("src/change.js", "e".repeat(64)), file("src/same.js", "c".repeat(64))])
  );
  assert.deepEqual(result.changes.added.map(x => x.path), ["src/new.js"]);
  assert.deepEqual(result.changes.changed.map(x => x.path), ["src/change.js"]);
  assert.deepEqual(result.changes.removed.map(x => x.path), ["src/old.js"]);
  assert.deepEqual(result.unchanged_paths, ["src/same.js"]);
});

test("označava osjetljive kategorije putanja za ljudski pregled", () => {
  const result = compareInventories(
    manifest("base", []),
    manifest("head", [file(".github/workflows/deploy.yml", "a".repeat(64)), file("supabase/migrations/001.sql", "b".repeat(64))])
  );
  assert.equal(result.summary.high_risk_flags, 1);
  assert.equal(result.summary.medium_risk_flags, 1);
});

test("ne tvrdi da je hash uspoređen kada nedostaje", () => {
  const result = compareInventories(
    manifest("base", [file("public/video.bin", null, 6000000, { analysis: "too-large-to-hash" })]),
    manifest("head", [file("public/video.bin", null, 6000000, { analysis: "too-large-to-hash" })])
  );
  assert.equal(result.changes.changed.length, 0);
});

test("odbacuje duplicirane putanje i neispravne hash vrijednosti", () => {
  assert.throws(() => compareInventories(manifest("a", [file("x.js", "a".repeat(64)), file("x.js", "b".repeat(64))]), manifest("b", [])), /duplicirana/);
  assert.throws(() => compareInventories(manifest("a", [file("x.js", "bad")]), manifest("b", [])), /SHA-256/);
});
