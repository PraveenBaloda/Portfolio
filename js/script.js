document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       CUSTOM INTERACTIVE CURSOR FOLLOWER
       ========================================================================== */
    const cursor = document.getElementById('cursorFollower');
    
    if (cursor) {
        // Track mouse coordinates
        document.addEventListener('mousemove', (e) => {
            cursor.style.left = `${e.clientX}px`;
            cursor.style.top = `${e.clientY}px`;
            if (!document.body.classList.contains('cursor-active')) {
                document.body.classList.add('cursor-active');
            }
        });

        // Hide when mouse leaves document window
        document.addEventListener('mouseleave', () => {
            document.body.classList.remove('cursor-active');
        });

        // Add class on hoverable items to expand cursor
        const refreshHoverTriggers = () => {
            const hoverables = document.querySelectorAll('a, button, .project-card, .accordion-header, .slider-arrow, .dot');
            hoverables.forEach(item => {
                item.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
                item.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
            });
        };
        refreshHoverTriggers();
    }

    /* ==========================================================================
       MOBILE NAVIGATION MENU
       ========================================================================== */
    const mobileNavToggle = document.getElementById('mobileNavToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (mobileNavToggle && navMenu) {
        mobileNavToggle.addEventListener('click', () => {
            mobileNavToggle.classList.toggle('open');
            navMenu.classList.toggle('open');
            document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileNavToggle.classList.remove('open');
                navMenu.classList.remove('open');
                document.body.style.overflow = '';
            });
        });
    }

    /* ==========================================================================
       SCROLLED HEADER BACKGROUND
       ========================================================================== */
    const header = document.querySelector('.header');
    const projectCards = document.querySelectorAll('.project-grid .project-card');
    
    const handleProjectTilt = () => {
        const viewportHeight = window.innerHeight;
        projectCards.forEach((card, index) => {
            const media = card.querySelector('.project-media');
            if (!media) return;
            
            const rect = card.getBoundingClientRect();
            // Trigger animation when card is entering from bottom of viewport
            if (rect.top < viewportHeight && rect.bottom > 0) {
                const startPoint = viewportHeight;
                const endPoint = viewportHeight * 0.3; // Straighten fully at 30% from viewport top
                
                let progress = (startPoint - rect.top) / (startPoint - endPoint);
                progress = Math.max(0, Math.min(1, progress));
                
                const tiltFactor = 1 - progress;
                const isLeft = (index % 2 === 0);
                const maxTilt = isLeft ? -7 : 7; // -7deg CCW for left column, +7deg CW for right column
                
                const currentTilt = maxTilt * tiltFactor;
                media.style.transform = `rotate(${currentTilt}deg)`;
                media.style.transformOrigin = isLeft ? 'bottom left' : 'bottom right';
            }
        });
    };
    
    const handleScroll = () => {
        if (window.scrollY > 40) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        handleProjectTilt();
    };
    
    window.addEventListener('scroll', () => {
        requestAnimationFrame(handleScroll);
    });
    
    // Run once on load to set initial orientations
    window.addEventListener('load', handleScroll);
    handleScroll();

    /* ==========================================================================
       SCROLL-LINKED THEME CHANGE (Disabled: Always Burgundy Dark Theme)
       ========================================================================== */

    /* ==========================================================================
       INTERSECTION OBSERVER (SCROLL REVEALS)
       ========================================================================== */
    const revealElements = document.querySelectorAll('.reveal, .reveal-text, .reveal-delay, .hero-ctas');
    
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.05,
            rootMargin: '0px 0px -30px 0px'
        });
        
        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    } else {
        revealElements.forEach(element => {
            element.classList.add('active');
        });
    }

    // Trigger hero text animations immediately on load
    setTimeout(() => {
        const heroTitle = document.querySelector('.hero-title');
        const heroSubtitle = document.querySelector('.hero-subtitle');
        const heroCtas = document.querySelector('.hero-ctas');
        
        if (heroTitle) heroTitle.classList.add('active');
        if (heroSubtitle) heroSubtitle.classList.add('active');
        if (heroCtas) heroCtas.classList.add('active');
    }, 150);

    /* ==========================================================================
       SERVICES / CAPABILITIES ACCORDIONS
       ========================================================================== */
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach((header, index) => {
        const item = header.parentElement;
        const content = header.nextElementSibling;
        
        // Open the first accordion item by default on desktop view
        if (index === 0 && window.innerWidth > 768) {
            item.classList.add('active');
            content.style.maxHeight = content.scrollHeight + 'px';
            header.setAttribute('aria-expanded', 'true');
        }

        header.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            
            // Close all items
            document.querySelectorAll('.accordion-item').forEach(otherItem => {
                otherItem.classList.remove('active');
                otherItem.querySelector('.accordion-content').style.maxHeight = null;
                otherItem.querySelector('.accordion-header').setAttribute('aria-expanded', 'false');
            });
            
            // If the clicked item was not active, expand its height dynamically
            if (!isActive) {
                item.classList.add('active');
                content.style.maxHeight = `${content.scrollHeight}px`;
                header.setAttribute('aria-expanded', 'true');
            }
        });
    });

    // Re-adjust accordion scroll heights on window resize
    window.addEventListener('resize', () => {
        document.querySelectorAll('.accordion-item.active').forEach(activeItem => {
            const content = activeItem.querySelector('.accordion-content');
            content.style.maxHeight = `${content.scrollHeight}px`;
        });
    });

    /* ==========================================================================
       HIGHLIGHTS SLIDER CAROUSEL
       ========================================================================== */
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.slider-dots .dot');
    const prevBtn = document.getElementById('slidePrev');
    const nextBtn = document.getElementById('slideNext');
    let currentSlide = 0;
    let sliderInterval;

    if (slides.length > 0) {
        const showSlide = (index) => {
            let nextIndex = index;
            if (index >= slides.length) nextIndex = 0;
            if (index < 0) nextIndex = slides.length - 1;

            slides.forEach((slide, i) => {
                slide.classList.remove('active');
                if (dots[i]) dots[i].classList.remove('active');
            });

            slides[nextIndex].classList.add('active');
            if (dots[nextIndex]) dots[nextIndex].classList.add('active');
            currentSlide = nextIndex;
        };

        const nextSlide = () => showSlide(currentSlide + 1);
        const prevSlide = () => showSlide(currentSlide - 1);

        if (nextBtn) nextBtn.addEventListener('click', () => {
            nextSlide();
            resetTimer();
        });
        
        if (prevBtn) prevBtn.addEventListener('click', () => {
            prevSlide();
            resetTimer();
        });

        dots.forEach(dot => {
            dot.addEventListener('click', (e) => {
                const index = parseInt(e.target.getAttribute('data-index'), 10);
                showSlide(index);
                resetTimer();
            });
        });

        const startTimer = () => {
            sliderInterval = setInterval(nextSlide, 7500); // cycle slide quote every 7.5s
        };

        const resetTimer = () => {
            clearInterval(sliderInterval);
            startTimer();
        };

        startTimer();
    }

    /* ==========================================================================
       CONTACT FORM SUBMISSION (MOCKED)
       ========================================================================== */
    const contactForm = document.getElementById('contactForm');
    const formFeedback = document.getElementById('formFeedback');
    const submitBtn = document.getElementById('formSubmitBtn');

    if (contactForm && formFeedback && submitBtn) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            submitBtn.disabled = true;
            submitBtn.style.opacity = '0.7';
            formFeedback.textContent = 'Transmitting request details...';
            formFeedback.className = 'form-feedback';
            formFeedback.style.color = '#F4F1EA';

            setTimeout(() => {
                const nameVal = document.getElementById('formName').value;
                
                formFeedback.textContent = `Thank you, ${nameVal}! Your message has been sent successfully. I will get back to you shortly.`;
                formFeedback.className = 'form-feedback success';
                formFeedback.style.color = '#4CAF50';
                
                contactForm.reset();
                submitBtn.disabled = false;
                submitBtn.style.opacity = '1';
                
                setTimeout(() => {
                    formFeedback.textContent = '';
                }, 8500);
                
            }, 1800);
        });
    }
});
