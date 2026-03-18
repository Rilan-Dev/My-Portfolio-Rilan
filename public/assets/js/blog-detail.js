import { fetchPortfolioData } from "./data.js";
import { initAnalytics, logEvent, getAnalyticsInstance } from "./firebase.js";
import { marked } from "./marked.esm.js";

console.info("[blog-detail] script loaded");

function sanitizeUrl(url) {
    if (typeof url !== "string") return "#";
    const trimmed = url.trim();
    return /^(https?:|mailto:|tel:)/i.test(trimmed) ? trimmed : "#";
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

function computeReadingTime(text) {
    const words = stripMarkdown(text)
        .split(/\s+/)
        .filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
}

function renderMarkdownSafe(md) {
    let rawHtml = "";
    if (md && marked) {
        rawHtml = marked.parse(md);
    } else {
        rawHtml = (md || "").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml || "", "text/html");
    
    // Sanitize
    doc.querySelectorAll("script, style, iframe").forEach((node) => node.remove());
    doc.querySelectorAll("*").forEach((el) => {
        [...el.attributes].forEach((attr) => {
            const name = attr.name.toLowerCase();
            if (name.startsWith("on")) {
                el.removeAttribute(attr.name);
            }
            if ((name === "src" || name === "href") && !/^(https?:|mailto:|tel:|#)/i.test(attr.value)) {
                el.removeAttribute(attr.name);
            }
        });
    });
    
    // Add classes for styling
    doc.querySelectorAll("pre code").forEach((code) => {
        code.classList.add("language-javascript");
    });
    
    doc.querySelectorAll("table").forEach((table) => {
        table.classList.add("styled-table");
    });
    
    doc.querySelectorAll("img").forEach((img) => {
        img.classList.add("blog-content-image");
    });
    
    return doc.body.innerHTML;
}

function getBlogPostContent(post = {}) {
  return typeof post.content === "string" && post.content.trim().length
    ? post.content
    : post.excerpt || "";
}

function getSafeImage(url, fallback) {
    if (typeof url === "string" && /^(https?:|mailto:|tel:)/i.test(url.trim())) {
        return url.trim();
    }
    if (typeof url === "string" && url.trim().startsWith("./")) {
        return url.trim();
    }
    if (typeof url === "string" && url.trim().startsWith("/")) {
        return url.trim();
    }
    if (url && typeof url === "string") {
        return url.trim();
    }
    return fallback;
}

function getBlogPostSlug(post, index) {
    if (typeof post.slug === "string" && post.slug.trim()) return post.slug.trim();
    if (typeof post.title === "string" && post.title.trim()) {
        return post.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");
    }
    return `post-${index}`;
}

function setupProgressIndicator() {
    const progressBar = document.querySelector('[data-blog-progress]');
    
    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        
        if (progressBar) {
            progressBar.style.width = scrolled + '%';
        }
    });
}

function getRelatedPosts(currentPostIndex, allPosts) {
    if (!allPosts || allPosts.length <= 1) return [];
    
    const related = [];
    const currentPost = allPosts[currentPostIndex];
    
    // Find posts with same category
    const sameCategory = allPosts.filter((post, index) => 
        index !== currentPostIndex && 
        post.category === currentPost.category
    );
    
    // If we have same category posts, take up to 2
    if (sameCategory.length > 0) {
        related.push(...sameCategory.slice(0, 2));
    }
    
    // Fill remaining slots with recent posts
    const remaining = 3 - related.length;
    if (remaining > 0) {
        const recent = allPosts
            .filter((post, index) => index !== currentPostIndex)
            .filter(post => !related.includes(post))
            .slice(0, remaining);
        related.push(...recent);
    }
    
    return related.slice(0, 3);
}

function renderRelatedPosts(currentPostIndex, allPosts) {
    const relatedContainer = document.getElementById('related-grid');
    const relatedSection = document.getElementById('related-posts');
    
    if (!relatedContainer) return;
    
    const relatedPosts = getRelatedPosts(currentPostIndex, allPosts);
    
    if (relatedPosts.length === 0) {
        relatedSection.style.display = 'none';
        return;
    }
    
    relatedContainer.innerHTML = relatedPosts.map((post, index) => {
        const slug = getBlogPostSlug(post, index);
        const excerpt = post.excerpt ? 
            (post.excerpt.length > 100 ? post.excerpt.substring(0, 100) + '...' : post.excerpt) :
            '';
        
        return `
            <div class="related-card" data-aos="fade-up" data-aos-delay="${index * 100}">
                <div class="related-card-media">
                    <img src="${getSafeImage(post.image, './assets/images/blog-1.jpg')}" 
                         alt="${post.title || 'Related post'}" 
                         loading="lazy">
                </div>
                <div class="related-card-body">
                    <div class="blog-card-meta">
                        <span class="blog-pill">${post.category || 'Blog'}</span>
                        <span class="dot"></span>
                        <time>${post.date || ''}</time>
                    </div>
                    <h4 class="related-card-title">${post.title || 'Untitled'}</h4>
                    <p class="related-card-excerpt">${excerpt}</p>
                    <a href="blog.html?slug=${slug}" class="btn ghost small">Read More</a>
                </div>
            </div>
        `;
    }).join('');
}

function setupIntersectionObserver() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    }, observerOptions);

    // Observe all content elements
    document.querySelectorAll('.blog-detail-content h2, .blog-detail-content h3, .blog-detail-content p, .blog-detail-content pre, .blog-detail-content blockquote').forEach(el => {
        observer.observe(el);
    });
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

async function loadPage() {
    setupBlogModalShell();
    try {
        console.info("[blog-detail] loadPage start");
        const analytics = await initAnalytics().catch((err) => {
            console.warn("[blog-detail] analytics init failed", err);
            return null;
        });
        if (analytics) {
            logEvent(analytics, "screen_view", {
                firebase_screen: "blog_detail",
                firebase_screen_class: "BlogDetail",
            });
        }

        // Get URL parameters
        const params = new URLSearchParams(window.location.search);
        const requestedSlug = params.get("slug");
        const requestedIndex = Number(params.get("index"));

        let data = {};
        try {
            data = await fetchPortfolioData();
        } catch (err) {
            console.warn("[blog-detail] primary fetch failed", err);
            data = {};
        }

        let posts = Array.isArray(data?.blog?.posts) ? data.blog.posts : [];
        if (!posts.length) {
            try {
                const fallback = await fetch("./data/exported-portfolio.json")
                    .then((res) => (res.ok ? res.json() : null))
                    .catch(() => null);
                if (fallback?.blog?.posts && Array.isArray(fallback.blog.posts)) {
                    posts = fallback.blog.posts;
                    console.info("[blog-detail] using local fallback data");
                }
            } catch (e) {
                console.warn("[blog-detail] fallback fetch failed", e);
            }
        }

        console.info("[blog-detail] posts count", posts.length);
        // Find target post
        let targetPost = null;
        let targetIndex = -1;

        if (requestedSlug) {
            targetIndex = posts.findIndex((post, idx) => getBlogPostSlug(post, idx) === requestedSlug);
            if (targetIndex !== -1) {
                targetPost = posts[targetIndex];
            }
        }
        
        if (!targetPost && Number.isInteger(requestedIndex) && requestedIndex >= 0 && requestedIndex < posts.length) {
            targetPost = posts[requestedIndex];
            targetIndex = requestedIndex;
        }
        
        if (!targetPost && posts.length) {
            targetPost = posts[0];
            targetIndex = 0;
        }

        // Handle no post found
        if (!targetPost) {
            document.querySelector(".blog-detail-shell").innerHTML = `
                <div class="blog-empty-state">
                    <h2>No blog post found</h2>
                    <p>The post you're looking for doesn't exist or has been moved.</p>
                    <a href="./index.html#blog" class="btn">Back to Blog</a>
                </div>
            `;
            return;
        }

        // Update DOM elements
        const titleEl = document.getElementById("detail-title");
        const categoryEl = document.getElementById("detail-category");
        const dateEl = document.getElementById("detail-date");
        const readTimeEl = document.getElementById("detail-readtime");
        const imageEl = document.getElementById("detail-image");
        const contentEl = document.getElementById("detail-content");

        if (titleEl) {
            titleEl.textContent = targetPost.title || "Blog";
            titleEl.style.background = "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
            titleEl.style.webkitBackgroundClip = "text";
            titleEl.style.webkitTextFillColor = "transparent";
            titleEl.style.backgroundClip = "text";
        }
        
        if (categoryEl) {
            categoryEl.textContent = targetPost.category || "Blog";
            categoryEl.style.background = "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)";
        }
        
        if (dateEl && targetPost.date) {
            dateEl.textContent = targetPost.date;
            dateEl.setAttribute("datetime", targetPost.date);
        }
        
        const contentText = getBlogPostContent(targetPost);
        const readMinutes = computeReadingTime(contentText);
        
        if (readTimeEl) {
            readTimeEl.textContent = `${readMinutes} min read`;
            readTimeEl.innerHTML = `<ion-icon name="time-outline"></ion-icon> ${readMinutes} min read`;
        }

        if (imageEl) {
            imageEl.src = getSafeImage(targetPost.image, './assets/images/blog-1.jpg');
            imageEl.alt = targetPost.title || "Blog image";
            imageEl.onload = () => {
                imageEl.classList.add('loaded');
            };
        }

        if (contentEl) {
            contentEl.innerHTML = renderMarkdownSafe(contentText) || '<p class="blog-empty-content">No content available.</p>';
            
            // Initialize Prism for code highlighting
            if (window.Prism) {
                Prism.highlightAllUnder(contentEl);
            }
        }

        // Update document title
        if (targetPost.title) {
            document.title = `${targetPost.title} | Mohammed Rilan's Blog`;
            
            // Update meta for social sharing
            const metaTitle = document.querySelector('meta[property="og:title"]');
            const metaDescription = document.querySelector('meta[property="og:description"]');
            const metaImage = document.querySelector('meta[property="og:image"]');
            
            if (metaTitle) metaTitle.content = targetPost.title;
            if (metaDescription) metaDescription.content = targetPost.excerpt || targetPost.title;
            if (metaImage) metaImage.content = getSafeImage(targetPost.image, './assets/images/og-image.jpg');
        }

        // Setup progress indicator
        setupProgressIndicator();
        
        // Render related posts
        renderRelatedPosts(targetIndex, posts);
        
        // Setup intersection observer for animations
        setupIntersectionObserver();
        
        // Track page view in analytics
        const analyticsInstance = getAnalyticsInstance();
        if (analyticsInstance) {
            logEvent(analyticsInstance, "blog_post_view", {
                slug: getBlogPostSlug(targetPost, targetIndex),
                title: targetPost.title,
                category: targetPost.category,
                reading_time: readMinutes
            });
        }

        // Add smooth scrolling for anchor links
        document.querySelectorAll('.blog-detail-content a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;
                
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 100,
                        behavior: 'smooth'
                    });
                }
            });
        });

    } catch (error) {
        console.error('Error loading blog detail:', error);
        document.querySelector(".blog-detail-shell").innerHTML = `
            <div class="blog-error-state">
                <h2>Error Loading Post</h2>
                <p>Sorry, there was an error loading this blog post.</p>
                <a href="./index.html#blog" class="btn">Back to Blog</a>
            </div>
        `;
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', loadPage);

// Export for module usage
export { loadPage };
