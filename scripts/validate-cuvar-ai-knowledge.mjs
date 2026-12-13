import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const recordsDir = path.join(root, "docs/cuvar-ai/knowledge/records");
const schemaPath = path.join(root, "docs/cuvar-ai/knowledge/knowledge-record.schema.json");

const schema = JSON.parse(await readFile(schemaPath, "utf8"));

function validate(value, rule, pointer = "$") {
  const errors = [];
  const types = Array.isArray(rule.type) ? rule.type : rule.type ? [rule.type] : [];
  const actualType = value === null ? "null" : Array.isArray(value) ? "array" : Number.isInteger(value) ? "integer" : typeof value;

  if (types.length && !types.includes(actualType) && !(actualType === "integer" && types.includes("number"))) {
    return [`${pointer}: očekivan tip ${types.join(" ili ")}, dobiven ${actualType}`];
  }
  if (Object.hasOwn(rule, "const") && value !== rule.const) errors.push(`${pointer}: vrijednost mora biti ${JSON.stringify(rule.const)}`);
  if (rule.enum && !rule.enum.includes(value)) errors.push(`${pointer}: vrijednost nije u dopuštenom popisu`);

  if (typeof value === "string") {
    if (rule.minLength && value.length < rule.minLength) errors.push(`${pointer}: tekst je kraći od ${rule.minLength} znakova`);
    if (rule.maxLength && value.length > rule.maxLength) errors.push(`${pointer}: tekst prelazi ${rule.maxLength} znakova`);
    if (rule.pattern && !(new RegExp(rule.pattern).test(value))) errors.push(`${pointer}: tekst ne odgovara obrascu ${rule.pattern}`);
    if (rule.format === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(value)) errors.push(`${pointer}: očekivan je datum YYYY-MM-DD`);
    if (rule.format === "date-time" && Number.isNaN(Date.parse(value))) errors.push(`${pointer}: očekivan je valjan datum i vrijeme`);
    if (rule.format === "uri") {
      try {
        const url = new URL(value);
        if (!["http:", "https:"].includes(url.protocol)) errors.push(`${pointer}: dopušteni su samo HTTP(S) izvori`);
      } catch {
        errors.push(`${pointer}: očekivan je valjan URL`);
      }
    }
  }

  if (typeof value === "number") {
    if (rule.minimum !== undefined && value < rule.minimum) errors.push(`${pointer}: vrijednost je manja od ${rule.minimum}`);
    if (rule.maximum !== undefined && value > rule.maximum) errors.push(`${pointer}: vrijednost je veća od ${rule.maximum}`);
  }

  if (Array.isArray(value)) {
    if (rule.minItems !== undefined && value.length < rule.minItems) errors.push(`${pointer}: potrebno je najmanje ${rule.minItems} elemenata`);
    if (rule.uniqueItems && new Set(value.map(item => JSON.stringify(item))).size !== value.length) errors.push(`${pointer}: pronađeni su duplikati`);
    if (rule.items) value.forEach((item, index) => errors.push(...validate(item, rule.items, `${pointer}[${index}]`)));
  }

  if (value && typeof value === "object" && !Array.isArray(value)) {
    for (const key of rule.required ?? []) {
      if (!Object.hasOwn(value, key)) errors.push(`${pointer}.${key}: obvezno polje nedostaje`);
    }
    for (const key of Object.keys(value)) {
      if (rule.additionalProperties === false && !Object.hasOwn(rule.properties ?? {}, key)) {
        errors.push(`${pointer}.${key}: neočekivano polje`);
      } else if (rule.properties?.[key]) {
        errors.push(...validate(value[key], rule.properties[key], `${pointer}.${key}`));
      }
    }
  }
  return errors;
}

const entries = (await readdir(recordsDir)).filter(name => name.endsWith(".json")).sort();
if (entries.length === 0) {
  console.error("Nema JSON zapisa za provjeru.");
  process.exit(1);
}

let failed = false;
for (const name of entries) {
  const file = path.join(recordsDir, name);
  try {
    const record = JSON.parse(await readFile(file, "utf8"));
    const errors = validate(record, schema);
    if (errors.length) {
      failed = true;
      console.error(`NEISPRAVNO: ${path.relative(root, file)}`);
      for (const error of errors) console.error(`  - ${error}`);
    } else {
      console.log(`ISPRAVNO: ${path.relative(root, file)}`);
    }
  } catch (error) {
    failed = true;
    console.error(`GREŠKA: ${path.relative(root, file)}: ${error.message}`);
  }
}

if (failed) process.exit(1);
console.log(`Provjereno zapisa: ${entries.length}. Svi zapisi odgovaraju shemi ${schema.$id}.`);
