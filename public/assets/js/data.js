"use strict";

import {
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  addDoc,
  collection,
  serverTimestamp,
  arrayUnion,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db } from "./firebase.js";
import { getBundledPortfolio, reconcilePortfolio, collectPortfolioLeafPaths } from "./public-content.js";

const PORTFOLIO_COLLECTION = "portfolio";
const PORTFOLIO_DOC_ID = "default";
const CONTACT_MESSAGES_COLLECTION = "contactMessages";

function deepClone(data) {
  return JSON.parse(JSON.stringify(data));
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function deepMerge(target = {}, source = {}) {
  const result = { ...target };

  Object.keys(source).forEach((key) => {
    const incoming = source[key];
    const current = result[key];

    if (Array.isArray(incoming)) {
      result[key] = incoming.slice();
      return;
    }

    if (isRecord(incoming) && isRecord(current)) {
      result[key] = deepMerge(current, incoming);
      return;
    }

    if (isRecord(incoming)) {
      result[key] = deepMerge({}, incoming);
      return;
    }

    result[key] = incoming;
  });

  return result;
}

function getPortfolioDocRef() {
  return doc(db, PORTFOLIO_COLLECTION, PORTFOLIO_DOC_ID);
}

async function loadPortfolioDataFromFirestore() {
  const [bundled, snapshot] = await Promise.all([
    getBundledPortfolio(),
    getDoc(getPortfolioDocRef()),
  ]);
  return reconcilePortfolio(bundled, snapshot.exists() ? snapshot.data() : {});
}

let cachedPortfolioData = null;
let inFlightFetch = null;

export async function fetchPortfolioData(options = {}) {
  const { forceRefresh = false } = options;

  if (!forceRefresh && cachedPortfolioData) {
    return deepClone(cachedPortfolioData);
  }

  if (!inFlightFetch) {
    inFlightFetch = loadPortfolioDataFromFirestore()
      .then((data) => {
        cachedPortfolioData = data;
        return data;
      })
      .finally(() => {
        inFlightFetch = null;
      });
  }

  const data = await inFlightFetch;
  return deepClone(data);
}

export function subscribeToPortfolioData(callback, options = {}) {
  const { onError } = options;
  const docRef = getPortfolioDocRef();

  const unsubscribe = onSnapshot(
    docRef,
    async (snapshot) => {
      try {
        const bundled = await getBundledPortfolio();
        cachedPortfolioData = reconcilePortfolio(bundled, snapshot.exists() ? snapshot.data() : {});
        callback(deepClone(cachedPortfolioData));
      } catch (error) {
        if (onError) onError(error);
        else console.error("Cannot load portfolio content:", error);
      }
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        console.error("Error listening to portfolio changes:", error);
      }
    }
  );

  return unsubscribe;
}

export async function overwritePortfolioData(newData) {
  if (!isRecord(newData)) {
    throw new Error("Portfolio data must be a non-null object.");
  }

  const docRef = getPortfolioDocRef();
  const payload = deepClone(newData);
  payload.publicEditedPaths = collectPortfolioLeafPaths(payload);
  await setDoc(docRef, payload);
  cachedPortfolioData = payload;
  return deepClone(cachedPortfolioData);
}

export async function mergePortfolioData(partialData) {
  if (!isRecord(partialData)) {
    throw new Error("Partial portfolio data must be a non-null object.");
  }

  const docRef = getPortfolioDocRef();
  const payload = deepClone(partialData);
  const paths = collectPortfolioLeafPaths(payload);
  const changes = paths.length ? { ...payload, publicEditedPaths: arrayUnion(...paths) } : payload;
  await setDoc(docRef, changes, { merge: true });
  cachedPortfolioData = deepMerge(cachedPortfolioData || {}, payload);
  return deepClone(cachedPortfolioData);
}

export function getCachedPortfolioData() {
  return cachedPortfolioData ? deepClone(cachedPortfolioData) : null;
}

export async function submitContactMessage(message) {
  if (!isRecord(message)) {
    throw new Error("Contact message must be an object.");
  }

  const { name, email, body } = message;
  if (!name || !email || !body) {
    throw new Error("Name, email, and message are required.");
  }

  const payload = {
    name,
    email,
    message: body,
    createdAt: serverTimestamp(),
  };

  const messagesCollection = collection(db, CONTACT_MESSAGES_COLLECTION);
  await addDoc(messagesCollection, payload);
}
