"use strict";

import { getBundledPortfolio } from "./public-content.js";

// Public pages deliberately make no calls to the shared, insecure Firestore
// database. Content is released through audited repository snapshots.
const initAnalytics = async () => null;
const getAnalyticsInstance = () => null;
const logEvent = () => {};
async function submitContactMessage({ name, email, body }) {
  // A mailto draft keeps visitor messages out of the open shared database.
  const subject = `Portfolio enquiry — ${name}`;
  const text = `Hello Mohammed,

${body}

From: ${name}
Reply-to: ${email}`;
  const href = `mailto:mohammedrilan.ksa@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  window.location.href = href;
}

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
    if (/^\.\/assets\/images\/(?:[a-z0-9_.%-]+\/)*[a-z0-9_.%-]+$/i.test(path) && !path.includes("..")) return path;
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

  // Article parsing is deferred to the dedicated detail page.

  initStaticFunctionality();
  await loadInitialData();
  bindDynamicInteractions();
  // Public content is a deterministic, reviewed release.
}

async function loadInitialData() {
  try {
    portfolioData = await getBundledPortfolio();
    renderPortfolio(portfolioData);
  } catch (error) {
    console.error("Could not load public portfolio snapshot:", error);
    // An explicit recovery state prevents empty sections when the snapshot is offline.
    const note = document.getElementById("content-loading-status");
    if (note) {
      note.hidden = false;
      note.querySelector("#content-retry")?.addEventListener("click", () => location.reload(), {once:true});
    }
  }
}

// No anonymous Firestore listeners: the shared Firebase project currently
// allows unrestricted reads and writes. Publishing requires reviewed Git commits.

function renderPortfolio(data) {
  if (!data || typeof data !== "object") {
    return;
  }

  loadPersonalInfo(data.personalInfo);
  loadAboutSection(data.about);
  loadResumeSection(data.resume);
  loadPortfolioSection(data.portfolio);
  loadBlogSection(data.blog);
  document.getElementById("hero-project-count").textContent = String(data.portfolio.projects.length);
  document.getElementById("hero-article-count").textContent = String(data.blog.posts.length);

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
      anchor.setAttribute("aria-label", social.label || "Open professional social profile");
      anchor.title = social.label || "Social profile";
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
      li.dataset.search = [
        project.title, project.description, project.role, category,
        ...(Array.isArray(project.technologies) ? project.technologies : []),
        ...(Array.isArray(project.features) ? project.features : [])
      ].filter(Boolean).join(" ").toLocaleLowerCase();

      const anchor = document.createElement("a");
      const slug = (project.slug || project.title || `project-${index}`)
        .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      anchor.href = `./project-detail.html?slug=${encodeURIComponent(slug)}`;
      anchor.setAttribute("aria-label", `View case study: ${project.title || "Project"}`);

      const figure = document.createElement("figure");
      figure.className = "project-img";

      const iconBox = document.createElement("div");
      iconBox.className = "project-item-icon-box";
      const eyeIcon = document.createElement("ion-icon");
      eyeIcon.setAttribute("name", "eye-outline");
      iconBox.appendChild(eyeIcon);

      const img = document.createElement("img");
      img.alt = "Original illustrative artwork for " + (project.title || "Project");
      img.loading = index < 2 ? "eager" : "lazy";
      img.decoding = "async";
      setImageFallback(img, FALLBACKS.project);
      img.src = getProjectImage(project);

      figure.appendChild(iconBox);
      figure.appendChild(img);
      const indexTag = document.createElement("span");
      indexTag.className = "project-index";
      indexTag.textContent = String(index + 1).padStart(2, "0") + " / " + projects.length;
      figure.appendChild(indexTag);

      const title = document.createElement("h3");
      title.className = "project-title";
      title.textContent = project.title || "";

      const categoryText = document.createElement("p");
      categoryText.className = "project-category";
      categoryText.textContent = categoryLabelMap[category] || project.category || "Engineering";

      anchor.appendChild(figure);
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
      anchor.appendChild(more);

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

  const filter = document.getElementById("blog-filter");
  const results = document.getElementById("blog-results");
  if (results) results.textContent = posts.length + " articles";
  if (filter) {
    filter.replaceChildren(new Option("All topics", "all"));
    [...new Set(posts.map(post => post.category || "Blog"))].sort().forEach(category => filter.add(new Option(category, category)));
    filter.onchange = () => {
      let count = 0;
      [...blogList.children].forEach((card, index) => {
        const show = filter.value === "all" || (posts[index].category || "Blog") === filter.value;
        card.hidden = !show;
        if (show) count++;
      });
      if (results) results.textContent = count + " articles";
    };
  }
  posts.forEach((post, index) => {
    const li = document.createElement("li");
    li.className = "blog-card";
    li.dataset.blogIndex = String(index);

    const media = document.createElement("div");
    media.className = "blog-card-media";
    const img = document.createElement("img");
    img.alt = "Original illustration for article: " + (post.title || "Engineering notes");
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
      const parsed = new Date(post.date + "T12:00:00");
      date.textContent = Number.isNaN(parsed.getTime())
        ? post.date
        : parsed.toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric" });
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
    const slug = getBlogPostSlug(post, index);
    const detailLink = document.createElement("a");
    detailLink.href = `blog.html?slug=${encodeURIComponent(slug)}`;
    detailLink.className = "btn ghost blog-visit-btn";
    detailLink.textContent = "Read article";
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
  const search = document.getElementById("project-search");
  const count = document.getElementById("project-results");
  const empty = document.getElementById("project-empty");
  const reset = document.getElementById("reset-projects");
  const more = document.getElementById("project-more");
  let visibleLimit = 8;

  if (!select || !selectList || !selectValue || !filterList) {
    return;
  }

  const applyFilter = (value) => {
    const normalizedValue = value || "all";
    currentFilterValue = normalizedValue;

    const query = (search?.value || "").trim().toLocaleLowerCase();
    const filterItems = [...document.querySelectorAll("[data-filter-item]")];
    const matches = filterItems.filter((item) => {
      const category = item.dataset.category || "all";
      return (normalizedValue === "all" || normalizedValue === category)
        && (!query || (item.dataset.search || "").includes(query));
    });
    const paginate = normalizedValue === "all" && !query;
    const visible = paginate ? Math.min(visibleLimit, matches.length) : matches.length;
    filterItems.forEach((item) => {
      const show = matches.indexOf(item) >= 0 && matches.indexOf(item) < visible;
      item.classList.toggle("active", show);
      item.hidden = !show;
    });
    if (count) {
      count.textContent = paginate && visible < matches.length
        ? "Showing " + visible + " of " + matches.length + " case studies"
        : matches.length + (matches.length === 1 ? " case study" : " case studies")
          + (query ? " matching your search" : " to explore");
    }
    if (empty) empty.hidden = matches.length > 0;
    if (more) {
      more.hidden = !paginate || visible >= matches.length;
      more.textContent = "Show more projects (" + Math.min(8, matches.length - visible) + " next) ↓";
    }
    filterList.querySelectorAll("[data-filter-btn]").forEach((button) => {
      const isActive = button.dataset.category === normalizedValue;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    selectValue.innerText =
      categoryLabelMap[normalizedValue] ||
      categoryLabelMap.all ||
      selectValue.innerText;
  };

  if (!filterHandlersInitialized) {
    if (search) {
      search.addEventListener("input", () => applyFilter(currentFilterValue));
      search.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && search.value) {
          search.value = "";
          applyFilter(currentFilterValue);
        }
      });
    }
    if (reset) {
      reset.addEventListener("click", () => {
        if (search) search.value = "";
        visibleLimit = 8;
        applyFilter("all");
        search?.focus();
      });
    }
    if (more) {
      more.addEventListener("click", () => {
        visibleLimit += 8;
        applyFilter(currentFilterValue);
      });
    }
    document.addEventListener("keydown", (event) => {
      const activeTag = document.activeElement?.tagName || "";
      if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(activeTag)
          && document.querySelector('[data-page="portfolio"]')?.classList.contains("active")) {
        event.preventDefault();
        search?.focus();
      }
    });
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

  // Article cards use direct detail links; no duplicate modal handler.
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

  const navigationLinks = [...document.querySelectorAll("[data-nav-link]")];
  const pages = [...document.querySelectorAll("[data-page]")];
  const sections = new Set(pages.map(page => page.dataset.page));
  function activate(section, options = {}) {
    if (!sections.has(section)) return;
    const target = pages.find(page => page.dataset.page === section);
    pages.forEach(page => { const active = page === target; page.classList.toggle("active", active); page.hidden = !active; });
    navigationLinks.forEach(link => {
      const active = link.textContent.trim().toLowerCase() === section;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
    });
    if (options.history && location.hash !== "#" + section) history.pushState(null, "", "#" + section);
    if (options.focus) {
      const heading = target.querySelector("h2");
      if (heading) { heading.tabIndex = -1; heading.focus({preventScroll:true}); }
    }
    if (options.scroll) window.scrollTo({top:0,behavior:"instant"});
  }
  const fromLocation = () => {
    const section = location.hash.slice(1).toLowerCase();
    if (!section || sections.has(section)) activate(section || "about");
  };
  navigationLinks.forEach(link => link.addEventListener("click", () => activate(link.textContent.trim().toLowerCase(), {history:true,focus:true,scroll:true})));
  addEventListener("hashchange", fromLocation);
  addEventListener("popstate", fromLocation);
  fromLocation();
  document.querySelectorAll("[data-section-link]").forEach(link => link.addEventListener("click", event => {
    if (!sections.has(link.dataset.sectionLink)) return;
    event.preventDefault(); activate(link.dataset.sectionLink,{history:true,focus:true,scroll:true});
  }));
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

    const honeypot = form.querySelector('[name="company_website"]')?.value?.trim();
    if (honeypot) {
      setStatus("Thanks for your interest.", false);
      form.reset();
      return;
    }
    if (!name || !email || !body || body.length > 2000) {
      setStatus("Please complete all fields (maximum 2,000 message characters).", true);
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
      setStatus("Your email app should open with a draft. Press Send there to deliver your message.", false);
      if (submitButton) submitButton.disabled = false;
    } catch (error) {
      const friendly = error?.message || "Unable to send your message. Please try again.";
      setStatus(friendly, true);
    } finally {
      form.fullname.disabled = false;
      form.email.disabled = false;
      form.message.disabled = false;
      if (submitButton) submitButton.disabled = !form.checkValidity();
    }
  });

  form.dataset.bound = "true";
}
