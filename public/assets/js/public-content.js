"use strict";

// The public snapshot is versioned with the source code and is safe to display
// even when Firebase is slow, unreachable, or contains superseded content.
let snapshotPromise;
const SNAPSHOT_URL = new URL("../../data/exported-portfolio.json", import.meta.url);

export function getBundledPortfolio() {
  if (!snapshotPromise) {
    snapshotPromise = fetch(SNAPSHOT_URL, { cache: "no-cache" })
      .then((response) => {
        if (!response.ok) throw new Error("Public portfolio snapshot unavailable");
        return response.json();
      })
      .then((data) => {
        if (!data || !Array.isArray(data.portfolio?.projects) || !data.personalInfo) {
          throw new Error("Invalid portfolio snapshot");
        }
        return data;
      })
      .catch((error) => {
        snapshotPromise = null;
        throw error;
      });
  }
  return snapshotPromise.then((data) => structuredClone(data));
}

function getPath(obj, path) {
  return path.split(".").reduce((item, segment) => item?.[segment], obj);
}
function setPath(obj, path, value) {
  const segments = path.split(".");
  let curr = obj;
  for (const part of segments.slice(0, -1)) {
    if (!Object.prototype.hasOwnProperty.call(curr, part) ||
        !curr[part] || typeof curr[part] !== "object" || Array.isArray(curr[part])) {
      curr[part] = {};
    }
    curr = curr[part];
  }
  curr[segments.at(-1)] = structuredClone(value);
}

// Legacy Firestore contains outdated biographical copy, private HR details,
// and expired image tokens. Only explicit post-refresh editor saves override
// the validated public snapshot. No legacy fields are silently published.
export function reconcilePortfolio(bundled, firestoreData) {
  const result = structuredClone(bundled);
  if (!firestoreData || typeof firestoreData !== "object") return result;
  const edits = Array.isArray(firestoreData.publicEditedPaths) ?
    firestoreData.publicEditedPaths : [];
  for (const path of edits) {
    if (typeof path !== "string" || !/^(personalInfo|about|resume|portfolio|blog)\.[a-zA-Z0-9_.-]+$/.test(path)) {
      continue;
    }
    const value = getPath(firestoreData, path);
    if (value !== undefined) setPath(result, path, value);
  }
  return result;
}

export function collectPortfolioLeafPaths(partial) {
  const allowed = new Set(["personalInfo", "about", "resume", "portfolio", "blog"]);
  const paths = [];
  const walk = (obj, parts) => {
    for (const [key, value] of Object.entries(obj || {})) {
      if (!/^[a-zA-Z0-9_-]+$/.test(key)) continue;
      const next = [...parts, key];
      if (!allowed.has(next[0])) continue;
      if (value && typeof value === "object" && !Array.isArray(value)) walk(value, next);
      else if (next.length >= 2) paths.push(next.join("."));
    }
  };
  walk(partial, []);
  return paths;
}
