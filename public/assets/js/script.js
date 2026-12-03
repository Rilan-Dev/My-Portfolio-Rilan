"use strict";

import {
  fetchPortfolioData,
  subscribeToPortfolioData,
  submitContactMessage,
} from "./data.js";
import { initAnalytics, logEvent, getAnalyticsInstance } from "./firebase.js";

let portfolioData = null;
let unsubscribePortfolioListener = null;
let staticFeaturesInitialized = false;
let testimonialHandlersBound = false;
let filterHandlersInitialized = false;
let currentFilterValue = "all";
let categoryLabelMap = {};
let blogModalElements = {};
let markdownLoaderPromise = null;

const ICON_NAME_PATTERN = /^[a-z0-9-]+$/i;
const FALLBACKS = {
  avatar: "./assets/images/my-avatar.png",
  service: "./assets/images/icon-dev.svg",
  testimonial: "./assets/images/avatar-1.png",
  client: "./assets/images/logo-1-color.png",
  project: "./assets/images/logo.svg",
  blog: "./assets/images/blog-1.jpg",
};

function sanitizeText(value) {
  if (typeof value !== "string") return "";
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return char;
    }
  });
}

function sanitizeUrl(url) {
  if (typeof url !== "string") return "#";
  const trimmed = url.trim();
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) {
    return trimmed;
  }
  return "#";
}

function sanitizeIconName(name, fallback = "link-outline") {
  if (typeof name !== "string") return fallback;
  const normalized = name.trim();
  return ICON_NAME_PATTERN.test(normalized) ? normalized : fallback;
}

function getSafeImage(url, fallback) {
  const safe = sanitizeUrl(url || "");
  if (safe !== "#") return safe;
  // The link sanitizer rejects relative paths; local portfolio images are safe.
  if (typeof url === "string") {
    const path = url.trim();
    if (/^\.\/assets\/images\/[a-z0-9_.%-]+$/i.test(path) && !path.includes("..")) return path;
  }
  return fallback;
}

function setImageFallback(image, fallback) {
  image.addEventListener("error", () => {
    const fallbackUrl = new URL(fallback, location.href).href;
    if (image.src !== fallbackUrl) image.src = fallbackUrl;
  });
}

// Prefer project-specific local assets over expired Firebase Storage download tokens.
// These files are committed alongside the site, so they work without Storage access.
function getProjectImage(project = {}) {
  const title = String(project.title || "").toLowerCase();
  const thumbnails = [
    ["mtton", "mtton-logo.png"],
    ["gif play", "gifplay-logo.png"],
    ["megzy admin", "megzy-logo.png"],
    ["megzy user", "megzy-user-logo.png"],
    ["estore", "e-store-logo.png"],
    ["e-store", "e-store-logo.png"],
    ["tamil matrimonial", "matrimonial-logo.png"],
    ["ai rag", "rag-logo.jpg"],
    ["cyberbullying", "cyberbullying-logo.jpg"]
  ];
  const found = thumbnails.find(([prefix]) => title.includes(prefix));
  return found ? `./assets/images/${found[1]}` : getSafeImage(project.image, FALLBACKS.project);
}

// The legacy database still contains generic template material. Repair only the
// recognized boilerplate in the public rendering; do not overwrite Firestore.
function polishLegacyPortfolio(data) {
  if (!hasPublicContent(data)) return data;
  const text = data.about?.text || [];
  const stockBiography = Array.isArray(text) && text.some((s) =>
    /Creative Director and UI\/UX Designer from Sydney|famous brand companies/i.test(String(s))
  );
  if (!stockBiography) return data;
  return {
    ...data,
    personalInfo: {
      ...data.personalInfo,
      title: "Full-Stack & AI Developer",
      contacts: (data.personalInfo?.contacts || []).filter((item) =>
        !["Birthday", "Phone", "Location"].includes(item.title)
      ).concat([{title:"Location",value:"Dubai, United Arab Emirates",icon:"location-outline",type:"text"}]),
      socialLinks: [{icon:"logo-github",link:"https://github.com/Rilan-Dev"}]
    },
    about: {
      ...data.about,
      text: [
        "Dubai-based full-stack and AI-focused developer building practical web and mobile applications, backend APIs, and cloud services.",
        "My recent work includes AI assistants, retrieval-augmented generation, multi-provider integrations and business software. I focus on maintainability, security, performance and thoughtful product design."
      ],
      services: [
        {title:"Full-stack applications",description:"Modern web interfaces, backend APIs and database-driven business tools.",icon:"./assets/images/icon-dev.svg"},
        {title:"AI engineering",description:"RAG knowledge retrieval, AI assistants and flexible LLM integrations.",icon:"./assets/images/icon-design.svg"},
        {title:"Mobile development",description:"Flutter and Android applications with backend integrations.",icon:"./assets/images/icon-app.svg"},
        {title:"Cloud deployment",description:"Containers, hosting, deployment workflows and performance diagnostics.",icon:"./assets/images/icon-photo.svg"}
      ],
      testimonials: [],
      clients: []
    }
  };
}
function hasPublicContent(data) {
  return Boolean(data && typeof data === "object" && (data.personalInfo || data.about || data.portfolio));
}
async function loadBundledPortfolioData() {
  try {
    const response = await fetch("./data/exported-portfolio.json", { cache: "no-cache" });
    if (!response.ok) throw Error("Bundled content unavailable");
    const data = await response.json();
    return hasPublicContent(data) ? data : {};
  } catch (error) {
    console.warn("Bundled portfolio content unavailable:", error);
    return {};
  }
}

function truncateText(text, maxLength = 200) {
  if (typeof text !== "string") return "";
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1)}…`;
}

function stripMarkdown(md = "") {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/\!\[[^\]]*]\([^)]+\)/g, " ")
    .replace(/\[[^\]]*]\([^)]+\)/g, " ")
    .replace(/[*_~>#-]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function sanitizeHtml(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html || "", "text/html");
  doc.querySelectorAll("script, style").forEach((node) => node.remove());
  doc.querySelectorAll("*").forEach((el) => {
    [...el.attributes].forEach((attr) => {
      const name = attr.name.toLowerCase();
      if (name.startsWith("on")) {
        el.removeAttribute(attr.name);
        return;
      }
      if ((name === "src" || name === "href") && !/^(https?:|mailto:|tel:|#)/i.test(attr.value)) {
        el.removeAttribute(attr.name);
      }
    });
  });
  return doc.body.innerHTML;
}

function loadMarkdownParser() {
  if (typeof window !== "undefined" && window.marked) {
    return Promise.resolve(window.marked);
  }
  if (!markdownLoaderPromise) {
    markdownLoaderPromise = import("./marked.esm.js")
      .then((mod) => {
        window.marked = mod.marked;
        return mod.marked;
      })
      .catch(() => null);
  }
  return markdownLoaderPromise;
}

function renderMarkdownSafe(md) {
  let rawHtml = "";
  if (md && typeof window !== "undefined" && window.marked) {
    rawHtml = window.marked.parse(md);
  } else if (typeof md === "string") {
    rawHtml = md.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
  }
  return sanitizeHtml(rawHtml);
}

document.addEventListener("DOMContentLoaded", initializeApplication);

async function initializeApplication() {
  initAnalytics()
    .then((analytics) => {
      if (analytics) {
        logEvent(analytics, "screen_view", {
          firebase_screen: "portfolio",
          firebase_screen_class: "LandingPage",
        });
      }
    })
    .catch(() => { });

  loadMarkdownParser().catch(() => { });

  await loadInitialData();
  initStaticFunctionality();
  bindDynamicInteractions();
  setupRealtimeUpdates();
}

async function loadInitialData() {
  try {
    const data = await fetchPortfolioData();
    portfolioData = hasPublicContent(data) ? polishLegacyPortfolio(data) : await loadBundledPortfolioData();
  } catch (error) {
    console.warn("Live content unavailable; loading bundled portfolio:", error);
    portfolioData = await loadBundledPortfolioData();
  }
  renderPortfolio(portfolioData);
}

function setupRealtimeUpdates() {
  if (unsubscribePortfolioListener) {
    unsubscribePortfolioListener();
  }

  unsubscribePortfolioListener = subscribeToPortfolioData((data) => {
    if (!hasPublicContent(data)) return;
    portfolioData = polishLegacyPortfolio(data);
    renderPortfolio(portfolioData);
    bindDynamicInteractions();
  }, {
    onError: (error) => {
      console.error("Real-time portfolio listener failed:", error);
    },
  });
}

function renderPortfolio(data) {
  if (!data || typeof data !== "object") {
    return;
  }

  loadPersonalInfo(data.personalInfo);
  loadAboutSection(data.about);
  loadResumeSection(data.resume);
  loadPortfolioSection(data.portfolio);
  loadBlogSection(data.blog);

  const analytics = getAnalyticsInstance();
  if (analytics) {
    logEvent(analytics, "portfolio_content_rendered");
  }
}

function bindDynamicInteractions() {
  initTestimonialModals();
  bindPortfolioFilters();
  bindBlogCards();
}

function loadPersonalInfo(personalInfo = {}) {
  const nameElement = document.getElementById("sidebar-name");
  const titleElement = document.getElementById("sidebar-title");
  const avatarImg = document.getElementById("avatar-img");

  if (nameElement) {
    nameElement.textContent = personalInfo.name || "";
  }

  if (titleElement) {
    titleElement.textContent = personalInfo.title || "";
  }

  if (avatarImg) {
    avatarImg.src = getSafeImage(personalInfo.avatar, FALLBACKS.avatar);
    avatarImg.alt = personalInfo.name || "Profile avatar";
    setImageFallback(avatarImg, FALLBACKS.avatar);
  }

  const contactsList = document.getElementById("contacts-list");
  if (contactsList) {
    contactsList.innerHTML = "";
    const contacts = Array.isArray(personalInfo.contacts)
      ? personalInfo.contacts
      : [];

    contacts.forEach((contact) => {
      const li = document.createElement("li");
      li.className = "contact-item";

      const iconBox = document.createElement("div");
      iconBox.className = "icon-box";
      const icon = document.createElement("ion-icon");
      icon.setAttribute(
        "name",
        sanitizeIconName(contact.icon || "information-circle-outline", "information-circle-outline")
      );
      iconBox.appendChild(icon);

      const infoBox = document.createElement("div");
      infoBox.className = "contact-info";

      const title = document.createElement("p");
      title.className = "contact-title";
      title.textContent = contact.title || "";
      infoBox.appendChild(title);

      const type = (contact.type || "text").toLowerCase();
      const value = contact.value || "";

      if (type === "link" && contact.link) {
        const link = document.createElement("a");
        link.className = "contact-link";
        link.href = sanitizeUrl(contact.link);
        link.textContent = value;
        infoBox.appendChild(link);
      } else if (type === "time") {
        const time = document.createElement("time");
        time.textContent = value;
        infoBox.appendChild(time);
      } else {
        const address = document.createElement("address");
        address.textContent = value;
        infoBox.appendChild(address);
      }

      li.appendChild(iconBox);
      li.appendChild(infoBox);
      contactsList.appendChild(li);
    });
  }

  const socialList = document.getElementById("social-list");
  if (socialList) {
    socialList.innerHTML = "";
    const socials = Array.isArray(personalInfo.socialLinks)
      ? personalInfo.socialLinks
      : [];

    socials.forEach((social) => {
      const li = document.createElement("li");
      li.className = "social-item";

      const anchor = document.createElement("a");
      anchor.href = sanitizeUrl(social.link || "#");
      anchor.className = "social-link";
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";

      const icon = document.createElement("ion-icon");
      icon.setAttribute("name", sanitizeIconName(social.icon || "link-outline", "link-outline"));
      anchor.appendChild(icon);

      li.appendChild(anchor);

      socialList.appendChild(li);
    });
  }
}

function loadAboutSection(about = {}) {
  const aboutTextContainer = document.getElementById("about-text");
  if (aboutTextContainer) {
    aboutTextContainer.innerHTML = "";
    const aboutParagraphs = Array.isArray(about.text) ? about.text : [];
    aboutParagraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      aboutTextContainer.appendChild(p);
    });
  }

  const serviceList = document.getElementById("service-list");
  if (serviceList) {
    serviceList.innerHTML = "";
    const services = Array.isArray(about.services) ? about.services : [];
    services.forEach((service) => {
      const li = document.createElement("li");
      li.className = "service-item";

      const iconBox = document.createElement("div");
      iconBox.className = "service-icon-box";
      const iconImg = document.createElement("img");
      iconImg.src = getSafeImage(service.icon, FALLBACKS.service);
      iconImg.alt = `${service.title || "Service"} icon`;
      iconImg.width = 40;
      iconBox.appendChild(iconImg);

      const contentBox = document.createElement("div");
      contentBox.className = "service-content-box";
      const title = document.createElement("h4");
      title.className = "h4 service-item-title";
      title.textContent = service.title || "";
      const description = document.createElement("p");
      description.className = "service-item-text";
      description.textContent = service.description || "";
      contentBox.appendChild(title);
      contentBox.appendChild(description);

      li.appendChild(iconBox);
      li.appendChild(contentBox);

      serviceList.appendChild(li);
    });
  }

  const testimonialsList = document.getElementById("testimonials-list");
  if (testimonialsList) {
    testimonialsList.innerHTML = "";
    const testimonials = Array.isArray(about.testimonials)
      ? about.testimonials
      : [];

    testimonials.forEach((testimonial, index) => {
      const li = document.createElement("li");
      li.className = "testimonials-item";

      const card = document.createElement("div");
      card.className = "content-card";
      card.setAttribute("data-testimonials-item", "");
      card.dataset.testimonialIndex = String(index);

      const figure = document.createElement("figure");
      figure.className = "testimonials-avatar-box";
      const img = document.createElement("img");
      img.src = getSafeImage(testimonial.avatar, FALLBACKS.testimonial);
      img.alt = testimonial.name || "Testimonial";
      img.width = 60;
      img.dataset.testimonialsAvatar = "";
      figure.appendChild(img);

      const title = document.createElement("h4");
      title.className = "h4 testimonials-item-title";
      title.dataset.testimonialsTitle = "";
      title.textContent = testimonial.name || "";

      const textWrapper = document.createElement("div");
      textWrapper.className = "testimonials-text";
      textWrapper.dataset.testimonialsText = "";
      const paragraph = document.createElement("p");
      paragraph.textContent = testimonial.text || "";
      textWrapper.appendChild(paragraph);

      card.appendChild(figure);
      card.appendChild(title);
      card.appendChild(textWrapper);

      li.appendChild(card);
      testimonialsList.appendChild(li);
    });
  }

  const clientsList = document.getElementById("clients-list");
  if (clientsList) {
    clientsList.innerHTML = "";
    const clients = Array.isArray(about.clients) ? about.clients : [];
    clients.forEach((clientLogo) => {
      const li = document.createElement("li");
      li.className = "clients-item";

      const anchor = document.createElement("a");
      anchor.href = "#";
      const img = document.createElement("img");
      img.src = getSafeImage(typeof clientLogo === "string" ? clientLogo : "", FALLBACKS.client);
      img.alt = "client logo";
      anchor.appendChild(img);

      li.appendChild(anchor);

      clientsList.appendChild(li);
    });
  }
}

function loadResumeSection(resume = {}) {
  const educationList = document.getElementById("education-list");
  if (educationList) {
    educationList.innerHTML = "";
    const educationItems = Array.isArray(resume.education)
      ? resume.education
      : [];
    educationItems.forEach((edu) => {
      const li = document.createElement("li");
      li.className = "timeline-item";

      const title = document.createElement("h4");
      title.className = "h4 timeline-item-title";
      title.textContent = edu.institution || "";

      const period = document.createElement("span");
      period.textContent = edu.period || "";

      const description = document.createElement("p");
      description.className = "timeline-text";
      description.textContent = edu.description || "";

      li.appendChild(title);
      li.appendChild(period);
      li.appendChild(description);

      educationList.appendChild(li);
    });
  }

  const experienceList = document.getElementById("experience-list");
  if (experienceList) {
    experienceList.innerHTML = "";
    const experienceItems = Array.isArray(resume.experience)
      ? resume.experience
      : [];
    experienceItems.forEach((exp) => {
      const li = document.createElement("li");
      li.className = "timeline-item";

      const title = document.createElement("h4");
      title.className = "h4 timeline-item-title";
      title.textContent = exp.position || "";

      const period = document.createElement("span");
      period.textContent = exp.period || "";

      const description = document.createElement("p");
      description.className = "timeline-text";
      description.textContent = exp.description || "";

      li.appendChild(title);
      li.appendChild(period);
      li.appendChild(description);

      experienceList.appendChild(li);
    });
  }

  const skillsList = document.getElementById("skills-list");
  if (skillsList) {
    skillsList.innerHTML = "";
    const skills = Array.isArray(resume.skills) ? resume.skills : [];
    skills.forEach((skill) => {
      const percentage = Number(skill.percentage) || 0;
      const cappedPercentage = Math.min(Math.max(percentage, 0), 100);
      const li = document.createElement("li");
      li.className = "skills-item";

      const titleWrapper = document.createElement("div");
      titleWrapper.className = "title-wrapper";
      const name = document.createElement("h5");
      name.className = "h5";
      name.textContent = skill.name || "";
      const data = document.createElement("data");
      data.value = String(cappedPercentage);
      data.textContent = `${cappedPercentage}%`;
      titleWrapper.appendChild(name);
      titleWrapper.appendChild(data);

      const progressBg = document.createElement("div");
      progressBg.className = "skill-progress-bg";
      const progressFill = document.createElement("div");
      progressFill.className = "skill-progress-fill";
      progressFill.style.width = `${cappedPercentage}%`;
      progressBg.appendChild(progressFill);

      li.appendChild(titleWrapper);
      li.appendChild(progressBg);

      skillsList.appendChild(li);
    });
  }
}

function loadPortfolioSection(portfolio = {}) {
  const rawCategories = Array.isArray(portfolio.categories)
    ? portfolio.categories
    : [];
  const normalizedCategories = rawCategories.map((category) => {
    const value =
      typeof category.value === "string"
        ? category.value.toLowerCase()
        : typeof category === "string"
          ? category.toLowerCase()
          : "all";
    const label =
      category.label ||
      category.title ||
      (typeof category === "string" ? category : "All");

    return {
      label,
      value: value || "all",
    };
  });

  if (normalizedCategories.length === 0) {
    normalizedCategories.push({ label: "All", value: "all" });
  }

  categoryLabelMap = {};
  normalizedCategories.forEach((category) => {
    categoryLabelMap[category.value] = category.label;
  });

  if (!categoryLabelMap[currentFilterValue]) {
    currentFilterValue = normalizedCategories[0].value;
  }

  const filterList = document.querySelector(".filter-list");
  if (filterList) {
    filterList.innerHTML = "";
    normalizedCategories.forEach((category) => {
      const li = document.createElement("li");
      li.className = "filter-item";

      const button = document.createElement("button");
      button.textContent = category.label;
      button.dataset.filterBtn = "";
      button.dataset.category = category.value;
      if (category.value === currentFilterValue) {
        button.classList.add("active");
      }

      li.appendChild(button);
      filterList.appendChild(li);
    });
  }

  const selectList = document.querySelector(".select-list");
  if (selectList) {
    selectList.innerHTML = "";
    normalizedCategories.forEach((category) => {
      const li = document.createElement("li");
      li.className = "select-item";

      const button = document.createElement("button");
      button.textContent = category.label;
      button.dataset.selectItem = category.value;

      li.appendChild(button);
      selectList.appendChild(li);
    });
  }

  const selectValue = document.querySelector("[data-selecct-value]");
  if (selectValue) {
    selectValue.innerText =
      categoryLabelMap[currentFilterValue] || normalizedCategories[0].label;
  }

  const projectList = document.getElementById("project-list");
  if (projectList) {
    projectList.innerHTML = "";
    const projects = Array.isArray(portfolio.projects)
      ? portfolio.projects
      : [];

    projects.forEach((project, index) => {
      const category =
        typeof project.category === "string"
          ? project.category.toLowerCase()
          : "all";

      const li = document.createElement("li");
      li.className = "project-item active";
      li.setAttribute("data-filter-item", "");
      li.dataset.category = category;

      const anchor = document.createElement("a");
      const externalUrl = sanitizeUrl(project.link);
      if (externalUrl !== "#") {
        anchor.href = externalUrl;
        if (/^https?:\/\//i.test(externalUrl)) {
          anchor.target = "_blank";
          anchor.rel = "noopener noreferrer";
        }
      } else {
        anchor.href = `./project-detail.html?id=${index}`;
      }

      const figure = document.createElement("figure");
      figure.className = "project-img";

      const iconBox = document.createElement("div");
      iconBox.className = "project-item-icon-box";
      const eyeIcon = document.createElement("ion-icon");
      eyeIcon.setAttribute("name", "eye-outline");
      iconBox.appendChild(eyeIcon);

      const img = document.createElement("img");
      img.alt = project.title || "Project";
      img.loading = "lazy";
      img.decoding = "async";
      setImageFallback(img, FALLBACKS.project);
      img.src = getProjectImage(project);

      figure.appendChild(iconBox);
      figure.appendChild(img);

      const title = document.createElement("h3");
      title.className = "project-title";
      title.textContent = project.title || "";

      const categoryText = document.createElement("p");
      categoryText.className = "project-category";
      categoryText.textContent = project.category || "";

      anchor.appendChild(figure);
      anchor.appendChild(title);
      anchor.appendChild(categoryText);

      li.appendChild(anchor);

      projectList.appendChild(li);
    });
  }
}

function loadBlogSection(blog = {}) {
  const blogList = document.getElementById("blog-list");
  if (!blogList) {
    return;
  }

  blogList.innerHTML = "";
  const posts = Array.isArray(blog.posts) ? blog.posts : [];

  posts.forEach((post, index) => {
    const li = document.createElement("li");
    li.className = "blog-card";
    li.dataset.blogIndex = String(index);

    const media = document.createElement("div");
    media.className = "blog-card-media";
    const img = document.createElement("img");
    img.alt = post.title || "Blog image";
    img.loading = "lazy";
    img.decoding = "async";
    setImageFallback(img, FALLBACKS.blog);
    img.src = getSafeImage(post.image, FALLBACKS.blog);
    media.appendChild(img);

    const body = document.createElement("div");
    body.className = "blog-card-body";

    const metaRow = document.createElement("div");
    metaRow.className = "blog-card-meta";

    const categoryBadge = document.createElement("span");
    categoryBadge.className = "blog-pill";
    categoryBadge.textContent = post.category || "Blog";

    const date = document.createElement("time");
    if (post.date) {
      date.setAttribute("datetime", post.date);
      date.textContent = post.date;
    } else {
      date.textContent = "";
    }

    const contentText = getBlogPostContent(post);
    const readTime = computeReadingTime(contentText);
    const readTimeEl = document.createElement("span");
    readTimeEl.className = "blog-meta-text";
    readTimeEl.textContent = `${readTime} min read`;

    metaRow.appendChild(categoryBadge);
    metaRow.appendChild(date);
    metaRow.appendChild(readTimeEl);

    const title = document.createElement("h3");
    title.className = "blog-card-title";
    title.textContent = post.title || "";

    const excerpt = document.createElement("p");
    excerpt.className = "blog-card-excerpt";
    const preview = truncateText(stripMarkdown(contentText || post.excerpt || ""), 220);
    excerpt.textContent = preview;

    const actions = document.createElement("div");
    actions.className = "blog-card-actions";
    const readBtn = document.createElement("button");
    readBtn.type = "button";
    readBtn.className = "btn blog-read-btn";
    readBtn.dataset.blogOpen = String(index);
    readBtn.textContent = "Read article";
    actions.appendChild(readBtn);

    const slug = getBlogPostSlug(post, index);
    const detailLink = document.createElement("a");
    detailLink.href = `blog.html?slug=${encodeURIComponent(slug)}`;
    detailLink.className = "btn ghost blog-visit-btn";
    detailLink.textContent = "Open detail page";
    actions.appendChild(detailLink);

    // if (post.link) {
    //   const external = document.createElement("a");
    //   external.href = sanitizeUrl(post.link);
    //   external.target = "_blank";
    //   external.rel = "noopener noreferrer";
    //   external.className = "btn ghost blog-visit-btn";
    //   external.textContent = "Open link";
    //   actions.appendChild(external);
    // }

    body.appendChild(metaRow);
    body.appendChild(title);
    body.appendChild(excerpt);
    body.appendChild(actions);

    li.appendChild(media);
    li.appendChild(body);
    blogList.appendChild(li);
  });
}

function computeReadingTime(text) {
  const words = stripMarkdown(text || "")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function getBlogPostContent(post = {}) {
  return typeof post.content === "string" && post.content.trim().length
    ? post.content
    : post.excerpt || "";
}

function getBlogPostSlug(post, index) {
  if (typeof post.slug === "string" && post.slug.trim()) {
    return post.slug.trim();
  }
  if (typeof post.title === "string" && post.title.trim()) {
    return post.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
  return `post-${index}`;
}

function initTestimonialModals() {
  const testimonialsList = document.getElementById("testimonials-list");
  const modalContainer = document.querySelector("[data-modal-container]");
  const modalCloseBtn = document.querySelector("[data-modal-close-btn]");
  const overlay = document.querySelector("[data-overlay]");
  const modalImg = document.querySelector("[data-modal-img]");
  const modalTitle = document.getElementById("modal-name");
  const modalDate = document.getElementById("modal-date");
  const modalText = document.getElementById("modal-text");

  if (
    !testimonialsList ||
    !modalContainer ||
    !modalCloseBtn ||
    !overlay ||
    !modalImg ||
    !modalTitle ||
    !modalText
  ) {
    return;
  }

  const toggleModal = () => {
    modalContainer.classList.toggle("active");
    overlay.classList.toggle("active");
  };

  const openModal = (testimonial) => {
    if (!testimonial) {
      return;
    }

    modalImg.src = getSafeImage(testimonial.avatar, FALLBACKS.testimonial);
    modalImg.alt = testimonial.name || "Testimonial avatar";
    modalTitle.textContent = testimonial.name || "Anonymous";

    if (modalDate) {
      if (testimonial.date) {
        modalDate.textContent = testimonial.date;
        modalDate.setAttribute("datetime", testimonial.date);
      } else {
        modalDate.textContent = "";
        modalDate.removeAttribute("datetime");
      }
    }

    modalText.innerHTML = "";
    if (testimonial.text) {
      const paragraph = document.createElement("p");
      paragraph.textContent = testimonial.text;
      modalText.appendChild(paragraph);
    }

    if (!modalContainer.classList.contains("active")) {
      toggleModal();
    }
  };

  const handleListClick = (event) => {
    const trigger = event.target.closest("[data-testimonials-item]");
    if (!trigger) {
      return;
    }

    const index = parseInt(trigger.dataset.testimonialIndex, 10);
    if (Number.isNaN(index)) {
      return;
    }

    const testimonial = portfolioData?.about?.testimonials?.[index];
    if (!testimonial) {
      return;
    }

    openModal(testimonial);
  };

  if (!testimonialHandlersBound) {
    testimonialsList.addEventListener("click", handleListClick);
    modalCloseBtn.addEventListener("click", toggleModal);
    overlay.addEventListener("click", toggleModal);
    testimonialHandlersBound = true;
  }
}

function bindPortfolioFilters() {
  const select = document.querySelector("[data-select]");
  const selectList = document.querySelector(".select-list");
  const selectValue = document.querySelector("[data-selecct-value]");
  const filterList = document.querySelector(".filter-list");

  if (!select || !selectList || !selectValue || !filterList) {
    return;
  }

  const applyFilter = (value) => {
    const normalizedValue = value || "all";
    currentFilterValue = normalizedValue;

    const filterItems = document.querySelectorAll("[data-filter-item]");
    filterItems.forEach((item) => {
      const category = item.dataset.category || "all";
      if (normalizedValue === "all" || normalizedValue === category) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });

    filterList.querySelectorAll("[data-filter-btn]").forEach((button) => {
      const isActive = button.dataset.category === normalizedValue;
      button.classList.toggle("active", isActive);
    });

    selectValue.innerText =
      categoryLabelMap[normalizedValue] ||
      categoryLabelMap.all ||
      selectValue.innerText;
  };

  if (!filterHandlersInitialized) {
    select.addEventListener("click", () => {
      select.classList.toggle("active");
    });

    selectList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-select-item]");
      if (!button) {
        return;
      }

      const value = (button.dataset.selectItem || "all").toLowerCase();
      select.classList.remove("active");
      applyFilter(value);
    });

    filterList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-filter-btn]");
      if (!button) {
        return;
      }

      const value = (button.dataset.category || "all").toLowerCase();
      applyFilter(value);
    });

    filterHandlersInitialized = true;
  }

  if (!categoryLabelMap[currentFilterValue]) {
    const firstCategory = filterList.querySelector("[data-filter-btn]");
    currentFilterValue = firstCategory
      ? (firstCategory.dataset.category || "all").toLowerCase()
      : "all";
  }

  applyFilter(currentFilterValue);
}

function bindBlogCards() {
  const blogList = document.getElementById("blog-list");
  if (!blogList || blogList.dataset.bound === "true") {
    return;
  }

  blogList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-blog-open]");
    if (!button) return;
    const index = Number(button.dataset.blogOpen);
    if (Number.isInteger(index)) {
      openBlogModal(index);
    }
  });

  if (blogList) {
    blogList.addEventListener("click", (event) => {
      const button = event.target.closest("[data-blog-open]");
      if (!button) {
        return;
      }
      const index = Number(button.dataset.blogOpen);
      const posts = Array.isArray(portfolioData?.blog?.posts) ? portfolioData.blog.posts : [];
      const post = posts[index];
      if (post) {
        openBlogModal(post, index);
      }
    });
  }

  blogList.dataset.bound = "true";
}

function setupBlogModalShell() {
  if (blogModalElements.initialized) return;

  blogModalElements = {
    modal: document.querySelector("[data-blog-modal]"),
    overlay: document.querySelector("[data-blog-overlay]"),
    closeBtn: document.querySelector("[data-blog-close]"),
    title: document.getElementById("blog-modal-title"),
    meta: document.getElementById("blog-modal-meta"),
    image: document.getElementById("blog-modal-image"),
    content: document.getElementById("blog-modal-content"),
  };

  const { modal, overlay, closeBtn } = blogModalElements;

  const close = () => closeBlogModal();

  if (overlay) overlay.addEventListener("click", close);
  if (closeBtn) closeBtn.addEventListener("click", close);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal?.classList.contains("active")) {
      closeBlogModal();
    }
  });

  blogModalElements.initialized = true;
}

function openBlogModal(post, index) {
  setupBlogModalShell();
  const { modal, overlay, title, meta, image, content } = blogModalElements;
  if (!modal || !overlay || !title || !meta || !image || !content || !post) return;

  const markdown = getBlogPostContent(post);
  const safeContent = renderMarkdownSafe(markdown);
  title.textContent = post.title || "";
  const readTime = computeReadingTime(markdown);
  const category = post.category || "Blog";
  const date = post.date || "";
  meta.textContent = [category, date, `${readTime} min read`].filter(Boolean).join(" • ");

  image.src = getSafeImage(post.image, FALLBACKS.blog);
  image.alt = post.title || "Blog image";
  content.innerHTML = safeContent || "<p>No content available.</p>";

  modal.classList.add("active");
  overlay.classList.add("active");
}

function closeBlogModal() {
  const { modal, overlay } = blogModalElements;
  if (modal) modal.classList.remove("active");
  if (overlay) overlay.classList.remove("active");
}

function initStaticFunctionality() {
  if (staticFeaturesInitialized) {
    return;
  }

  const elementToggleFunc = (elem) => {
    elem.classList.toggle("active");
  };

  const sidebar = document.querySelector("[data-sidebar]");
  const sidebarBtn = document.querySelector("[data-sidebar-btn]");
  if (sidebar && sidebarBtn) {
    sidebarBtn.addEventListener("click", () => {
      elementToggleFunc(sidebar);
      sidebarBtn.setAttribute("aria-expanded", String(sidebar.classList.contains("active")));
    });
  }

  const form = document.querySelector("[data-form]");
  const formInputs = document.querySelectorAll("[data-form-input]");
  const formBtn = document.querySelector("[data-form-btn]");
  if (form && formBtn) {
    formInputs.forEach((input) => {
      input.addEventListener("input", () => {
        if (form.checkValidity()) {
          formBtn.removeAttribute("disabled");
        } else {
          formBtn.setAttribute("disabled", "");
        }
      });
    });
  }

  const navigationLinks = document.querySelectorAll("[data-nav-link]");
  const pages = document.querySelectorAll("[data-page]");
  if (navigationLinks.length && pages.length) {
    navigationLinks.forEach((link) => {
      link.addEventListener("click", function () {
        const targetPage = this.textContent.toLowerCase().trim();

        pages.forEach((page) => {
          page.classList.toggle("active", page.dataset.page === targetPage);
        });

        navigationLinks.forEach((navLink) => {
          navLink.classList.toggle("active", navLink === this);
          if (navLink === this) navLink.setAttribute("aria-current", "page");
          else navLink.removeAttribute("aria-current");
        });
        history.replaceState(null, "", `#${targetPage}`);
        window.scrollTo(0, 0);
      });
    });
  }

  const initialPage = location.hash.replace("#", "").toLowerCase();
  if (["about", "resume", "portfolio", "blog", "contact"].includes(initialPage)) {
    const trigger = [...navigationLinks].find(el => el.textContent.trim().toLowerCase() === initialPage);
    trigger?.click();
  }
  bindBlogCards();
  initContactFormHandler();
  staticFeaturesInitialized = true;
}

function initContactFormHandler() {
  const form = document.querySelector("[data-form]");
  const submitButton = form?.querySelector("[data-form-btn]");
  if (!form || form.dataset.bound === "true") {
    return;
  }

  const statusMessage = document.createElement("p");
  statusMessage.className = "muted";
  statusMessage.role = "status";
  form.appendChild(statusMessage);

  const setStatus = (text, isError = false) => {
    statusMessage.textContent = text || "";
    statusMessage.style.color = isError ? "var(--tomato_60, #f87171)" : "";
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus("");

    const name = form.fullname?.value?.trim() || "";
    const email = form.email?.value?.trim() || "";
    const body = form.message?.value?.trim() || "";

    if (!name || !email || !body) {
      setStatus("Please complete all fields.", true);
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;
    }
    form.fullname.disabled = true;
    form.email.disabled = true;
    form.message.disabled = true;

    try {
      await submitContactMessage({ name, email, body });
      setStatus("Message sent. Thank you!", false);
      form.reset();
      if (submitButton) {
        submitButton.disabled = true;
      }
    } catch (error) {
      const friendly = error?.message || "Unable to send your message. Please try again.";
      setStatus(friendly, true);
    } finally {
      form.fullname.disabled = false;
      form.email.disabled = false;
      form.message.disabled = false;
      if (submitButton) {
        submitButton.disabled = false;
      }
    }
  });

  form.dataset.bound = "true";
}
