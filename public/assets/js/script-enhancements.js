// Enhanced Portfolio Filtering with Animation
document.querySelectorAll('[data-filter-btn]').forEach(button => {
    button.addEventListener('click', function() {
        const filterValue = this.getAttribute('data-filter-btn');
        
        // Remove active class from all buttons
        document.querySelectorAll('[data-filter-btn]').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Add active class to clicked button
        this.classList.add('active');
        
        // Filter projects with animation
        const projectItems = document.querySelectorAll('.project-item');
        
        projectItems.forEach(item => {
            const category = item.getAttribute('data-category');
            
            if (filterValue === 'all' || category === filterValue) {
                item.style.display = 'block';
                setTimeout(() => {
                    item.classList.add('active');
                    item.style.opacity = '1';
                    item.style.transform = 'scale(1)';
                }, 100);
            } else {
                item.classList.remove('active');
                item.style.opacity = '0';
                item.style.transform = 'scale(0.8)';
                setTimeout(() => {
                    item.style.display = 'none';
                }, 300);
            }
        });
    });
});

// Enhanced Modal with Animation
function openTestimonialModal(index) {
    const modalContainer = document.querySelector('[data-modal-container]');
    const overlay = document.querySelector('[data-overlay]');
    
    modalContainer.classList.add('active');
    overlay.classList.add('active');
    
    // Add entrance animation
    const modal = modalContainer.querySelector('.testimonials-modal');
    modal.style.animation = 'modalSlideIn 0.4s ease forwards';
}

// Enhanced Form Validation with Animation
document.querySelectorAll('[data-form-input]').forEach(input => {
    input.addEventListener('blur', function() {
        if (!this.value) {
            this.style.borderColor = 'var(--bittersweet-shimmer)';
            this.style.animation = 'shake 0.5s ease';
        } else {
            this.style.borderColor = 'var(--orange-yellow-crayola)';
            this.style.animation = 'pulse 1s ease';
        }
    });
    
    input.addEventListener('focus', function() {
        this.style.transform = 'translateY(-2px)';
        this.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.2)';
    });
    
    input.addEventListener('blur', function() {
        this.style.transform = 'translateY(0)';
        this.style.boxShadow = 'none';
    });
});

// Enhanced Scroll Animations
function initScrollAnimations() {
    const elements = document.querySelectorAll('.reveal-on-scroll');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Add staggered animation delay
                const delay = entry.target.getAttribute('data-delay') || 0;
                setTimeout(() => {
                    entry.target.style.animation = 'fadeInUp 0.8s ease forwards';
                }, delay);
            }
        });
    }, { threshold: 0.1 });
    
    elements.forEach(element => observer.observe(element));
}

// Enhanced Smooth Scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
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
            
            // Add active class to navbar link
            document.querySelectorAll('.navbar-link').forEach(link => {
                link.classList.remove('active');
            });
            this.classList.add('active');
        }
    });
});

// Enhanced Lazy Loading Images
function initLazyLoading() {
    const lazyImages = document.querySelectorAll('img[loading="lazy"]');
    
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.add('loaded');
                imageObserver.unobserve(img);
            }
        });
    });
    
    lazyImages.forEach(img => imageObserver.observe(img));
}

// Enhanced Back to Top Button
function initBackToTop() {
    const backToTop = document.createElement('button');
    backToTop.className = 'back-to-top';
    backToTop.innerHTML = '<ion-icon name="chevron-up-outline"></ion-icon>';
    document.body.appendChild(backToTop);
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    });
    
    backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Enhanced Page Load Animation
function initPageLoadAnimation() {
    const loader = document.createElement('div');
    loader.className = 'page-loader';
    loader.innerHTML = `
        <div class="loader-content">
            <div class="loading-spinner"></div>
            <p>Loading...</p>
        </div>
    `;
    document.body.appendChild(loader);
    
    window.addEventListener('load', () => {
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.remove();
                
                // Animate main content
                document.querySelector('main').style.animation = 'fadeIn 1s ease forwards';
            }, 500);
        }, 1000);
    });
}

// Enhanced Parallax Effect
function initParallax() {
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const parallaxElements = document.querySelectorAll('.parallax');
        
        parallaxElements.forEach(element => {
            const speed = element.dataset.speed || 0.5;
            element.style.transform = `translateY(${scrolled * speed}px)`;
        });
    });
}

// Enhanced Mouse Follow Effect
function initMouseFollow() {
    const follower = document.createElement('div');
    follower.className = 'mouse-follower';
    document.body.appendChild(follower);
    
    document.addEventListener('mousemove', (e) => {
        follower.style.left = `${e.clientX}px`;
        follower.style.top = `${e.clientY}px`;
    });
    
    // Add hover effect
    document.querySelectorAll('a, button').forEach(element => {
        element.addEventListener('mouseenter', () => {
            follower.style.transform = 'scale(2)';
            follower.style.background = 'rgba(245, 158, 11, 0.3)';
        });
        
        element.addEventListener('mouseleave', () => {
            follower.style.transform = 'scale(1)';
            follower.style.background = 'rgba(255, 255, 255, 0.1)';
        });
    });
}

// Initialize all enhancements
document.addEventListener('DOMContentLoaded', () => {
    initScrollAnimations();
    initLazyLoading();
    initBackToTop();
    initPageLoadAnimation();
    initParallax();
    initMouseFollow();
    
    // Add loading animation to images
    document.querySelectorAll('img').forEach(img => {
        img.addEventListener('load', function() {
            this.classList.add('loaded');
        });
    });
});