/** Returns a stable daily-word index for a local calendar date (YYYY-MM-DD).
 * Uses the calendar day, not elapsed milliseconds since local midnight, so DST
 * transitions cannot repeat or skip a daily challenge.
 */
export function getDailyWordIndex(localDate, wordCount) {
  if (!Number.isInteger(wordCount) || wordCount <= 0) {
    throw new RangeError("wordCount mora biti pozitivan cijeli broj.");
  }
  if (typeof localDate !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(localDate)) {
    throw new TypeError("Datum mora biti u obliku YYYY-MM-DD.");
  }
  const [year, month, day] = localDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new RangeError("Neispravan kalendarski datum.");
  }
  const dayNumber = Math.floor(date.getTime() / 86400000);
  return ((dayNumber % wordCount) + wordCount) % wordCount;
}
