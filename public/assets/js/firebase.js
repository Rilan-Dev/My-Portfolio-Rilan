import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";
import {
  getAnalytics,
  isSupported as isAnalyticsSupported,
  logEvent,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";
import { firebaseConfig } from "./firebase-config.js";

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

let analyticsInstance = null;
let analyticsInitPromise = null;

export function initAnalytics() {
  if (!analyticsInitPromise) {
    analyticsInitPromise = isAnalyticsSupported()
      .then((supported) => (supported ? getAnalytics(app) : null))
      .then((instance) => {
        analyticsInstance = instance;
        return instance;
      })
      .catch((error) => {
        console.warn("Firebase Analytics could not be initialized:", error);
        return null;
      });
  }

  return analyticsInitPromise;
}

export function getAnalyticsInstance() {
  return analyticsInstance;
}

// Kick off analytics initialisation eagerly so events are captured ASAP.
initAnalytics();

export { app, auth, db, storage, logEvent };
