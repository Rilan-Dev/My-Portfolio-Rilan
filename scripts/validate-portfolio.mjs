import assert from "node:assert/strict";
import { readFileSync, statSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), "utf8");
const json = JSON.parse(read("public/data/exported-portfolio.json"));
const backup = JSON.parse(read("data/exported-portfolio.json"));
const html = read("public/index.html");
const project = read("public/project-detail.html");
const article = read("public/blog.html");
const resume = read("public/resume.html");
const config = JSON.parse(read("firebase.json"));

assert.deepEqual(json, backup, "The live and backup portfolio snapshots must be synchronized");
assert.equal(config.hosting.public, "public", "Firebase must publish the public directory");
assert.equal(json.personalInfo.name, "Mohammed Rilan J");
assert.equal(json.personalInfo.title, "Full-Stack & AI Engineer");
assert.ok(json.contentVersion >= 20261204);
assert.ok(json.portfolio.projects.length >= 30, "At least 30 sourced project case studies");
assert.ok(json.blog.posts.length >= 11, "At least eleven editorial articles");
assert.match(html, /name="description"/);
assert.match(html, /class="skip-link"/);
assert.match(html, /href=".\/resume.html"/);
assert.match(html, /style-enhancements\.css/);
assert.match(html, /data-form/);
assert.match(html, /company_website/);
assert.match(project, /id="project-description"/);
assert.match(article, /id="detail-content"/);
assert.match(resume, /id="resume-experience"/);

const localUrl = (str) => typeof str === "string" && str.startsWith("./assets/images/");
const imgPath = (str) => join(root, "public", str.slice(2));
const urls = new Set();
let optimized = 0, optimizedTotalBytes = 0;
for (const item of json.portfolio.projects) {
  assert.ok(item.title && item.title.length >= 7, "Every project needs a meaningful title");
  assert.ok(item.slug && /^[a-z0-9-]+$/.test(item.slug), "Every case study needs a clean slug");
  assert.ok(!urls.has(item.slug), "Every case-study slug must be unique: " + item.slug);
  urls.add(item.slug);
  assert.ok(item.description?.length >= 45, "Every case study needs an explanatory summary: " + item.slug);
  assert.ok(Array.isArray(item.technologies) && item.technologies.length >= 2);
  assert.ok(Array.isArray(item.features));
  assert.ok(item.role && item.role.length >= 10);
  if (item.link) {
    assert.match(item.link, /^https:\/\//);
    assert.ok(!/weddingnew\.com|admin\.megzy\.in|admin\.mttonapp\.com|megzy\.in/.test(item.link),
      "Removed/down domains must not be advertised");
  }
  if (item.github) {
    assert.match(item.github, /^https:\/\/github\.com\/Rilan-Dev\//);
    assert.ok(!/Clara-AI-Platform|NexaHub|ai-comms-agent/.test(item.github),
      "Private GitHub repositories are not public links");
  }
  assert.ok(localUrl(item.image), "Each project needs local, reliable artwork");
  assert.ok(existsSync(imgPath(item.image)), "Missing project artwork " + item.image);
}
for (const post of json.blog.posts) {
  assert.ok(post.title?.length >= 15 && post.content?.length > 200);
  assert.ok(post.slug && /^[a-z0-9-]+$/.test(post.slug));
  assert.ok(existsSync(imgPath(post.image)), "Missing article artwork");
}
assert.ok(existsSync(imgPath(json.personalInfo.avatar)), "Avatar must exist");
const excluded = JSON.stringify(json);
for (const phrase of ["Creative Director and UI/UX Designer from Sydney", "famous brand companies", "March 03, 2002", "100K+ users", "99.5% uptime"]) {
  assert.ok(!excluded.includes(phrase), "Remove unverifiable or private boilerplate: " + phrase);
}
for (const contact of json.personalInfo.contacts) {
  assert.ok(!["Birthday", "Visa", "Salary"].includes(contact.title), "Private HR fields cannot be published");
}
for (const path of [
  "public/assets/js/script.js", "public/assets/js/data.js", "public/assets/js/public-content.js",
  "public/assets/js/project-detail.js", "public/assets/js/blog-detail.js",
  "public/assets/js/resume.js", "public/assets/js/admin.js",
  "public/assets/css/style.css", "public/assets/css/style-enhancements.css"
]) assert.ok(existsSync(join(root, path)), "Missing application asset " + path);

const { readdirSync } = await import("node:fs");
for (const filename of readdirSync(join(root, "public/assets/images/optimized"))) {
  const file = join(root, "public/assets/images/optimized", filename);
  const size = statSync(file).size;
  assert.ok(size <= 110_000, "Optimize oversized WebP " + filename);
  optimized += 1;
  optimizedTotalBytes += size;
}
assert.ok(optimized >= 15);
// Design-system and case-study regressions.
import { execFileSync } from "node:child_process";
const covers = readdirSync(join(root,"public/assets/images/covers")).filter(name=>name.endsWith(".svg"));
assert.equal(covers.length, json.portfolio.projects.length + json.blog.posts.length,
  "Every case study and article must have its own vector cover");
for (const item of [...json.portfolio.projects,...json.blog.posts]) {
  assert.match(item.image,/^\.\/assets\/images\/covers\/[a-z0-9-]+\.svg$/);
  const svg=read("public/"+item.image.slice(2));
  assert.match(svg,/<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.ok(svg.length<12000, "SVG cover must be lightweight");
  assert.ok(!/<script|onload=|javascript:/i.test(svg),"Covers must contain no executable code");
}
for (const f of [
  "public/assets/js/script.js",
  "public/assets/js/project-detail.js",
  "public/assets/js/blog-detail.js",
  "public/assets/js/resume.js",
  "public/assets/js/ux-effects.js",
  "public/assets/js/public-content.js"
]) execFileSync(process.execPath,["--check",join(root,f)],{stdio:"pipe"});
assert.match(html,/id="project-search"/);
assert.match(html,/id="project-more"/);
assert.match(html,/id="project-empty"/);
assert.match(html,/class="hero-visual"/);
assert.match(read("public/assets/css/ux.css"),/prefers-reduced-motion:reduce/);
assert.match(read("public/assets/css/ux-pages.css"),/@media print/);
assert.ok(!read("public/assets/js/project-detail.js").includes("document.querySelector(link[rel=canonical])"),
  "Project details must not fail on the canonical selector");
assert.match(read("public/sitemap.xml"),/work\/clara-ai-platform\.html/);

console.log("PASS portfolio:", json.portfolio.projects.length, "projects,", json.blog.posts.length,
  "articles,", optimized, "optimized images /", Math.round(optimizedTotalBytes / 1024), "KiB total");
