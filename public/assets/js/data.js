"use strict";

import {
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  addDoc,
  collection,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { db } from "./firebase.js";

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
  const docRef = getPortfolioDocRef();
  const snapshot = await getDoc(docRef);

  if (snapshot.exists()) {
    const data = snapshot.data();
    return isRecord(data) ? data : {};
  }

  return {};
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
    (snapshot) => {
      const data = snapshot.exists() ? snapshot.data() : {};
      cachedPortfolioData = isRecord(data) ? data : {};
      callback(deepClone(cachedPortfolioData));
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
  await setDoc(docRef, payload, { merge: true });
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
