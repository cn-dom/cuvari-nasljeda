import assert from "node:assert/strict";
import { getDailyWordIndex } from "../kviz/src/utils/dailyWord.js";

const count = 237;
for (const [before, transition, after] of [
  ["2026-03-28", "2026-03-29", "2026-03-30"],
  ["2026-10-24", "2026-10-25", "2026-10-26"],
]) {
  const indices = [before, transition, after].map(date => getDailyWordIndex(date, count));
  assert.deepEqual(indices, [indices[0], (indices[0] + 1) % count, (indices[0] + 2) % count],
    "Dnevni izazov mora napredovati točno jedan po lokalnom kalendarskom danu.");
}
assert.equal(getDailyWordIndex("2026-01-01", count), getDailyWordIndex("2026-01-01", count));
assert.throws(() => getDailyWordIndex("2026-02-30", count), RangeError);
assert.throws(() => getDailyWordIndex("2026-01-01", 0), RangeError);
console.log("Prošao test stabilnog dnevnog izazova, uključujući prijelaze ljetnog i zimskog računanja vremena.");
