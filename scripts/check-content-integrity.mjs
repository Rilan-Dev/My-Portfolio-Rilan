import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";

const root = process.cwd();
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const text = (file) => readFileSync(join(root, file), "utf8");
const data = JSON.parse(text("data/exported-portfolio.json"));

const present = (value, path, min = 1) =>
  check(typeof value === "string" && value.trim().length >= min &&
    !/^(?:null|undefined|tbd|todo|coming soon|placeholder|n\/a)$/i.test(value.trim()), path + " must contain meaningful text");

function localAsset(url, path) {
  check(typeof url === "string" && /^\.\//.test(url), path + " must use a local asset");
  if (typeof url !== "string" || !url.startsWith("./")) return;
  const asset = join(root, "public", url.slice(2));
  check(existsSync(asset), path + " is missing file: " + url);
  if (!existsSync(asset)) return;
  const stat = statSync(asset);
  check(stat.isFile() && stat.size > 100, path + " is empty or too small: " + url);
  if (url.endsWith(".svg")) {
    const svg = readFileSync(asset, "utf8");
    check(/<svg\b/.test(svg) && /<\/svg>/.test(svg), path + " contains invalid SVG: " + url);
    check(!/<script\b|onload\s*=|javascript:/i.test(svg), path + " contains active SVG code: " + url);
  }
}

function nonEmptyList(value, path) {
  check(Array.isArray(value) && value.length > 0, path + " must be a populated list");
  return Array.isArray(value) ? value : [];
}

function scanForNull(value, path = "root") {
  if (value === null) failures.push(path + " has an explicit null value");
  else if (typeof value === "string" && value.trim() === "")
    failures.push(path + " has a blank string");
  else if (Array.isArray(value)) value.forEach((v,i) => scanForNull(v, path + "[" + i + "]"));
  else if (value && typeof value === "object")
    for (const [k,v] of Object.entries(value)) scanForNull(v, path + "." + k);
}

scanForNull(data);
present(data.personalInfo?.name, "personalInfo.name");
present(data.personalInfo?.title, "personalInfo.title");
localAsset(data.personalInfo?.avatar, "personalInfo.avatar");
for (const [i,c] of nonEmptyList(data.personalInfo?.contacts,"personalInfo.contacts").entries()) {
  present(c.title, "contacts[" + i + "].title");
  present(c.value, "contacts[" + i + "].value");
  if (c.type === "link") check(/^(?:mailto:|tel:)/.test(c.link || ""), "Contact must have a working mailto/tel action: " + c.title);
}
for (const [i,c] of nonEmptyList(data.personalInfo?.socialLinks,"personalInfo.socialLinks").entries()) {
  present(c.label, "socialLinks[" + i + "].label");
  check(/^https:\/\//.test(c.link || ""), "Social link must be an HTTPS URL: " + i);
}
for (const [i,paragraph] of nonEmptyList(data.about?.text,"about.text").entries()) present(paragraph,"about.text[" + i + "]",35);
for (const [i,svc] of nonEmptyList(data.about?.services,"about.services").entries()) {
  present(svc.title,"services[" + i + "].title");
  present(svc.description,"services[" + i + "].description",30);
  localAsset(svc.icon,"services[" + i + "].icon");
}
for (const [i,exp] of nonEmptyList(data.resume?.experience,"resume.experience").entries()) {
  present(exp.position,"experience[" + i + "].position");
  present(exp.period,"experience[" + i + "].period");
  present(exp.description,"experience[" + i + "].description",35);
}
for (const [i,edu] of nonEmptyList(data.resume?.education,"resume.education").entries()) {
  present(edu.institution,"education[" + i + "].institution");
  present(edu.period,"education[" + i + "].period");
  present(edu.description,"education[" + i + "].description",20);
}
for (const [i,group] of nonEmptyList(data.resume?.skills,"resume.skills").entries()) {
  present(group.name,"skills[" + i + "].name");
  for (const [j,item] of nonEmptyList(group.items,"skills[" + i + "].items").entries()) present(item,"skills[" + i + "].items[" + j + "]");
}
const categories = new Set(nonEmptyList(data.portfolio?.categories,"portfolio.categories").map(c=>c.value));
check(categories.has("all"), "Portfolio categories must include All projects");
const slugs = new Set();
for (const [i,p] of nonEmptyList(data.portfolio?.projects,"portfolio.projects").entries()) {
  const tag = "projects[" + i + "] " + (p.slug || "(missing slug)");
  for (const field of ["title","slug","category","description","role","imageDescription"]) {
    present(p[field],tag + "." + field, field === "description" ? 55 : 1);
  }
  check(categories.has(p.category),tag + " has no matching category filter");
  check(!slugs.has(p.slug),tag + " repeats a slug"); slugs.add(p.slug);
  check(/^[a-z0-9-]+$/.test(p.slug || ""), tag + " has an invalid URL slug");
  localAsset(p.image,tag + ".image");
  for (const [j,t] of nonEmptyList(p.technologies,tag + ".technologies").entries()) present(t,tag + ".technologies[" + j + "]");
  for (const [j,f] of nonEmptyList(p.features,tag + ".features").entries()) present(f,tag + ".features[" + j + "]",15);
  nonEmptyList(p.architecture,tag + ".architecture").forEach((step,j)=>present(step,tag + ".architecture[" + j + "]"));
  for (const n of nonEmptyList(p.engineeringNotes,tag + ".engineeringNotes")) {present(n.title,tag + ".engineeringNotes.title");present(n.text,tag + ".engineeringNotes.text",25);}
  if (p.gallery) nonEmptyList(p.gallery,tag + ".gallery").forEach((src,j)=>localAsset(src,tag + ".gallery[" + j + "]"));
  if (p.demoVideo) localAsset(p.demoVideo,tag + ".demoVideo");
  // A private demo/source must be OMITTED, never replaced with a fake or dead URL.
  for (const field of ["link","github"]) {
    if (Object.hasOwn(p,field)) {
      check(/^https:\/\/[^/\s?#]+/.test(p[field] || ""),tag + "." + field + " must be a usable HTTPS URL or omitted");
    }
  }
}
const blogSlugs = new Set();
for (const [i,p] of nonEmptyList(data.blog?.posts,"blog.posts").entries()) {
  const tag = "blog.posts[" + i + "]";
  for (const field of ["title","slug","category","date","excerpt","content"]) present(p[field],tag + "." + field,field === "content" ? 150 : 1);
  check(!blogSlugs.has(p.slug),tag + " duplicates a slug");blogSlugs.add(p.slug);
  check(!Number.isNaN(Date.parse(p.date)),tag + " has an invalid date");
  localAsset(p.image,tag + ".image");
  check(String(p.content || "").trim().split(/\s+/).length >= 150,tag + " must contain substantive technical guidance");
}

// Both languages must retain every documented technical field.
const ar=JSON.parse(text("data/arabic-overviews.json"));
const details=JSON.parse(text("data/arabic-project-details.json"));
const articles=JSON.parse(text("data/arabic-articles.json"));
for(const [keys,list] of [[ar.projects,data.portfolio.projects],[details,data.portfolio.projects],[ar.articles,data.blog.posts],[articles,data.blog.posts]])check(Object.keys(keys).sort().join()===list.map(x=>x.slug).sort().join(),"Locale coverage mismatch");
for(const p of data.portfolio.projects){for(const k of ["features","architecture","engineeringNotes"])check(details[p.slug]?.[k]?.length===p[k].length,"Arabic project parity: "+p.slug+" "+k);check(Boolean(ar.projects[p.slug]?.title&&ar.projects[p.slug]?.summary&&details[p.slug]?.role&&details[p.slug]?.evidence),"Arabic project missing content "+p.slug)}
for(const p of data.blog.posts){for(const prefix of ["## ","- "])check(articles[p.slug]?.split("\n").filter(x=>x.startsWith(prefix)).length===p.content.split("\n").filter(x=>x.startsWith(prefix)).length,"Arabic article parity: "+p.slug);check(Boolean(ar.articles[p.slug]?.title&&ar.articles[p.slug]?.summary&&articles[p.slug]?.length>500),"Arabic article missing content "+p.slug)}
if (failures.length) {
  console.error("FAIL content and asset integrity (" + failures.length + " problems)");
  for (const failure of failures) console.error(" - " + failure);
  process.exitCode = 1;
} else {
  console.log("PASS content and asset integrity: " +
    data.portfolio.projects.length + " complete cases, " +
    data.blog.posts.length + " complete articles, no null/blank published fields, all referenced local assets present");
}
