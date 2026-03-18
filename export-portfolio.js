#!/usr/bin/env node
/**
 * Export the Firestore portfolio document to a plain JSON file.
 * Works anonymously if the document is world-readable (as in this project).
 *
 * Usage:
 *   node export-portfolio.js
 *   FIREBASE_PROJECT_ID=my-portfolio-rilan2025 node export-portfolio.js
 *   FIRESTORE_DOC_PATH=portfolio/default node export-portfolio.js
 */

import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "love-3f982";
const DOC_PATH = process.env.FIRESTORE_DOC_PATH || "portfolio/default";
const OUT_FILE = process.env.OUT_FILE || "data/exported-portfolio.json";

async function fetchDocument() {
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    PROJECT_ID
  )}/databases/(default)/documents/${DOC_PATH}`;
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to fetch document (${res.status}): ${text}`);
  }
  return res.json();
}

function decodeValue(value) {
  if (value === null || value === undefined) return null;
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("timestampValue" in value) return value.timestampValue;
  if ("nullValue" in value) return null;
  if ("mapValue" in value) return decodeMap(value.mapValue);
  if ("arrayValue" in value) return decodeArray(value.arrayValue);
  if ("referenceValue" in value) return value.referenceValue;
  if ("geoPointValue" in value) return value.geoPointValue;
  return value;
}

function decodeMap(mapValue = {}) {
  const result = {};
  const fields = mapValue.fields || {};
  Object.entries(fields).forEach(([key, val]) => {
    result[key] = decodeValue(val);
  });
  return result;
}

function decodeArray(arrayValue = {}) {
  const values = arrayValue.values || [];
  return values.map((v) => decodeValue(v));
}

async function main() {
  const raw = await fetchDocument();
  const plain = raw.fields ? decodeMap({ fields: raw.fields }) : {};

  const outPath = path.resolve(OUT_FILE);
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(plain, null, 2), "utf8");

  console.log(`Exported ${DOC_PATH} from project ${PROJECT_ID} to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
