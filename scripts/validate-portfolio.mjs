import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const root = process.cwd();
const load = (path) => readFileSync(join(root, path), "utf8");
const html = load("public/index.html");
const config = JSON.parse(load("firebase.json"));
const content = JSON.parse(load("public/data/exported-portfolio.json"));
const backup = JSON.parse(load("data/exported-portfolio.json"));
assert.deepEqual(content, backup, "Public and repository backups must match");
assert.equal(config.hosting.public, "public");
assert.match(html, /<meta name="description"/);
assert.match(html, /class="skip-link"/);
assert.match(html, /style-enhancements\.css/);
assert.ok(content.personalInfo.name && content.portfolio.projects.length > 0);
for (const asset of [
 "public/assets/css/style.css", "public/assets/css/style-enhancements.css",
 "public/assets/js/script.js", "public/assets/js/firebase.js",
 "public/assets/images/my-avatar.png", "public/assets/images/rilan-avator.png"
]) assert.ok(existsSync(join(root,asset)), `Missing asset: ${asset}`);
for (const project of content.portfolio.projects) {
  assert.ok(project.title && project.description, "Projects need a title and description");
  if (project.link) assert.match(project.link, /^https:\/\//, `Invalid external link: ${project.title}`);
  if (project.image?.startsWith("./")) {
    assert.ok(existsSync(join(root, "public", project.image.substring(2))),
      `Missing project image: ${project.image}`);
  }
}
assert.ok(!content.about.text.some(x => /Sydney, Australia|famous brand companies/i.test(x)));
console.log(`Portfolio checks passed: ${content.portfolio.projects.length} projects.`);
