
"use strict";

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  createUserWithEmailAndPassword,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";

import {
  auth,
  storage,
  initAnalytics,
  logEvent,
  getAnalyticsInstance,
} from "./firebase.js";
import { fetchPortfolioData, mergePortfolioData } from "./data.js";

const SECTION_DEFINITIONS = [
  {
    id: "personal-info",
    title: "Personal Information",
    group: "Profile",
    description: "Update the name, role, and avatar displayed on the public site.",
    type: "object",
    path: ["personalInfo"],
    layout: "two-column",
    fields: [
      { key: "name", label: "Full name", type: "text", required: true },
      { key: "title", label: "Headline / Title", type: "text", required: true },
      {
        key: "avatar",
        label: "Avatar image",
        type: "image",
        uploadFolder: "portfolio/personal/avatar",
      },
    ],
  },
  {
    id: "contacts",
    title: "Contact Entries",
    group: "Profile",
    description: "Manage the contact panel entries that appear in the sidebar.",
    type: "list",
    path: ["personalInfo", "contacts"],
    layout: "two-column",
    itemType: "object",
    getItemLabel: (item) => item?.title || item?.value || "Contact",
    getSummary: (item) => [
      item?.value ? `${item.value}` : null,
      item?.type ? `Type: ${item.type}` : null,
      item?.link ? `Link: ${item.link}` : null,
      item?.icon ? `Icon: ${item.icon}` : null,
    ],
    fields: [
      { key: "title", label: "Label", type: "text", required: true },
      { key: "value", label: "Value / Copy", type: "text", required: true },
      {
        key: "type",
        label: "Display type",
        type: "select",
        options: [
          { value: "link", label: "Link" },
          { value: "text", label: "Text" },
          { value: "time", label: "Time" },
        ],
        required: true,
        defaultValue: "link",
      },
      {
        key: "link",
        label: "URL (for link type)",
        type: "url",
        placeholder: "mailto:, tel:, https://...",
      },
      {
        key: "icon",
        label: "Ionicon name",
        type: "text",
        placeholder: "mail-outline, call-outline...",
        required: true,
        previewIcon: true,
        defaultValue: "mail-outline",
      },
    ],
    fromFormValues: (values) => ({
      title: values.title || "",
      value: values.value || "",
      type: values.type || "link",
      link: values.link || "",
      icon: values.icon || "",
    }),
  },
  {
    id: "social-links",
    title: "Social Links",
    group: "Profile",
    description: "Links shown beneath the contact section.",
    type: "list",
    path: ["personalInfo", "socialLinks"],
    layout: "two-column",
    itemType: "object",
    getItemLabel: (item) => item?.icon || item?.link || "Social link",
    getSummary: (item) => [
      item?.link ? `${item.link}` : null,
      item?.icon ? `Icon: ${item.icon}` : null,
    ],
    fields: [
      {
        key: "icon",
        label: "Ionicon name",
        type: "text",
        required: true,
        placeholder: "logo-linkedin",
        previewIcon: true,
        defaultValue: "link-outline",
      },
      {
        key: "link",
        label: "Profile URL",
        type: "url",
        required: true,
        placeholder: "https://...",
      },
    ],
  },
  {
    id: "about-text",
    title: "About Section Text",
    group: "About",
    description: "Paragraphs shown in the About section. Each entry becomes a paragraph.",
    type: "list",
    path: ["about", "text"],
    itemType: "string",
    getItemLabel: (_, index) => `Paragraph ${index + 1}`,
    getSummary: (value) => {
      const snippet = typeof value === "string" ? value : "";
      return [snippet.length > 120 ? `${snippet.slice(0, 117)}…` : snippet];
    },
    fields: [
      {
        key: "paragraph",
        label: "Paragraph",
        type: "textarea",
        required: true,
        rows: 5,
      },
    ],
    toFormValues: (value) => ({ paragraph: value || "" }),
    fromFormValues: (values) => values.paragraph || "",
  },
  {
    id: "services",
    title: "Services",
    group: "About",
    description: "Cards shown under services in the About section.",
    type: "list",
    path: ["about", "services"],
    layout: "two-column",
    itemType: "object",
    getItemLabel: (item) => item?.title || "Service",
    getSummary: (item) => [item?.description ? `${item.description}` : null],
    fields: [
      {
        key: "title",
        label: "Service title",
        type: "text",
        required: true,
      },
      {
        key: "icon",
        label: "Icon image",
        type: "image",
        uploadFolder: "portfolio/services/icons",
      },
      {
        key: "description",
        label: "Short description",
        type: "textarea",
        required: true,
        rows: 4,
      },
    ],
  },
  {
    id: "testimonials",
    title: "Testimonials",
    group: "About",
    description: "Client testimonials that appear in the About section and modal.",
    type: "list",
    path: ["about", "testimonials"],
    itemType: "object",
    fields: [
      { key: "name", label: "Name", type: "text", required: true },
      {
        key: "date",
        label: "Date / subtitle",
        type: "text",
        placeholder: "14 June, 2024",
      },
      {
        key: "avatar",
        label: "Avatar image",
        type: "image",
        uploadFolder: "portfolio/testimonials/avatars",
      },
      {
        key: "text",
        label: "Testimonial",
        type: "textarea",
        rows: 5,
        required: true,
      },
    ],
    getItemLabel: (item) => item?.name || "Testimonial",
    getSummary: (item) => [
      item?.date ? `Date: ${item.date}` : null,
      item?.text ? (item.text.length > 120 ? `${item.text.slice(0, 117)}…` : item.text) : null,
    ],
  },
  {
    id: "clients",
    title: "Client Logos",
    group: "About",
    description: "Logo images displayed in the client carousel.",
    type: "list",
    path: ["about", "clients"],
    itemType: "string",
    getItemLabel: (_, index) => `Logo ${index + 1}`,
    getSummary: (url) => [url || ""],
    fields: [
      {
        key: "url",
        label: "Logo image",
        type: "image",
        uploadFolder: "portfolio/clients/logos",
        required: true,
      },
    ],
    toFormValues: (value) => ({ url: value || "" }),
    fromFormValues: (values) => values.url || "",
  },
  {
    id: "education",
    title: "Education",
    group: "Resume",
    description: "Timeline entries for the education section.",
    type: "list",
    path: ["resume", "education"],
    itemType: "object",
    fields: [
      { key: "institution", label: "Institution", type: "text", required: true },
      { key: "period", label: "Period", type: "text", required: true },
      {
        key: "description",
        label: "Description",
        type: "textarea",
        rows: 4,
      },
    ],
    getItemLabel: (item) => item?.institution || "Education entry",
    getSummary: (item) => [item?.period || null, item?.description || null],
  },
  {
    id: "experience",
    title: "Experience",
    group: "Resume",
    description: "Timeline entries for professional experience.",
    type: "list",
    path: ["resume", "experience"],
    itemType: "object",
    fields: [
      { key: "position", label: "Role / Position", type: "text", required: true },
      { key: "period", label: "Period", type: "text", required: true },
      {
        key: "description",
        label: "Summary",
        type: "textarea",
        rows: 4,
      },
    ],
    getItemLabel: (item) => item?.position || "Experience entry",
    getSummary: (item) => [item?.period || null, item?.description || null],
  },
  {
    id: "skills",
    title: "Technical Skills",
    group: "Resume",
    description: "Evidence-based skill groups, without arbitrary percentages.",
    type: "list",
    path: ["resume", "skills"],
    itemType: "object",
    fields: [
      { key: "name", label: "Skill group", type: "text", required: true },
      { key: "skillsText", label: "Skills (comma separated)", type: "textarea", required: true },
    ],
    toFormValues: (item = {}) => ({ name: item?.name || "", skillsText: (item?.items || []).join(", ") }),
    fromFormValues: (values) => ({ name: (values.name || "").trim(), items: (values.skillsText || "").split(",").map(item => item.trim()).filter(Boolean) }),
    getItemLabel: (item) => item?.name || "Technical skill group",
    getSummary: (item) => [(item?.items || []).join(" · ")],
  },
  {
    id: "portfolio-categories",
    title: "Portfolio Categories",
    group: "Portfolio",
    description: "Filter categories used in the portfolio section.",
    type: "list",
    path: ["portfolio", "categories"],
    itemType: "object",
    fields: [
      { key: "label", label: "Label", type: "text", required: true },
      {
        key: "value",
        label: "Value / slug",
        type: "text",
        required: true,
        helperText: "Use lowercase values such as web design, applications, etc.",
      },
    ],
    getItemLabel: (item) => item?.label || "Category",
    getSummary: (item) => [item?.value ? `Value: ${item.value}` : null],
    fromFormValues: (values) => ({
      label: values.label || "",
      value: values.value ? values.value.toLowerCase() : "",
    }),
  },
  {
    id: "portfolio-projects",
    title: "Projects & Case Studies",
    group: "Portfolio",
    description: "Manage case-study content, contributions, links and artwork.",
    type: "list",
    path: ["portfolio", "projects"],
    itemType: "object",
    fields: [
      { key: "title", label: "Project title", type: "text", required: true },
      { key: "slug", label: "Unique URL slug", type: "text", required: true },
      { key: "category", label: "Category", type: "text", required: true },
      { key: "description", label: "Project summary", type: "textarea", required: true, rows: 4 },
      { key: "role", label: "My contribution", type: "text" },
      { key: "techText", label: "Technologies (comma separated)", type: "textarea" },
      { key: "featuresText", label: "Features (one per line)", type: "textarea" },
      { key: "image", label: "Artwork", type: "image", uploadFolder: "portfolio/projects", required: true },
      { key: "link", label: "Published platform URL", type: "url" },
      { key: "github", label: "Public GitHub URL", type: "url" },
    ],
    toFormValues: (item = {}) => ({
      ...item,
      techText: Array.isArray(item.technologies) ? item.technologies.join(", ") : "",
      featuresText: Array.isArray(item.features) ? item.features.join("\n") : "",
    }),
    fromFormValues: (v) => ({
      title: v.title?.trim() || "",
      slug: v.slug?.trim() || "",
      category: v.category?.trim() || "web development",
      description: v.description?.trim() || "",
      role: v.role?.trim() || "",
      image: v.image || "",
      link: v.link || "",
      github: v.github || "",
      technologies: (v.techText || "").split(",").map(value => value.trim()).filter(Boolean),
      features: (v.featuresText || "").split("\n").map(value => value.trim()).filter(Boolean),
    }),
    getItemLabel: (item) => item?.title || "Project",
    getSummary: (item) => [item?.category, item?.role],
  },
  {
    id: "blog-posts",
    title: "Blog Posts",
    group: "Blog",
    description: "Cards displayed in the blog section of the site.",
    type: "list",
    path: ["blog", "posts"],
    itemType: "object",
    fields: [
      { key: "title", label: "Title", type: "text", required: true },
      { key: "category", label: "Category", type: "text", required: true },
      { key: "date", label: "Date", type: "text", required: true },
      {
        key: "image",
        label: "Featured image",
        type: "image",
        uploadFolder: "portfolio/blog/posts",
        required: true,
      },
      {
        key: "slug",
        label: "Slug (optional)",
        type: "text",
        helperText: "Used for the blog detail URL. Leave blank to auto-generate from the title.",
      },
      {
        key: "content",
        label: "Content (Markdown supported)",
        type: "textarea",
        rows: 10,
        helperText: "Use Markdown for rich formatting. Leave blank to use the excerpt only.",
      },
      {
        key: "excerpt",
        label: "Excerpt",
        type: "textarea",
        rows: 4,
        required: true,
      },
      {
        key: "link",
        label: "Read more URL",
        type: "url",
        placeholder: "https://...",
      },
    ],
    getItemLabel: (item) => item?.title || "Blog post",
    getSummary: (item) => [
      item?.category ? `Category: ${item.category}` : null,
      item?.date ? `Date: ${item.date}` : null,
      item?.slug ? `Slug: ${item.slug}` : null,
    ],
  },
  {
    id: "admin-users",
    title: "Manage Admin Users",
    group: "Utilities",
    description: "Create additional email/password administrators for this dashboard.",
    type: "custom",
    render: renderAdminAccessGuidance,
  },
  {
    id: "media-upload",
    title: "Upload Media",
    group: "Utilities",
    description: "Upload images to Firebase Storage and copy the public download URL for use across the site.",
    type: "custom",
    render: renderMediaUploadSection,
  },
];
const authView = document.getElementById("auth-view");
const authForm = document.getElementById("auth-form");
const authEmailInput = document.getElementById("auth-email");
const authPasswordInput = document.getElementById("auth-password");
const authSubmitButton = document.getElementById("auth-submit");
const authStatusBox = document.getElementById("auth-status");

const appShell = document.getElementById("app-shell");
const sidebarElement = document.getElementById("sidebar");
const sectionTitle = document.getElementById("section-title");
const sectionDescription = document.getElementById("section-description");
const sectionActions = document.getElementById("section-actions");
const sectionContent = document.getElementById("section-content");
const refreshDataBtn = document.getElementById("refresh-data-btn");
const signoutBtn = document.getElementById("signout-btn");
const userChip = document.getElementById("user-chip");
const toastStack = document.getElementById("toast-stack");

const listEditingState = new Map();
let currentUser = null;
let portfolioData = {};
let activeSectionId = SECTION_DEFINITIONS[0].id;
let lastSyncedAt = null;
let isDataLoading = false;

init();
function init() {
  initAnalytics()
    .then((analytics) => {
      if (analytics) {
        logEvent(analytics, "screen_view", {
          firebase_screen: "admin_dashboard",
          firebase_screen_class: "AdminDashboard",
        });
      }
    })
    .catch(() => {});

  renderSidebar();
  bindEventListeners();
  onAuthStateChanged(auth, handleAuthStateChanged);
}

function bindEventListeners() {
  if (authForm) {
    authForm.addEventListener("submit", handleLoginSubmit);
  }

  if (signoutBtn) {
    signoutBtn.addEventListener("click", async () => {
      signoutBtn.disabled = true;
      try {
        await signOut(auth);
        showToast("Signed out.", "success");
      } catch (error) {
        showToast(formatErrorMessage(error), "error");
      } finally {
        signoutBtn.disabled = false;
      }
    });
  }

  if (refreshDataBtn) {
    refreshDataBtn.addEventListener("click", () => loadPortfolioData({ forceRefresh: true }));
  }
}

async function handleLoginSubmit(event) {
  event.preventDefault();
  const email = authEmailInput?.value.trim();
  const password = authPasswordInput?.value;

  if (!email || !password) {
    setAuthStatus("Please enter your email and password.", "error");
    return;
  }

  authSubmitButton.disabled = true;
  setAuthStatus("Signing in…");

  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const analytics = getAnalyticsInstance();
    if (analytics) {
      logEvent(analytics, "login", { method: "password" });
    }
    setAuthStatus(`Welcome back, ${credential.user.email}.`, "success");
  } catch (error) {
    setAuthStatus(formatErrorMessage(error), "error");
  } finally {
    authSubmitButton.disabled = false;
  }
}

function handleAuthStateChanged(user) {
  currentUser = user;

  if (user) {
    hideAuthView();
    showAppShell(user);
    loadPortfolioData({ forceRefresh: true });
  } else {
    showAuthView();
    hideAppShell();
  }
}

function showAuthView() {
  authView.classList.remove("hidden");
}

function hideAuthView() {
  authView.classList.add("hidden");
}

function showAppShell(user) {
  userChip.textContent = user?.email || "Signed in";
  appShell.classList.add("active");
  appShell.classList.remove("hidden");
}

function hideAppShell() {
  appShell.classList.remove("active");
  appShell.classList.add("hidden");
}
function renderSidebar() {
  const groups = groupSectionsByKey(SECTION_DEFINITIONS, "group");
  sidebarElement.innerHTML = "";

  Object.entries(groups).forEach(([group, sections]) => {
    const groupElement = document.createElement("div");
    groupElement.className = "sidebar-group";

    const heading = document.createElement("h3");
    heading.textContent = group;
    groupElement.appendChild(heading);

    const nav = document.createElement("div");
    nav.className = "sidebar-nav";

    sections.forEach((section) => {
      const button = document.createElement("button");
      button.className = "sidebar-button";
      button.type = "button";
      button.dataset.sectionId = section.id;
      button.textContent = section.title;
      button.addEventListener("click", () => setActiveSection(section.id));
      nav.appendChild(button);
    });

    groupElement.appendChild(nav);
    sidebarElement.appendChild(groupElement);
  });

  highlightActiveSidebarItem();
}

function setActiveSection(sectionId, options = {}) {
  if (!sectionId || sectionId === activeSectionId) {
    if (options.force) {
      renderActiveSection();
    }
    return;
  }

  activeSectionId = sectionId;
  highlightActiveSidebarItem();
  renderActiveSection();
}

function highlightActiveSidebarItem() {
  const buttons = sidebarElement.querySelectorAll(".sidebar-button");
  buttons.forEach((button) => {
    if (button.dataset.sectionId === activeSectionId) {
      button.classList.add("active");
    } else {
      button.classList.remove("active");
    }
  });
}

function renderActiveSection() {
  const definition = getSectionDefinition(activeSectionId);
  if (!definition) {
    sectionTitle.textContent = "Unknown section";
    sectionDescription.textContent = "";
    sectionContent.innerHTML = "";
    return;
  }

  sectionTitle.textContent = definition.title;
  sectionDescription.textContent = [
    definition.description || "",
    lastSyncedAt ? `Last synced ${formatDateTime(lastSyncedAt)}.` : "",
  ]
    .filter(Boolean)
    .join(" ");

  sectionActions.innerHTML = "";

  if (isDataLoading) {
    sectionContent.innerHTML = `<div class="panel"><p>Loading data…</p></div>`;
    return;
  }

  if (definition.type === "object") {
    renderObjectSection(definition);
  } else if (definition.type === "list") {
    renderListSection(definition);
    renderListHeaderActions(definition);
  } else if (definition.type === "custom" && typeof definition.render === "function") {
    definition.render(sectionContent, {
      showToast,
      refresh: () => loadPortfolioData({ forceRefresh: true }),
      portfolioData,
    });
  } else {
    sectionContent.innerHTML = `<div class="panel"><p>Section type not supported.</p></div>`;
  }
}
function renderObjectSection(definition) {
  sectionContent.innerHTML = "";

  const panel = document.createElement("div");
  panel.className = "panel";

  const currentValue = cloneValue(getValueAtPath(portfolioData, definition.path)) || {};
  const form = createForm(definition.fields, currentValue, {
    columns: definition.layout === "two-column" ? 2 : 1,
    context: { data: portfolioData },
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) {
      return;
    }

    const values = readFormValues(form, definition.fields);
    const payload = definition.fromFormValues ? definition.fromFormValues(values) : values;

    await saveSection(definition, payload);
  });

  const actions = document.createElement("div");
  actions.className = "workspace-actions";

  const saveBtn = document.createElement("button");
  saveBtn.type = "submit";
  saveBtn.className = "btn";
  saveBtn.textContent = "Save changes";
  form.appendChild(actions);
  actions.appendChild(saveBtn);

  if (definition.fields.length) {
    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "btn ghost";
    resetBtn.textContent = "Reset";
    resetBtn.addEventListener("click", () => {
      populateForm(form, definition.fields, currentValue, { context: { data: portfolioData } });
    });
    actions.appendChild(resetBtn);
  }

  panel.appendChild(form);
  sectionContent.appendChild(panel);
}

function renderListHeaderActions(definition) {
  const existing = listEditingState.get(definition.id);
  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "btn";
  addBtn.textContent = "Add new";
  addBtn.disabled = Boolean(existing && existing.mode);
  addBtn.addEventListener("click", () => {
    listEditingState.set(definition.id, { mode: "create" });
    renderActiveSection();
  });
  sectionActions.appendChild(addBtn);
}

function renderListSection(definition) {
  sectionContent.innerHTML = "";

  const items = ensureArray(getValueAtPath(portfolioData, definition.path));
  const editingState = listEditingState.get(definition.id);

  const listPanel = document.createElement("div");
  listPanel.className = "panel";

  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Nothing here yet. Use “Add new” to create an entry.";
    listPanel.appendChild(empty);
  } else {
    const grid = document.createElement("div");
    grid.className = "list-grid";

    items.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = "list-card";

      const header = document.createElement("div");
      header.className = "list-card-header";

      const title = document.createElement("h3");
      title.className = "list-card-title";
      title.textContent = definition.getItemLabel
        ? definition.getItemLabel(item, index)
        : `Item ${index + 1}`;
      header.appendChild(title);

      const summaries = definition.getSummary ? definition.getSummary(item, index) : [];
      if (summaries && summaries.length) {
        summaries
          .filter(Boolean)
          .forEach((summary) => {
            const chip = document.createElement("span");
            chip.className = "chip";
            chip.textContent = summary;
            header.appendChild(chip);
          });
      }

      card.appendChild(header);

      const actions = document.createElement("div");
      actions.className = "card-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn small";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => {
        listEditingState.set(definition.id, { mode: "edit", index });
        renderActiveSection();
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn small danger";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", async () => {
        const confirmDelete = window.confirm("Delete this entry? This action cannot be undone.");
        if (!confirmDelete) {
          return;
        }

        const nextItems = items.filter((_, itemIndex) => itemIndex !== index);
        await saveSection(definition, nextItems);
      });

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);
      card.appendChild(actions);
      grid.appendChild(card);
    });

    listPanel.appendChild(grid);
  }

  sectionContent.appendChild(listPanel);

  if (!editingState || !editingState.mode) {
    return;
  }

  const editorPanel = document.createElement("div");
  editorPanel.className = "panel";

  const heading = document.createElement("h3");
  heading.textContent = editingState.mode === "edit" ? "Edit entry" : "Add entry";
  editorPanel.appendChild(heading);

  const baseValues =
    editingState.mode === "edit" && Number.isInteger(editingState.index)
      ? items[editingState.index]
      : undefined;

  const formValues = definition.toFormValues
    ? definition.toFormValues(baseValues, { data: portfolioData })
    : cloneValue(baseValues) || {};

  const form = createForm(definition.fields, formValues, {
    columns: definition.layout === "two-column" ? 2 : 1,
    context: { data: portfolioData, baseValues },
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) {
      return;
    }

    const values = readFormValues(form, definition.fields);
    const normalized = normalizeListItem(definition, values);

    const nextItems = items.slice();

    if (editingState.mode === "edit" && Number.isInteger(editingState.index)) {
      nextItems[editingState.index] = typeof normalized === "object" && normalized !== null
        ? { ...items[editingState.index], ...normalized }
        : normalized;
    } else {
      nextItems.push(normalized);
    }

    listEditingState.delete(definition.id);
    await saveSection(definition, nextItems);
  });

  const controls = document.createElement("div");
  controls.className = "workspace-actions";

  const saveBtn = document.createElement("button");
  saveBtn.type = "submit";
  saveBtn.className = "btn";
  saveBtn.textContent = "Save item";

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "btn ghost";
  cancelBtn.textContent = "Cancel";
  cancelBtn.addEventListener("click", () => {
    listEditingState.delete(definition.id);
    renderActiveSection();
  });

  controls.appendChild(saveBtn);
  controls.appendChild(cancelBtn);
  form.appendChild(controls);

  editorPanel.appendChild(form);
  sectionContent.appendChild(editorPanel);
}
async function saveSection(definition, value) {
  if (!definition.path || !definition.path.length) {
    showToast("Unable to determine where to save this data.", "error");
    return;
  }

  try {
    setLoadingState(true);
    const updatePayload = buildNestedUpdate(definition.path, value);
    await mergePortfolioData(updatePayload);
    await loadPortfolioData({ forceRefresh: true });

    showToast(`${definition.title} updated.`, "success");
    const analytics = getAnalyticsInstance();
    if (analytics) {
      logEvent(analytics, "portfolio_section_update", {
        section_id: definition.id,
        section_title: definition.title,
        type: definition.type,
      });
    }
  } catch (error) {
    showToast(formatErrorMessage(error), "error");
  } finally {
    setLoadingState(false);
  }
}

async function loadPortfolioData(options = {}) {
  const { forceRefresh = false } = options;

  try {
    setLoadingState(true);
    portfolioData = await fetchPortfolioData({ forceRefresh });
    lastSyncedAt = new Date();
  } catch (error) {
    portfolioData = {};
    showToast(formatErrorMessage(error), "error");
  } finally {
    setLoadingState(false);
    setActiveSection(activeSectionId, { force: true });
  }
}

function setLoadingState(loading) {
  isDataLoading = loading;
  if (loading) {
    sectionContent.innerHTML = `<div class="panel"><p>Loading data…</p></div>`;
  }
}
function renderAdminUserSection(container, helpers) {
  container.innerHTML = "";

  const panel = document.createElement("div");
  panel.className = "panel";

  const form = document.createElement("form");
  form.className = "form-grid";
  form.noValidate = true;

  const emailField = createFieldInput({
    key: "admin-email",
    label: "Admin email",
    type: "email",
    required: true,
    placeholder: "admin@example.com",
  });

  const passwordField = createFieldInput({
    key: "admin-password",
    label: "Password",
    type: "password",
    required: true,
    placeholder: "At least 6 characters",
    minLength: 6,
  });

  form.appendChild(emailField.wrapper);
  form.appendChild(passwordField.wrapper);

  const actions = document.createElement("div");
  actions.className = "workspace-actions";

  const submitBtn = document.createElement("button");
  submitBtn.type = "submit";
  submitBtn.className = "btn";
  submitBtn.textContent = "Create admin user";

  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "btn ghost";
  resetBtn.textContent = "Clear";
  resetBtn.addEventListener("click", () => form.reset());

  actions.appendChild(submitBtn);
  actions.appendChild(resetBtn);
  form.appendChild(actions);
  panel.appendChild(form);
  container.appendChild(panel);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const emailInput = emailField.input;
    const passwordInput = passwordField.input;

    if (!emailInput.value.trim() || !passwordInput.value) {
      helpers.showToast("Email and password are required.", "error");
      return;
    }

    submitBtn.disabled = true;

    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        emailInput.value.trim(),
        passwordInput.value
      );
      helpers.showToast(`Created user ${credential.user.email}.`, "success");
      form.reset();
    } catch (error) {
      helpers.showToast(formatErrorMessage(error), "error");
    } finally {
      submitBtn.disabled = false;
    }
  });
}

function renderMediaUploadSection(container, helpers) {
  container.innerHTML = "";

  const panel = document.createElement("div");
  panel.className = "panel";

  const form = document.createElement("form");
  form.className = "form-grid";
  form.noValidate = true;

  const fileField = createFieldInput({
    key: "upload-file",
    label: "Select image",
    type: "file",
    accept: "image/*",
    required: true,
  });

  const pathField = createFieldInput({
    key: "upload-path",
    label: "Storage path (optional)",
    type: "text",
    placeholder: "e.g. uploads/avatar.png",
  });

  form.appendChild(fileField.wrapper);
  form.appendChild(pathField.wrapper);

  const actions = document.createElement("div");
  actions.className = "workspace-actions";

  const submitBtn = document.createElement("button");
  submitBtn.type = "submit";
  submitBtn.className = "btn";
  submitBtn.textContent = "Upload and copy URL";

  const resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.className = "btn ghost";
  resetBtn.textContent = "Clear";
  resetBtn.addEventListener("click", () => form.reset());

  actions.appendChild(submitBtn);
  actions.appendChild(resetBtn);
  form.appendChild(actions);
  panel.appendChild(form);
  container.appendChild(panel);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const file = fileField.input.files?.[0];
    const customPath = pathField.input.value.trim();

    if (!file) {
      helpers.showToast("Choose an image before uploading.", "error");
      return;
    }
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      helpers.showToast("Choose an image smaller than 5 MB.", "error");
      return;
    }
    submitBtn.disabled = true;

    try {
      const storagePath = createStoragePath(customPath, file.name);
      const fileRef = storageRef(storage, storagePath);
      await uploadBytes(fileRef, file);
      const url = await getDownloadURL(fileRef);

      try {
        await navigator.clipboard.writeText(url);
        helpers.showToast("Upload complete. URL copied to clipboard.", "success");
      } catch {
        helpers.showToast("Upload complete. Copy the URL from the prompt.", "success");
        window.alert(url);
      }

      form.reset();
    } catch (error) {
      helpers.showToast(formatErrorMessage(error), "error");
    } finally {
      submitBtn.disabled = false;
    }
  });
}
function createForm(fields, values = {}, options = {}) {
  const form = document.createElement("form");
  form.className = "form-grid";
  if (options.columns && options.columns > 1) {
    form.classList.add("cols-2");
  }

  fields.forEach((field) => {
    const { wrapper, input } = createFieldInput(field, values[field.key], options.context);
    form.appendChild(wrapper);

    if (field.helperText) {
      const helper = document.createElement("p");
      helper.className = "muted";
      helper.textContent = field.helperText;
      wrapper.appendChild(helper);
    }

    if (field.description) {
      const helper = document.createElement("p");
      helper.className = "muted";
      helper.textContent = field.description;
      wrapper.appendChild(helper);
    }

    if (field.afterRender) {
      field.afterRender(input, wrapper, options.context);
    }
  });

  return form;
}

function createFieldInput(field, value, context) {
  const wrapper = document.createElement("label");
  wrapper.className = "input-group";
  wrapper.htmlFor = field.key;

  const label = document.createElement("span");
  label.textContent = field.label || field.key;
  wrapper.appendChild(label);

  if (field.type === "image") {
    return createImageField(wrapper, field, value);
  }

  let input;

  if (field.type === "textarea") {
    input = document.createElement("textarea");
    if (field.rows) {
      input.rows = field.rows;
    }
  } else if (field.type === "select") {
    input = document.createElement("select");
    const options = field.options || (field.getOptions ? field.getOptions(context) : []);
    if (Array.isArray(options)) {
      options.forEach((option) => {
        const optionElement = document.createElement("option");
        optionElement.value = option.value;
        optionElement.textContent = option.label ?? option.value;
        input.appendChild(optionElement);
      });
    }
  } else if (field.type === "file") {
    input = document.createElement("input");
    input.type = "file";
    if (field.accept) {
      input.accept = field.accept;
    }
  } else {
    input = document.createElement("input");
    input.type = field.type === "url" ? "url" : field.type || "text";
    if (field.minLength) {
      input.minLength = field.minLength;
    }
  }

  input.id = field.key;
  input.name = field.key;
  input.required = Boolean(field.required);
  if (field.placeholder) {
    input.placeholder = field.placeholder;
  }
  if (field.min !== undefined) {
    input.min = String(field.min);
  }
  if (field.max !== undefined) {
    input.max = String(field.max);
  }
  if (field.step !== undefined) {
    input.step = String(field.step);
  }

  if (field.type !== "file" && field.type !== "select") {
    const defaultValue = value ?? field.defaultValue ?? "";
    input.value = typeof defaultValue === "number" ? String(defaultValue) : defaultValue;
  }

  if (field.type === "select") {
    const defaultValue = value ?? field.defaultValue ?? "";
    input.value = defaultValue;
  }

  wrapper.appendChild(input);

  if (field.previewIcon) {
    attachIconPreview(wrapper, input, input.value || field.defaultValue || "");
  }

  return { wrapper, input };
}

function createImageField(wrapper, field, value) {
  const currentValue = value ?? field.defaultValue ?? "";

  const hiddenInput = document.createElement("input");
  hiddenInput.type = "hidden";
  hiddenInput.id = field.key;
  hiddenInput.name = field.key;
  hiddenInput.required = Boolean(field.required);
  hiddenInput.value = currentValue;
  hiddenInput.dataset.field = field.key;
  hiddenInput.dataset.role = "image-url";

  const previewContainer = document.createElement("div");
  previewContainer.className = "image-preview";
  previewContainer.dataset.field = field.key;
  previewContainer.dataset.role = "image-preview";

  const previewImage = document.createElement("img");
  previewImage.alt = field.label || field.key;
  if (currentValue) {
    previewImage.src = currentValue;
  } else if (field.placeholderImage) {
    previewImage.src = field.placeholderImage;
    previewContainer.classList.add("placeholder");
  } else {
    previewContainer.classList.add("empty");
  }
  previewContainer.appendChild(previewImage);

  const controls = document.createElement("div");
  controls.className = "image-upload-controls";

  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = field.accept || "image/*";
  fileInput.dataset.field = field.key;
  fileInput.dataset.role = "image-file";

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "btn ghost small";
  removeBtn.textContent = "Remove";
  removeBtn.dataset.field = field.key;
  removeBtn.dataset.role = "image-remove";
  removeBtn.disabled = !currentValue;

  controls.appendChild(fileInput);
  controls.appendChild(removeBtn);

  const status = document.createElement("p");
  status.className = "muted upload-status hidden";
  status.dataset.field = field.key;
  status.dataset.role = "image-status";

  wrapper.appendChild(hiddenInput);
  wrapper.appendChild(previewContainer);
  wrapper.appendChild(controls);
  wrapper.appendChild(status);

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) {
      return;
    }

    showUploadStatus(status, "Uploading…", "info");
    fileInput.disabled = true;
    removeBtn.disabled = true;

    try {
      const url = await uploadFileToStorage(
        file,
        field.uploadFolder || `uploads/${field.key}`
      );
      hiddenInput.value = url;
      previewImage.src = url;
      previewContainer.classList.remove("empty", "placeholder");
      removeBtn.disabled = false;
      showUploadStatus(status, "Upload complete.", "success");
      showToast("Image uploaded successfully.", "success");
    } catch (error) {
      showUploadStatus(status, formatErrorMessage(error), "error");
      showToast(formatErrorMessage(error), "error");
    } finally {
      fileInput.disabled = false;
      fileInput.value = "";
      setTimeout(() => status.classList.add("hidden"), 2500);
    }
  });

  removeBtn.addEventListener("click", (event) => {
    event.preventDefault();
    hiddenInput.value = "";
    previewImage.removeAttribute("src");
    previewContainer.classList.add("empty");
    removeBtn.disabled = true;
    showToast("Image cleared.", "info");
  });

  return { wrapper, input: hiddenInput };
}

function attachIconPreview(wrapper, input, initialValue) {
  const previewWrapper = document.createElement("div");
  previewWrapper.className = "icon-preview";
  previewWrapper.dataset.field = input.name;
  previewWrapper.dataset.role = "icon-preview";

  const iconElement = document.createElement("ion-icon");
  iconElement.setAttribute("name", initialValue || "ellipse-outline");
  previewWrapper.appendChild(iconElement);

  const update = (value) => {
    iconElement.setAttribute("name", value || "ellipse-outline");
  };

  input.addEventListener("input", () => update(input.value.trim()));
  update(initialValue);

  wrapper.appendChild(previewWrapper);
}

function populateForm(form, fields, values = {}, options = {}) {
  fields.forEach((field) => {
    const input = form.elements[field.key];
    if (!input) {
      return;
    }
    const value = values[field.key] ?? field.defaultValue ?? "";
    if (field.type === "file") {
      input.value = "";
    } else if (field.type === "select") {
      input.value = value;
    } else {
      input.value = typeof value === "number" ? String(value) : value;
    }
    if (field.afterRender) {
      field.afterRender(input, input.parentElement, options.context);
    }
  });
}

function readFormValues(form, fields) {
  const values = {};

  fields.forEach((field) => {
    const element = form.elements[field.key];
    if (!element) {
      return;
    }

    if (field.type === "file") {
      values[field.key] = element.files?.[0] ?? null;
      return;
    }

    let rawValue = element.value;
    const shouldTrim = field.trim !== false && field.type !== "textarea";
    if (shouldTrim) {
      rawValue = rawValue.trim();
    }

    if (field.type === "number") {
      const numericValue = rawValue === "" ? null : Number(rawValue);
      values[field.key] = Number.isFinite(numericValue) ? numericValue : null;
      return;
    }

    values[field.key] = rawValue;
  });

  return values;
}
function normalizeListItem(definition, values) {
  if (definition.fromFormValues) {
    return definition.fromFormValues(values);
  }

  if (definition.itemType === "string") {
    const keys = Object.keys(values);
    return keys.length ? values[keys[0]] : "";
  }

  return values;
}

function buildNestedUpdate(path, value) {
  if (!Array.isArray(path) || !path.length) {
    return cloneValue(value);
  }

  const [head, ...rest] = path;
  if (!rest.length) {
    return { [head]: cloneValue(value) };
  }

  return { [head]: buildNestedUpdate(rest, value) };
}

function getValueAtPath(source, path) {
  if (!Array.isArray(path) || !path.length) {
    return source;
  }

  return path.reduce((acc, key) => {
    if (acc && typeof acc === "object" && key in acc) {
      return acc[key];
    }

    return undefined;
  }, source);
}

function ensureArray(value) {
  return Array.isArray(value) ? value : [];
}

function cloneValue(value) {
  if (value === null || value === undefined) {
    return value;
  }
  return JSON.parse(JSON.stringify(value));
}

function groupSectionsByKey(sections, key) {
  return sections.reduce((acc, section) => {
    const groupKey = section[key] || "General";
    if (!acc[groupKey]) {
      acc[groupKey] = [];
    }
    acc[groupKey].push(section);
    return acc;
  }, {});
}

function getSectionDefinition(sectionId) {
  return SECTION_DEFINITIONS.find((section) => section.id === sectionId);
}

function setAuthStatus(message, type) {
  authStatusBox.textContent = message || "";
  authStatusBox.classList.remove("hidden", "error", "success");
  if (type) {
    authStatusBox.classList.add(type);
  }
  if (!message) {
    authStatusBox.classList.add("hidden");
  }
}

function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  toastStack.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add("visible");
  });

  setTimeout(() => {
    toast.classList.remove("visible");
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 4200);
}

function formatErrorMessage(error) {
  if (!error) {
    return "An unexpected error occurred.";
  }

  if (error.message) {
    return error.message;
  }

  if (error.code) {
    return `Error: ${error.code}`;
  }

  return String(error);
}

function formatDateTime(date) {
  try {
    return date.toLocaleString();
  } catch {
    return "";
  }
}

function createStoragePath(customPath, filename) {
  if (customPath) {
    return customPath.replace(/^\/+/, "");
  }

  const sanitized = filename.replace(/\s+/g, "-").toLowerCase();
  return `portfolio/uploads/${Date.now()}-${sanitized}`;
}

// Firebase client account registration does not provision administrator claims.
function renderAdminAccessGuidance(container) {
  container.replaceChildren();
  const panel = document.createElement("div");
  panel.className = "panel";
  const heading = document.createElement("h3");
  heading.textContent = "Administrator access";
  const message = document.createElement("p");
  message.textContent = "Administrator roles must be provisioned by the Firebase project owner. Ordinary email/password registrations do not grant privileged access.";
  panel.append(heading, message);
  container.append(panel);
}
