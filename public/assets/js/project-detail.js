import { getBundledPortfolio } from "./public-content.js";

const imageFallback = "./assets/images/logo.svg";
const $ = (id) => document.getElementById(id);
const safeLink = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
};
function create(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = String(text);
  return element;
}
function setImage(image, src, alt) {
  if (!image) return;
  image.alt = alt || "Project artwork";
  image.decoding = "async";
  image.addEventListener("error", () => {
    if (!image.src.endsWith("/assets/images/logo.svg")) image.src = imageFallback;
  });
  image.src = typeof src === "string" && (/^\.\/assets\/images\/[a-z0-9./_-]+$/i.test(src) || /^https:\/\//i.test(src)) ? src : imageFallback;
}
function resolveProject(projects) {
  const params = new URLSearchParams(location.search);
  const slug = params.get("slug");
  const id = params.get("id");
  if (slug) return projects.find((p) => p.slug === slug) ?? null;
  if (id !== null && /^\d+$/.test(id)) return projects[Number(id)] ?? null;
  return null;
}
function setButton(id, href, label) {
  const anchor = $(id);
  if (!anchor) return;
  const safe = safeLink(href);
  anchor.hidden = !safe;
  if (!safe) return;
  anchor.href = safe;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  anchor.setAttribute("aria-label", label);
}
function renderFeatures(features) {
  const container = $("project-features");
  if (!container) return;
  container.replaceChildren();
  const values = (Array.isArray(features) ? features : []).filter((s) => typeof s === "string" && s.trim());
  for (const feature of values) {
    const p = create("p", "feature-item", feature);
    container.append(p);
  }
  if (!values.length) container.parentElement.hidden = true;
}
function renderTechnologies(technologies) {
  const container = $("tech-stack");
  if (!container) return;
  container.replaceChildren();
  for (const technology of (Array.isArray(technologies) ? technologies : [])) {
    container.append(create("span", "tech-tag", technology));
  }
}
function renderRelated(project, projects) {
  const container = $("related-grid");
  if (!container) return;
  container.replaceChildren();
  const same = projects.filter((p) => p !== project && p.category === project.category);
  const other = projects.filter((p) => p !== project && p.category !== project.category);
  const selected = [...same, ...other].slice(0, 3);
  if (!selected.length) {
    $("related-projects").hidden = true;
    return;
  }
  for (const p of selected) {
    const card = create("article", "related-card");
    const anchor = create("a", "related-project-link");
    anchor.href = "./project-detail.html?slug=" + encodeURIComponent(p.slug);
    const artwork = create("img", "related-project-img");
    setImage(artwork, p.image, "Original illustrative artwork for " + p.title);
    artwork.loading = "lazy";
    anchor.append(artwork, create("h3", "h4", p.title));
    card.append(anchor);
    container.append(card);
  }
}
function renderGallery(project) {
  const section = $("project-gallery");
  const list = Array.isArray(project.gallery) ? project.gallery.filter((s) => typeof s === "string") : [];
  if (!section || list.length === 0) {
    if (section) section.hidden = true;
    return;
  }
  section.hidden = false;
  const grid = create("div", "case-gallery");
  for (const src of list) {
    const image = create("img", "case-gallery-img");
    image.loading = "lazy";
    setImage(image, src, "Screenshot of " + project.title);
    grid.append(image);
  }
  section.append(grid);
  if (project.galleryCaption) section.append(create("p", "architecture-caption", project.galleryCaption));
  if (typeof project.demoVideo === "string" && /^\.\/assets\/media\/[a-z0-9-]+\.webm$/.test(project.demoVideo)) {
    const video = create("video", "case-demo-video");
    video.src = project.demoVideo; video.controls = true; video.preload = "metadata"; video.playsInline = true;
    video.setAttribute("aria-label", "Recorded demonstration of " + project.title);
    section.append(create("h3", "h4", "Recorded walkthrough"), video);
    section.append(create("p", "architecture-caption", project.demoVideoCaption || "Recorded public demonstration."));
  }
}
function renderCaseStudy(project, projects) {
  $("project-title").textContent = project.title;
  $("project-category").textContent = project.category === "ai" ? "AI & Agent Workflows" :
    project.category === "applications" ? "Mobile Development" :
    project.category === "backend" ? "Backend & Data" : project.category === "platform" ? "Platform & DevOps" : project.category === "research" ? "Research & labs" : "Full-stack / SaaS";
  setImage($("project-hero-image"), project.image, "Original illustrative cover for " + project.title);
  const overview = $("project-description");
  overview.replaceChildren();
  overview.append(create("p", "case-overview", project.description || "Case study information is being updated."));
  if (project.role) {
    overview.append(create("h3", "h4", "Contribution"));
    overview.append(create("p", "", project.role));
  }
  if (Array.isArray(project.architecture) && project.architecture.length) {
    const section = create("section", "architecture-section");
    section.append(create("h3", "h4", "Conceptual architecture"));
    section.append(create("p", "architecture-caption", "A simplified engineering flow, not a live topology or security audit."));
    const flow = create("ol", "architecture-flow");
    for (const [i, step] of project.architecture.entries()) {
      const item = create("li", "architecture-step");
      const detail = create("details", "architecture-stage");
      const summary = create("summary", "", step);
      const relation = (i ? "Receives from " + project.architecture[i-1] + ". " : "Entry point. ") + (i+1 < project.architecture.length ? "Next stage: " + project.architecture[i+1] + "." : "Final stage.");
      detail.append(summary, create("p", "architecture-caption", relation));
      item.append(create("span", "architecture-number", String(i + 1).padStart(2, "0")), detail);
      flow.append(item);
    }
    section.append(flow);
    if (project.evidenceStatus) section.append(create("p", "architecture-caption", project.evidenceStatus));
    overview.append(section);
  }
  if (Array.isArray(project.engineeringNotes)) {
    const details = create("section", "architecture-section");
    details.append(create("h3", "h4", "Engineering decisions"));
    for (const item of project.engineeringNotes) {
      details.append(create("h4", "", item.title), create("p", "", item.text));
    }
    overview.append(details);
  }
  // No unsupported completion percentages, satisfaction metrics or invented timelines.
  const stats = $("project-stats");
  stats.replaceChildren();
  stats.append(create("span", "case-status", "Selected engineering work · features and scope vary by release"));
  const challenges = $("project-challenges");
  if (challenges) challenges.hidden = true;
  const timeline = $("project-timeline");
  if (timeline?.parentElement) timeline.parentElement.hidden = true;
  renderTechnologies(project.technologies);
  renderFeatures(project.features);
  renderGallery(project);
  renderRelated(project, projects);
  setButton("demo-link", project.link, "Visit " + project.title + " (external site; sign-in may be required)");
  setButton("github-link", project.github, "View source repository for " + project.title);
  // Private work must never be represented by fabricated or empty demo URLs.
  const access = $("project-access-note");
  if (access) {
    const hasDemo = Boolean(safeLink(project.link));
    const hasSource = Boolean(safeLink(project.github));
    access.textContent = hasDemo && hasSource
      ? "Public demonstration and source links are available above."
      : hasDemo
        ? "The live product is linked above. Its source repository is not publicly listed."
        : hasSource
          ? "The source repository is linked above. No public live demonstration is listed."
          : "No public demo or repository is listed for this project. Some engineering contributions involve private systems.";
  }
  const enquiry = $("project-enquiry");
  if (enquiry) {
    enquiry.href = "mailto:mohammedrilan.ksa@gmail.com?subject=" +
      encodeURIComponent("Portfolio project enquiry: " + project.title);
    enquiry.setAttribute("aria-label", "Ask about " + project.title + " by email");
  }
  document.title = project.title + " | Mohammed Rilan J";
  const canonical = document.querySelector("link[rel=canonical]");
  if (canonical) canonical.href = "https://portfolio.mohammedrilan-ksa.workers.dev/work/" + encodeURIComponent(project.slug);
  const description = document.querySelector('meta[name="description"]');
  if (description) description.content = project.description || "Engineering case study";
}
async function loadProjectDetail() {
  try {
    const data = await getBundledPortfolio();
    const projects = Array.isArray(data.portfolio?.projects) ? data.portfolio.projects : [];
    const project = resolveProject(projects);
    if (!project) throw new Error("Project not found");
    renderCaseStudy(project, projects);
  } catch (error) {
    const wrapper = document.querySelector(".project-detail-shell");
    if (wrapper) {
      wrapper.replaceChildren();
      const notice = create("div", "case-error");
      const missing = error?.message === "Project not found";
      notice.append(create("h1", "", missing ? "Project not found" : "Project temporarily unavailable"));
      notice.append(create("p", "", missing
        ? "The project link may have changed. Explore the complete portfolio instead."
        : "This project could not be loaded. Please try again from the portfolio."));
      const link = create("a", "btn", "Return to all projects");
      link.href = "./index.html#portfolio";
      notice.append(link);
      wrapper.append(notice);
    }
    console.warn("Project page could not render:", error);
  }
}
document.addEventListener("DOMContentLoaded", loadProjectDetail);
