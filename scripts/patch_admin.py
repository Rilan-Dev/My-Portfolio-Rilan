from pathlib import Path
p=Path("/tmp/portfolio-audit-20261204/public/assets/js/admin.js")
s=p.read_text()
def rep(old,new,label):
 global s
 assert s.count(old)==1, f"{label} match {s.count(old)}"
 s=s.replace(old,new)
start=s.index('    id: "skills",')
end=s.index('  {\n    id: "portfolio-categories",',start)
s=s[:start]+'''    id: "skills",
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
''' + s[end:]
start=s.index('    id: "portfolio-projects",')
end=s.index('  {\n    id: "blog-posts",',start)
s=s[:start]+'''    id: "portfolio-projects",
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
      featuresText: Array.isArray(item.features) ? item.features.join("\\n") : "",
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
      features: (v.featuresText || "").split("\\n").map(value => value.trim()).filter(Boolean),
    }),
    getItemLabel: (item) => item?.title || "Project",
    getSummary: (item) => [item?.category, item?.role],
  },
''' + s[end:]
rep('      nextItems[editingState.index] = normalized;','''      nextItems[editingState.index] = typeof normalized === "object" && normalized !== null
        ? { ...items[editingState.index], ...normalized }
        : normalized;''',"preserve existing")
for old in ["personal/avatar","services/icons","testimonials/avatars","clients/logos","blog/posts"]:
 s=s.replace('uploadFolder: "'+old+'"','uploadFolder: "portfolio/'+old+'"')
rep('  return `uploads/${Date.now()}-${sanitized}`;','  return `portfolio/uploads/${Date.now()}-${sanitized}`;',"upload path")
rep('''    if (!file) {
      helpers.showToast("Choose an image before uploading.", "error");
      return;
    }

    submitBtn.disabled = true;''','''    if (!file) {
      helpers.showToast("Choose an image before uploading.", "error");
      return;
    }
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      helpers.showToast("Choose an image smaller than 5 MB.", "error");
      return;
    }
    submitBtn.disabled = true;''',"upload cap")
rep('    render: renderAdminUserSection,','    render: renderAdminAccessGuidance,',"avoid client admin creation")
s+='''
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
'''
p.write_text(s)
print("ADMIN-PATCHED",len(s))
