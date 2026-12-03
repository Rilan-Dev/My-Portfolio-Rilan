#!/usr/bin/env python3
from pathlib import Path
root=Path("/tmp/portfolio-audit-20261204")
def load(path): return (root/path).read_text(encoding="utf-8")
def write(path,body): (root/path).write_text(body,encoding="utf-8")
def replace(s,old,new,reason):
 if s.count(old)!=1: raise ValueError(f"{reason}: pattern found {s.count(old)} times")
 return s.replace(old,new)

p="public/assets/js/data.js"
s=load(p)
s=replace(s,'  serverTimestamp,\n','  serverTimestamp,\n  arrayUnion,\n',"firebase arrayUnion")
s=replace(s,'import { db } from "./firebase.js";','import { db } from "./firebase.js";\nimport { getBundledPortfolio, reconcilePortfolio, collectPortfolioLeafPaths } from "./public-content.js";',"data imports")
s=replace(s,'''async function loadPortfolioDataFromFirestore() {
  const docRef = getPortfolioDocRef();
  const snapshot = await getDoc(docRef);

  if (snapshot.exists()) {
    const data = snapshot.data();
    return isRecord(data) ? data : {};
  }

  return {};
}''','''async function loadPortfolioDataFromFirestore() {
  const [bundled, snapshot] = await Promise.all([
    getBundledPortfolio(),
    getDoc(getPortfolioDocRef()),
  ]);
  return reconcilePortfolio(bundled, snapshot.exists() ? snapshot.data() : {});
}''',"snapshot reconcile")
s=replace(s,'''    (snapshot) => {
      const data = snapshot.exists() ? snapshot.data() : {};
      cachedPortfolioData = isRecord(data) ? data : {};
      callback(deepClone(cachedPortfolioData));
    },''','''    async (snapshot) => {
      try {
        const bundled = await getBundledPortfolio();
        cachedPortfolioData = reconcilePortfolio(bundled, snapshot.exists() ? snapshot.data() : {});
        callback(deepClone(cachedPortfolioData));
      } catch (error) {
        if (onError) onError(error);
        else console.error("Cannot load portfolio content:", error);
      }
    },''',"live reconcile")
s=replace(s,'''  const payload = deepClone(newData);
  await setDoc(docRef, payload);''','''  const payload = deepClone(newData);
  payload.publicEditedPaths = collectPortfolioLeafPaths(payload);
  await setDoc(docRef, payload);''',"overwrite edited paths")
s=replace(s,'''  const payload = deepClone(partialData);
  await setDoc(docRef, payload, { merge: true });''','''  const payload = deepClone(partialData);
  const paths = collectPortfolioLeafPaths(payload);
  const changes = paths.length ? { ...payload, publicEditedPaths: arrayUnion(...paths) } : payload;
  await setDoc(docRef, changes, { merge: true });''',"merge edited paths")
write(p,s)

p="public/assets/js/script.js"
s=load(p)
old='''import {
  fetchPortfolioData,
  subscribeToPortfolioData,
  submitContactMessage,
} from "./data.js";
import { initAnalytics, logEvent, getAnalyticsInstance } from "./firebase.js";'''
new='''import { getBundledPortfolio } from "./public-content.js";

// Render the public content before loading Firebase modules.
let firebaseModule;
let firebaseModulePromise;
function loadFirebaseModule() {
  if (!firebaseModulePromise) {
    firebaseModulePromise = import("./firebase.js").then((module) => {
      firebaseModule = module;
      return module;
    });
  }
  return firebaseModulePromise;
}
function initAnalytics() { return loadFirebaseModule().then((module) => module.initAnalytics()); }
function getAnalyticsInstance() { return firebaseModule?.getAnalyticsInstance() || null; }
function logEvent(...args) { return firebaseModule?.logEvent(...args); }
async function submitContactMessage(message) {
  const { submitContactMessage: submit } = await import("./data.js");
  return submit(message);
}
function subscribeToPortfolioData(callback, options) {
  let cancelled = false;
  let unsubscribe = () => {};
  import("./data.js").then((module) => {
    if (!cancelled) unsubscribe = module.subscribeToPortfolioData(callback, options);
  }).catch((error) => options?.onError?.(error));
  return () => { cancelled = true; unsubscribe(); };
}'''
s=replace(s,old,new,"lazy Firebase")
start=s.index("// The legacy database still contains generic template material.")
end=s.index("function truncateText",start)
s=s[:start]+s[end:]
s=replace(s,'''async function loadInitialData() {
  try {
    const data = await fetchPortfolioData();
    portfolioData = hasPublicContent(data) ? polishLegacyPortfolio(data) : await loadBundledPortfolioData();
  } catch (error) {
    console.warn("Live content unavailable; loading bundled portfolio:", error);
    portfolioData = await loadBundledPortfolioData();
  }
  renderPortfolio(portfolioData);
}''','''async function loadInitialData() {
  try {
    portfolioData = await getBundledPortfolio();
    renderPortfolio(portfolioData);
  } catch (error) {
    console.error("Could not load public portfolio snapshot:", error);
    const note = document.getElementById("content-loading-status");
    if (note) note.textContent = "Content temporarily unavailable. Please use the email link to get in touch.";
  }
}''',"static first")
s=replace(s,'''    portfolioData = polishLegacyPortfolio(data);
    renderPortfolio(portfolioData);''','''    portfolioData = data;
    renderPortfolio(portfolioData);''',"remove legacy")
s=replace(s,'''      anchor.className = "social-link";
      anchor.target = "_blank";''','''      anchor.className = "social-link";
      anchor.setAttribute("aria-label", social.label || "Open professional social profile");
      anchor.title = social.label || "Social profile";
      anchor.target = "_blank";''',"accessible social")
old='''      const anchor = document.createElement("a");
      const externalUrl = sanitizeUrl(project.link);
      if (externalUrl !== "#") {
        anchor.href = externalUrl;
        if (/^https?:\\/\\//i.test(externalUrl)) {
          anchor.target = "_blank";
          anchor.rel = "noopener noreferrer";
        }
      } else {
        anchor.href = `./project-detail.html?id=${index}`;
      }'''
new='''      const anchor = document.createElement("a");
      const slug = (project.slug || project.title || `project-${index}`)
        .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      anchor.href = `./project-detail.html?slug=${encodeURIComponent(slug)}`;
      anchor.setAttribute("aria-label", `View case study: ${project.title || "Project"}`);'''
s=replace(s,old,new,"project internal links")
start=s.index("function getProjectImage(project = {}) {")
end=s.index("function truncateText",start)
s=s[:start]+'''function getProjectImage(project = {}) {
  const image = getSafeImage(project.image, "");
  if (image.startsWith("./assets/images/") && image !== "") return image;
  const title = String(project.title || "").toLowerCase();
  const thumbnails = [
    ["mtton", "mtton-logo"], ["gif play", "gifplay-logo"],
    ["megzy admin", "megzy-logo"], ["megzy user", "megzy-user-logo"],
    ["estore", "e-store-logo"], ["e-store", "e-store-logo"],
    ["matrimonial", "matrimonial-logo"], ["rag", "rag-logo"],
    ["cyberbullying", "cyberbullying-logo"]
  ];
  const found = thumbnails.find(([prefix]) => title.includes(prefix));
  return found ? `./assets/images/optimized/${found[1]}.webp` : FALLBACKS.project;
}

'''+s[end:]
start=s.index("    skills.forEach((skill) => {")
end=s.index("    });\n  }\n}\n\nfunction loadPortfolioSection",start)+len("    });")
s=s[:start]+'''    skills.forEach((skill) => {
      if (!Array.isArray(skill.items)) return;
      const li = document.createElement("li");
      li.className = "skills-item skill-group";
      const title = document.createElement("h4");
      title.className = "h4";
      title.textContent = skill.name || "Technical skills";
      const chips = document.createElement("div");
      chips.className = "skill-chip-list";
      skill.items.forEach((item) => {
        const chip = document.createElement("span");
        chip.className = "skill-chip";
        chip.textContent = String(item);
        chips.appendChild(chip);
      });
      li.append(title, chips);
      skillsList.appendChild(li);
    });'''+s[end:]
s=replace(s,'''      anchor.appendChild(figure);
      anchor.appendChild(title);
      anchor.appendChild(categoryText);''','''      anchor.appendChild(figure);
      anchor.appendChild(title);
      anchor.appendChild(categoryText);
      if (project.description) {
        const summary = document.createElement("p");
        summary.className = "project-summary";
        summary.textContent = truncateText(project.description, 155);
        anchor.appendChild(summary);
      }
      const more = document.createElement("span");
      more.className = "project-more";
      more.textContent = "View case study";
      anchor.appendChild(more);''',"card descriptions")
s=replace(s,'''      if (submitButton) {
        submitButton.disabled = false;
      }
    }
  });

  form.dataset.bound = "true";''','''      if (submitButton) submitButton.disabled = !form.checkValidity();
    }
  });

  form.dataset.bound = "true";''',"contact validity")
s=replace(s,'''    if (!name || !email || !body) {
      setStatus("Please complete all fields.", true);
      return;
    }''','''    const honeypot = form.querySelector('[name="company_website"]')?.value?.trim();
    if (honeypot) {
      setStatus("Message sent. Thank you!", false);
      form.reset();
      return;
    }
    if (!name || !email || !body || body.length > 2000) {
      setStatus("Please complete all fields (maximum 2,000 message characters).", true);
      return;
    }''',"honeypot")
write(p,s)
print("PATCH-COMPLETE",len(s))
