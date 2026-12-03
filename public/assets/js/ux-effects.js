/* Progressive visual motion; the site remains fully readable without this module. */
const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const supported = "IntersectionObserver" in window && !motionQuery.matches;
if (supported) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("ux-in-view");
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08, rootMargin: "0px 0px 45px 0px" });

  const observe = () => {
    // Don't touch hidden tab pages until they become active.
    document.querySelectorAll(
      '.about.active .service-item, .resume.active .timeline-item, .resume.active .skill-group, ' +
      '.portfolio.active .project-item.active, .blog.active .blog-card, .contact.active .contact-direct'
    ).forEach((element) => {
      if (!element.classList.contains("ux-reveal") && !element.hidden) {
        element.classList.add("ux-reveal");
        observer.observe(element);
      }
    });
  };
  document.addEventListener("DOMContentLoaded", () => {
    observe();
    const root = document.querySelector(".main-content");
    if (root) {
      let queued = false;
      new MutationObserver(() => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => { queued = false; observe(); });
      }).observe(root, {subtree:true, childList:true, attributes:true, attributeFilter:["class","hidden"]});
    }
  });
  motionQuery.addEventListener("change", () => {
    if (motionQuery.matches) {
      document.querySelectorAll(".ux-reveal").forEach(el => el.classList.add("ux-in-view"));
      observer.disconnect();
    }
  });
}

document.addEventListener("visibilitychange", () => {
  document.documentElement.classList.toggle("ux-document-paused", document.hidden);
});
