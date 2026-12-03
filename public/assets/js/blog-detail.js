import { getBundledPortfolio } from "./public-content.js";

const el = (id) => document.getElementById(id);
const safeImage = (src) => typeof src === "string" && /^\.\/assets\/images\/[a-z0-9_./-]+$/i.test(src) ? src : "./assets/images/logo.svg";

// Posts in the public snapshot are authored as Markdown. Render a deliberately
// small Markdown subset as DOM nodes: no untrusted HTML or event attributes.
function markdownToFragment(markdown) {
  const fragment = document.createDocumentFragment();
  let list = null;
  const appendText = (tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    fragment.append(node);
    return node;
  };
  for (const line of String(markdown || "").replaceAll("\r\n", "\n").split("\n")) {
    const value = line.trim();
    if (!value) { list = null; continue; }
    if (value.startsWith("# ")) continue; // title is already the h1
    if (value.startsWith("## ")) { appendText("h2", value.slice(3)); list = null; continue; }
    if (value.startsWith("### ")) { appendText("h3", value.slice(4)); list = null; continue; }
    if (value.startsWith("- ")) {
      if (!list) { list = document.createElement("ul"); fragment.append(list); }
      const li = document.createElement("li");
      li.textContent = value.slice(2);
      list.append(li);
      continue;
    }
    appendText("p", value);
    list = null;
  }
  return fragment;
}
function slugFor(post) {
  return post.slug || String(post.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
function showError(message) {
  el("article-loading").hidden = true;
  el("article-error").hidden = false;
  el("article-error").textContent = message;
}
async function loadArticle() {
  try {
    const data = await getBundledPortfolio();
    const posts = Array.isArray(data.blog?.posts) ? data.blog.posts : [];
    const slug = new URLSearchParams(location.search).get("slug");
    const post = slug ? posts.find((p) => slugFor(p) === slug) : null;
    if (!post) { showError("This article could not be found. Select another article from the portfolio."); return; }
    el("detail-category").textContent = post.category || "Engineering";
    el("detail-title").textContent = post.title;
    el("detail-date").textContent = post.date || "";
    el("detail-excerpt").textContent = post.excerpt || "";
    el("detail-image").src = safeImage(post.image);
    el("detail-image").alt = "Article artwork: " + post.title;
    el("detail-image").addEventListener("error", (event) => {
      if (!event.currentTarget.src.endsWith("/assets/images/logo.svg")) event.currentTarget.src = "./assets/images/logo.svg";
    });
    el("detail-content").replaceChildren(markdownToFragment(post.content || post.excerpt));
    el("related-posts").replaceChildren();
    for (const related of posts.filter((p) => p !== post)) {
      const anchor = document.createElement("a");
      anchor.className = "related-article";
      anchor.href = "./blog.html?slug=" + encodeURIComponent(slugFor(related));
      anchor.textContent = related.title;
      el("related-posts").append(anchor);
    }
    document.title = post.title + " | Mohammed Rilan J";
    const canonical = document.querySelector("link[rel=canonical]");
    if (canonical) canonical.href = "https://my-portfolio-rilan2025.web.app/blog.html?slug=" + encodeURIComponent(slugFor(post));
    document.querySelector('meta[name="description"]').content = post.excerpt || "Engineering notes";
    el("article-loading").hidden = true;
    el("article-body").hidden = false;
  } catch (error) {
    console.error("Failed to load article:", error);
    showError("Articles are temporarily unavailable. Please return to the portfolio.");
  }
}
document.addEventListener("DOMContentLoaded", loadArticle);
