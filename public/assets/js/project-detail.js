import { fetchPortfolioData } from "./data.js";
import { initAnalytics, logEvent, getAnalyticsInstance } from "./firebase.js";

// Default tech stack icons mapping
const TECH_ICONS = {
    'react': 'logo-react',
    'vue': 'logo-vue',
    'angular': 'logo-angular',
    'javascript': 'logo-javascript',
    'typescript': 'logo-tinkercad',
    'nodejs': 'logo-nodejs',
    'python': 'logo-python',
    'java': 'logo-java',
    'php': 'logo-php',
    'html5': 'logo-html5',
    'css3': 'logo-css3',
    'sass': 'logo-sass',
    'docker': 'logo-docker',
    'aws': 'logo-aws',
    'firebase': 'logo-firebase',
    'mongodb': 'logo-mongodb',
    'mysql': 'logo-mysql',
    'postgresql': 'logo-postgresql',
    'redis': 'logo-redis',
    'graphql': 'logo-graphql',
    'git': 'logo-git',
    'github': 'logo-github',
    'figma': 'logo-figma',
    'android': 'logo-android',
    'ios': 'logo-apple',
    'flutter': 'logo-flutter',
    'electron': 'logo-electron'
};

function getProjectFromURL(projects) {
    const params = new URLSearchParams(window.location.search);
    const projectId = params.get('id');
    const projectSlug = params.get('slug');
    
    if (projectId && !isNaN(projectId)) {
        return projects[parseInt(projectId)] || projects[0];
    }
    
    if (projectSlug) {
        return projects.find(project => 
            project.slug === projectSlug || 
            generateSlug(project.title) === projectSlug
        ) || projects[0];
    }
    
    return projects[0];
}

function generateSlug(text) {
    return text.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function renderTechStack(techArray) {
    if (!Array.isArray(techArray)) return '';
    
    return techArray.map(tech => {
        const techName = tech.toLowerCase();
        const iconName = TECH_ICONS[techName] || 'code-outline';
        
        return `
            <span class="tech-tag">
                <ion-icon name="${iconName}"></ion-icon>
                ${tech}
            </span>
        `;
    }).join('');
}

function renderFeatures(features) {
    if (!Array.isArray(features)) return '<p>No features specified.</p>';
    
    return features.map(feature => `
        <div class="feature-item">
            <ion-icon name="checkmark-circle-outline" style="color: #10b981;"></ion-icon>
            <span>${feature}</span>
        </div>
    `).join('');
}

function renderChallenges(challenges) {
    if (!Array.isArray(challenges) || challenges.length === 0) {
        return '<p>No challenges documented for this project.</p>';
    }
    
    return challenges.map((challenge, index) => `
        <div class="challenge-item" data-aos="fade-up" data-aos-delay="${index * 100}">
            <div class="challenge-icon">
                <ion-icon name="flash-outline"></ion-icon>
            </div>
            <div>
                <h4>${challenge.title || `Challenge ${index + 1}`}</h4>
                <p>${challenge.description || ''}</p>
                ${challenge.solution ? `<p><strong>Solution:</strong> ${challenge.solution}</p>` : ''}
            </div>
        </div>
    `).join('');
}

function renderGallery(images, projectTitle) {
    if (!Array.isArray(images) || images.length === 0) {
        return '<p>No gallery images available.</p>';
    }
    
    return images.map((img, index) => `
        <div class="gallery-item" onclick="openLightbox('${img}')" 
             data-aos="zoom-in" data-aos-delay="${index * 100}">
            <img src="${img}" 
                 alt="${projectTitle} - Image ${index + 1}" 
                 loading="lazy">
            <div class="gallery-overlay">
                <ion-icon name="expand-outline"></ion-icon>
            </div>
        </div>
    `).join('');
}

function getRelatedProjects(currentProject, allProjects) {
    if (!allProjects || allProjects.length <= 1) return [];
    
    const currentCategory = currentProject.category;
    const related = [];
    
    // Find projects with same category
    const sameCategory = allProjects.filter(project => 
        project !== currentProject && 
        project.category === currentCategory
    );
    
    if (sameCategory.length > 0) {
        related.push(...sameCategory.slice(0, 2));
    }
    
    // Fill remaining slots with other projects
    const remaining = 3 - related.length;
    if (remaining > 0) {
        const otherProjects = allProjects
            .filter(project => project !== currentProject)
            .filter(project => !related.includes(project))
            .slice(0, remaining);
        related.push(...otherProjects);
    }
    
    return related.slice(0, 3);
}

function renderRelatedProjects(relatedProjects) {
    if (!relatedProjects || relatedProjects.length === 0) {
        document.getElementById('related-projects').style.display = 'none';
        return;
    }
    
    const container = document.getElementById('related-grid');
    
    container.innerHTML = relatedProjects.map((project, index) => {
        const slug = project.slug || generateSlug(project.title);
        
        return `
            <div class="related-card" data-aos="fade-up" data-aos-delay="${index * 100}">
                <img src="${project.image || './assets/images/project-1.jpg'}" 
                     alt="${project.title || 'Related project'}"
                     loading="lazy">
                <div class="related-card-body">
                    <span class="project-category">${project.category || 'Project'}</span>
                    <h4>${project.title || 'Untitled Project'}</h4>
                    <p>${project.description ? 
                        (project.description.length > 100 ? 
                            project.description.substring(0, 100) + '...' : 
                            project.description) : 
                        ''}</p>
                    <a href="project-detail.html?slug=${slug}" class="btn ghost small">
                        View Details
                    </a>
                </div>
            </div>
        `;
    }).join('');
}

function setupProjectStats(project) {
    const statsContainer = document.getElementById('project-stats');
    
    const stats = [
        { label: 'Completion', value: '100%', icon: 'checkmark-done-outline' },
        { label: 'Satisfaction', value: project.satisfaction || '98%', icon: 'happy-outline' },
        { label: 'Technologies', value: Array.isArray(project.technologies) ? project.technologies.length : '5+', icon: 'layers-outline' },
        { label: 'Timeline', value: project.timeline || '3 months', icon: 'calendar-outline' }
    ];
    
    statsContainer.innerHTML = stats.map(stat => `
        <div class="stat-item">
            <ion-icon name="${stat.icon}" style="font-size: 48px; margin-bottom: 15px; opacity: 0.7;"></ion-icon>
            <div class="stat-value">${stat.value}</div>
            <div class="stat-label">${stat.label}</div>
        </div>
    `).join('');
}

async function loadProjectDetail() {
    try {
        // Initialize analytics
        await initAnalytics();
        
        // Fetch portfolio data
        const data = await fetchPortfolioData();
        const projects = Array.isArray(data?.portfolio?.projects) ? data.portfolio.projects : [];
        
        if (projects.length === 0) {
            throw new Error('No projects found');
        }
        
        // Get current project
        const project = getProjectFromURL(projects);
        
        // Update DOM elements
        document.getElementById('project-title').textContent = project.title || 'Untitled Project';
        document.getElementById('project-category').textContent = project.category || 'Project';
        
        const heroImage = document.getElementById('project-hero-image');
        if (heroImage && project.image) {
            heroImage.src = project.image;
            heroImage.alt = project.title || 'Project image';
        }
        
        const demoLink = document.getElementById('demo-link');
        const githubLink = document.getElementById('github-link');
        
        if (demoLink && project.link) {
            demoLink.href = project.link;
        } else {
            demoLink.style.display = 'none';
        }
        
        if (githubLink && project.github) {
            githubLink.href = project.github;
        } else {
            githubLink.style.display = 'none';
        }
        
        // Update description
        const descriptionEl = document.getElementById('project-description');
        if (descriptionEl) {
            descriptionEl.innerHTML = project.description ? 
                `<p>${project.description}</p>` :
                '<p>No description available for this project.</p>';
        }
        
        // Render tech stack
        const techStackEl = document.getElementById('tech-stack');
        if (techStackEl) {
            techStackEl.innerHTML = renderTechStack(project.technologies || []);
        }
        
        // Render features
        const featuresEl = document.getElementById('project-features');
        if (featuresEl) {
            featuresEl.innerHTML = renderFeatures(project.features || []);
        }
        
        // Render challenges
        const challengesEl = document.getElementById('project-challenges');
        if (challengesEl) {
            challengesEl.innerHTML = renderChallenges(project.challenges || []);
        }
        
        // Render gallery
        const galleryEl = document.getElementById('project-gallery');
        if (galleryEl) {
            galleryEl.innerHTML = renderGallery(project.gallery || [], project.title);
        }
        
        // Setup stats
        setupProjectStats(project);
        
        // Render related projects
        const relatedProjects = getRelatedProjects(project, projects);
        renderRelatedProjects(relatedProjects);
        
        // Update document title
        document.title = `${project.title} | Portfolio Project`;
        
        // Track analytics
        const analytics = getAnalyticsInstance();
        if (analytics) {
            logEvent(analytics, 'project_view', {
                project_title: project.title,
                project_category: project.category,
                technologies_count: Array.isArray(project.technologies) ? project.technologies.length : 0
            });
        }
        
        // Initialize animations
        initializeAnimations();
        
    } catch (error) {
        console.error('Error loading project detail:', error);
        
        const container = document.querySelector('.project-detail-shell');
        container.innerHTML = `
            <div class="error-state" style="text-align: center; padding: 100px 20px;">
                <h2>Project Not Found</h2>
                <p>Sorry, the project you're looking for doesn't exist or has been moved.</p>
                <a href="./index.html#portfolio" class="btn" style="margin-top: 30px;">
                    Back to Portfolio
                </a>
            </div>
        `;
    }
}

function initializeAnimations() {
    // Initialize AOS or similar animation library
    // For now, we'll use a simple intersection observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    }, { threshold: 0.1 });
    
    // Observe elements for animation
    document.querySelectorAll('.stat-item, .tech-tag, .challenge-item, .gallery-item, .related-card')
        .forEach(el => observer.observe(el));
}

// Load project when DOM is ready
document.addEventListener('DOMContentLoaded', loadProjectDetail);

// Export for module usage
export { loadProjectDetail };