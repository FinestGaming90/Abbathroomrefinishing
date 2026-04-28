function setMenuState(isOpen) {
    const navLinks = document.querySelector('.nav-links');
    const button = document.querySelector('.hamburger');
    const header = document.querySelector('header');

    if (!navLinks || !button) return;

    navLinks.classList.toggle('active', isOpen);
    button.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

    if (isOpen && header) {
        header.classList.remove('header-hidden');
    }
}

function toggleMenu() {
    const navLinks = document.querySelector('.nav-links');

    if (!navLinks) return;

    const isOpen = !navLinks.classList.contains('active');
    setMenuState(isOpen);
}

// Close mobile menu when clicking a nav link
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', function() {
        setMenuState(false);
    });
});

// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', function(event) {
        const targetId = this.getAttribute('href');

        if (!targetId || targetId === '#') return;

        const targetSection = document.querySelector(targetId);

        if (targetSection) {
            event.preventDefault();

            targetSection.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// Header scroll behavior
// Hides the header while scrolling down and reveals it as soon as the visitor scrolls up.
const header = document.querySelector('header');
let lastScrollY = window.scrollY;
let ticking = false;
const scrollTolerance = 6;

const IMAGE_BASE_PATH = 'images/';
const imagePath = filename => `${IMAGE_BASE_PATH}${filename}`;

function updateHeaderVisibility() {
    if (!header) {
        ticking = false;
        return;
    }

    const currentScrollY = window.scrollY;
    const navLinks = document.querySelector('.nav-links');
    const menuIsOpen = navLinks && navLinks.classList.contains('active');
    const headerHasFocus = header.matches(':focus-within');
    const lightboxIsOpen = document.body.classList.contains('lightbox-open');

    header.classList.toggle('scrolled', currentScrollY > 50);

    if (currentScrollY <= 10 || menuIsOpen || headerHasFocus || lightboxIsOpen) {
        header.classList.remove('header-hidden');
        lastScrollY = currentScrollY;
        ticking = false;
        return;
    }

    if (currentScrollY > lastScrollY + scrollTolerance) {
        header.classList.add('header-hidden');
        lastScrollY = currentScrollY;
    }

    if (currentScrollY < lastScrollY - scrollTolerance) {
        header.classList.remove('header-hidden');
        lastScrollY = currentScrollY;
    }

    ticking = false;
}

window.addEventListener('scroll', function() {
    if (!ticking) {
        window.requestAnimationFrame(updateHeaderVisibility);
        ticking = true;
    }
}, { passive: true });

window.addEventListener('resize', updateHeaderVisibility);
updateHeaderVisibility();

// Show the mobile call bar after the first screen so it stays helpful without
// covering the opening content.
const mobileCallBar = document.querySelector('.mobile-call-bar');
const contactSection = document.getElementById('contact');
const gallerySection = document.getElementById('gallery');

function updateMobileCallBar() {
    if (!mobileCallBar) return;

    const contactRect = contactSection ? contactSection.getBoundingClientRect() : null;
    const galleryRect = gallerySection ? gallerySection.getBoundingClientRect() : null;
    const contactIsVisible = contactRect
        ? contactRect.top < window.innerHeight * 0.82 && contactRect.bottom > 120
        : false;
    const galleryIsVisible = galleryRect
        ? galleryRect.top < window.innerHeight * 0.72 && galleryRect.bottom > window.innerHeight * 0.38
        : false;
    const lightboxIsOpen = document.body.classList.contains('lightbox-open');
    const shouldShow = window.innerWidth <= 768
        && window.scrollY > 520
        && !contactIsVisible
        && !galleryIsVisible
        && !lightboxIsOpen;

    mobileCallBar.classList.toggle('is-visible', shouldShow);
}

window.addEventListener('scroll', updateMobileCallBar, { passive: true });
window.addEventListener('resize', updateMobileCallBar);
updateMobileCallBar();

// Static customer review rotator
// Keeps two testimonials visible, then replaces one at a time so reviews remain readable.
document.addEventListener('DOMContentLoaded', function() {
    const rotator = document.querySelector('.review-rotator');
    const reviews = rotator ? Array.from(rotator.querySelectorAll('.testimonial-card')) : [];

    if (!rotator || reviews.length <= 2) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const transitionDelay = prefersReducedMotion ? 0 : 360;
    let activeIndexes = reviews
        .map((review, index) => review.classList.contains('is-active') ? index : -1)
        .filter(index => index >= 0)
        .slice(0, 2);

    if (activeIndexes.length < 2) {
        activeIndexes = [0, 1];
    }

    let nextReviewIndex = (Math.max(...activeIndexes) + 1) % reviews.length;
    let slotToReplace = 0;

    function setReviewVisibility() {
        const activeSet = new Set(activeIndexes);

        reviews.forEach((review, index) => {
            const isActive = activeSet.has(index);
            const reviewSlot = activeIndexes.indexOf(index);

            review.classList.toggle('is-active', isActive);
            review.classList.remove('is-exiting');
            review.setAttribute('aria-hidden', isActive ? 'false' : 'true');
            review.style.order = isActive ? String(reviewSlot + 1) : '';
        });
    }

    function getNextInactiveIndex() {
        let attempts = 0;

        while (activeIndexes.includes(nextReviewIndex) && attempts < reviews.length) {
            nextReviewIndex = (nextReviewIndex + 1) % reviews.length;
            attempts += 1;
        }

        return nextReviewIndex;
    }

    function rotateOneReview() {
        const leavingIndex = activeIndexes[slotToReplace];
        const enteringIndex = getNextInactiveIndex();
        const leavingReview = reviews[leavingIndex];
        const enteringReview = reviews[enteringIndex];

        if (!leavingReview || !enteringReview) return;

        leavingReview.classList.add('is-exiting');

        window.setTimeout(() => {
            leavingReview.classList.remove('is-active', 'is-exiting');
            leavingReview.setAttribute('aria-hidden', 'true');
            leavingReview.style.order = '';

            enteringReview.classList.add('is-active');
            enteringReview.setAttribute('aria-hidden', 'false');
            enteringReview.style.order = String(slotToReplace + 1);

            activeIndexes[slotToReplace] = enteringIndex;
            nextReviewIndex = (enteringIndex + 1) % reviews.length;
            slotToReplace = (slotToReplace + 1) % activeIndexes.length;
        }, transitionDelay);
    }

    setReviewVisibility();

    window.setInterval(() => {
        rotateOneReview();
    }, 6200);
});

// Gallery project cards and before/after lightbox
document.addEventListener('DOMContentLoaded', function() {
    const galleryProjects = [
        {
            title: 'Bathtub & Tile Surround Refinish',
            description: 'A tired tub and tile surround cleaned up with a brighter finish and a much fresher look.',
            before: imagePath('1 before.jpeg'),
            after: imagePath('1 after.jpeg'),
            beforeAlt: 'Before photo of dated bathtub and tile surround before refinishing',
            afterAlt: 'After photo of refinished bathtub and tile surround with a glossy white finish'
        },
        {
            title: 'Worn Bathtub Surface Repair',
            description: 'Surface wear and peeling repaired so the tub feels cleaner, smoother, and easier to maintain.',
            before: imagePath('2 before.jpeg'),
            after: imagePath('2 after.jpeg'),
            beforeAlt: 'Before photo of worn bathtub surface with visible damage before refinishing',
            afterAlt: 'After photo of repaired and refinished bathtub surface'
        },
        {
            title: 'Alcove Tub Refinishing',
            description: 'An older alcove tub brought back with a polished white coating that lifts the whole space.',
            before: imagePath('3 before.jpeg'),
            after: imagePath('3 after.jpeg'),
            beforeAlt: 'Before photo of older alcove bathtub before refinishing',
            afterAlt: 'After photo of refinished alcove bathtub with bright white coating'
        },
        {
            title: 'Bathroom Wall & Tub Refresh',
            description: 'Wall tile and tub surfaces refinished for a cleaner, more current bathroom without full demo.',
            before: imagePath('4 before.jpeg'),
            after: imagePath('4 after.jpeg'),
            beforeAlt: 'Before photo of bathroom wall and tub area before refinishing',
            afterAlt: 'After photo of refreshed bathroom wall and tub area'
        },
        {
            title: 'Peeling Tub Floor Restoration',
            description: 'A worn tub floor restored from peeling and staining to a smooth, glossy finish.',
            before: imagePath('5 before.jpeg'),
            after: imagePath('5 after.jpeg'),
            beforeAlt: 'Before photo of bathtub floor with peeling and worn finish',
            afterAlt: 'After photo of bathtub floor restored with a glossy white finish'
        },
        {
            title: 'Tub & Shower Surround Upgrade',
            description: 'A worn shower and tub area refreshed so the room looks brighter and better cared for.',
            before: imagePath('6 before.jpeg'),
            after: imagePath('6 after.jpeg'),
            beforeAlt: 'Before photo of worn tub and shower surround before refinishing',
            afterAlt: 'After photo of tub and shower surround with fresh white refinishing'
        },
        {
            title: 'Bathroom Surface Refinish',
            description: 'A practical refinish that gives the bathroom a cleaner look without replacing every surface.',
            before: imagePath('7 before.jpeg'),
            after: imagePath('7 after.jpeg'),
            beforeAlt: 'Before photo of bathroom surface before professional refinishing',
            afterAlt: 'After photo of bathroom surface after professional refinishing'
        },
        {
            title: 'Glossy White Bathroom Finish',
            description: 'A smooth white finish that makes the bathroom feel brighter, cleaner, and easier to keep up.',
            before: imagePath('8 before.jpeg'),
            after: imagePath('8 after.jpeg'),
            beforeAlt: 'Before photo of bathroom surface before glossy white refinishing',
            afterAlt: 'After photo of bathroom surface with glossy white refinished coating'
        }
    ];

    const galleryGrid = document.getElementById('gallery-projects');
    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxDescription = document.getElementById('lightbox-description');
    const lightboxCounter = document.getElementById('lightbox-counter');
    const lightboxBeforeImage = document.getElementById('lightbox-before-image');
    const lightboxAfterImage = document.getElementById('lightbox-after-image');
    const closeBtn = document.querySelector('.lightbox-close');
    const prevBtn = document.querySelector('.lightbox-prev');
    const nextBtn = document.querySelector('.lightbox-next');
    const estimateLink = document.querySelector('.lightbox-estimate-link');

    if (!galleryGrid || !lightbox) return;

    let currentIndex = 0;
    let lastFocusedElement = null;
    let slideshowBeforeImage = null;
    let slideshowAfterImage = null;
    let slideshowCounter = null;
    let slideshowTrack = null;

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function renderGallerySlideshow() {
        galleryGrid.innerHTML = `
            <div class="gallery-stage">
                <button type="button" class="gallery-arrow gallery-arrow-prev" aria-label="Show previous project">
                    <i class="fas fa-chevron-left" aria-hidden="true"></i>
                </button>

                <button type="button" class="gallery-main-comparison" aria-label="Open larger before and after comparison">
                    <figure class="gallery-main-panel">
                        <span class="before-after-label before-label">Before</span>
                        <img id="gallery-before-image" src="" alt="">
                    </figure>

                    <figure class="gallery-main-panel">
                        <span class="before-after-label after-label">After</span>
                        <img id="gallery-after-image" src="" alt="">
                    </figure>
                </button>

                <button type="button" class="gallery-arrow gallery-arrow-next" aria-label="Show next project">
                    <i class="fas fa-chevron-right" aria-hidden="true"></i>
                </button>
            </div>

            <div class="gallery-slideshow-footer">
                <span id="gallery-slideshow-counter" class="gallery-slideshow-counter">Project 1 of ${galleryProjects.length}</span>
                <div id="gallery-thumbnail-track" class="gallery-thumbnail-track" aria-label="Choose a gallery project"></div>
            </div>
        `;

        slideshowBeforeImage = document.getElementById('gallery-before-image');
        slideshowAfterImage = document.getElementById('gallery-after-image');
        slideshowCounter = document.getElementById('gallery-slideshow-counter');
        slideshowTrack = document.getElementById('gallery-thumbnail-track');

        const mainComparison = galleryGrid.querySelector('.gallery-main-comparison');
        const slideshowPrev = galleryGrid.querySelector('.gallery-arrow-prev');
        const slideshowNext = galleryGrid.querySelector('.gallery-arrow-next');

        if (mainComparison) {
            mainComparison.addEventListener('click', function() {
                openLightbox(currentIndex);
            });
        }

        if (slideshowPrev) {
            slideshowPrev.addEventListener('click', prevProject);
        }

        if (slideshowNext) {
            slideshowNext.addEventListener('click', nextProject);
        }

        if (slideshowTrack) {
            galleryProjects.forEach((project, index) => {
                const thumbnail = document.createElement('button');

                thumbnail.type = 'button';
                thumbnail.className = 'gallery-thumbnail-button';
                thumbnail.dataset.galleryIndex = index;
                thumbnail.setAttribute('aria-label', `Show project ${index + 1}: ${project.title}`);
                thumbnail.innerHTML = `
                    <img src="${escapeHtml(project.after)}" alt="" loading="lazy" decoding="async">
                `;

                thumbnail.addEventListener('click', function() {
                    selectProject(index);
                });

                slideshowTrack.appendChild(thumbnail);
            });
        }
    }

    function getProjectCards() {
        return document.querySelectorAll('.gallery-thumbnail-button');
    }

    function updateActiveCard() {
        getProjectCards().forEach((card, index) => {
            const isActive = index === currentIndex;

            card.classList.toggle('active', isActive);

            if (isActive) {
                card.setAttribute('aria-current', 'true');
            } else {
                card.removeAttribute('aria-current');
            }
        });
    }

    function updateLightboxContent() {
        const project = galleryProjects[currentIndex];

        if (!project) return;

        if (slideshowBeforeImage && slideshowAfterImage) {
            slideshowBeforeImage.src = project.before;
            slideshowBeforeImage.alt = project.beforeAlt;
            slideshowAfterImage.src = project.after;
            slideshowAfterImage.alt = project.afterAlt;
        }

        if (slideshowCounter) {
            slideshowCounter.textContent = `Project ${currentIndex + 1} of ${galleryProjects.length}`;
        }

        lightboxTitle.textContent = project.title;
        lightboxDescription.textContent = project.description;
        lightboxCounter.textContent = `Project ${currentIndex + 1} of ${galleryProjects.length}`;

        lightboxBeforeImage.src = project.before;
        lightboxBeforeImage.alt = `Expanded before view: ${project.beforeAlt}`;

        lightboxAfterImage.src = project.after;
        lightboxAfterImage.alt = `Expanded after view: ${project.afterAlt}`;

        updateActiveCard();
    }

    function selectProject(index) {
        if (!Number.isInteger(index) || index < 0 || index >= galleryProjects.length) return;

        currentIndex = index;
        updateLightboxContent();
    }

    function nextProject() {
        selectProject((currentIndex + 1) % galleryProjects.length);
    }

    function prevProject() {
        selectProject((currentIndex - 1 + galleryProjects.length) % galleryProjects.length);
    }

    function isLightboxOpen() {
        return lightbox.classList.contains('active');
    }

    function openLightbox(index) {
        selectProject(index);

        lastFocusedElement = document.activeElement;

        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.classList.add('lightbox-open');
        updateMobileCallBar();

        if (closeBtn) {
            closeBtn.focus();
        }
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('lightbox-open');
        updateMobileCallBar();

        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
            lastFocusedElement.focus();
        }
    }

    function trapLightboxFocus(event) {
        const focusableElements = lightbox.querySelectorAll(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );

        if (!focusableElements.length) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey && document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
        }

        if (!event.shiftKey && document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
        }
    }

    renderGallerySlideshow();
    selectProject(0);

    if (closeBtn) {
        closeBtn.addEventListener('click', closeLightbox);
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', nextProject);
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', prevProject);
    }

    if (estimateLink) {
        estimateLink.addEventListener('click', closeLightbox);
    }

    lightbox.addEventListener('mousedown', function(event) {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });

    document.addEventListener('keydown', function(event) {
        const navLinks = document.querySelector('.nav-links');
        const hamburger = document.querySelector('.hamburger');

        if (event.key === 'Escape') {
            if (navLinks && navLinks.classList.contains('active')) {
                setMenuState(false);

                if (hamburger) {
                    hamburger.focus();
                }
            }

            if (isLightboxOpen()) {
                closeLightbox();
            }

            return;
        }

        if (!isLightboxOpen()) return;

        if (event.key === 'ArrowRight') {
            event.preventDefault();
            nextProject();
        }

        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            prevProject();
        }

        if (event.key === 'Tab') {
            trapLightboxFocus(event);
        }
    });
});

