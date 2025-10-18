// --- CRITICAL FIX: Defer script execution until everything is fully loaded ---
window.addEventListener('load', function() {
    
    // Check authentication status for dashboard
    checkDashboardAuth();
    
    function checkDashboardAuth() {
        // Only check auth if we're on dashboard page
        if (window.location.pathname.includes('dashboard.html')) {
            const session = getSession();
            if (!session) {
                window.location.href = 'index.html';
                return;
            }
            showWelcomeMessage(session);
        }
    }
    
    function getSession() {
        let session = sessionStorage.getItem('huc_session');
        if (!session) {
            session = localStorage.getItem('huc_session');
        }
        
        if (session) {
            try {
                return JSON.parse(session);
            } catch (e) {
                clearSession();
                return null;
            }
        }
        return null;
    }
    
    function showWelcomeMessage(session) {
        const subtitle = document.querySelector('.hero-subtitle');
        if (subtitle && session) {
            subtitle.textContent = `Welcome back, ${session.username}! Developing Leadership for a World of Hope`;
        }
    }
    
    function clearSession() {
        sessionStorage.removeItem('huc_session');
        localStorage.removeItem('huc_session');
    }
    
    // Make logout function globally available
    window.logout = function() {
        clearSession();
        
        // Animate logout if GSAP is available
        gsap.to('body', {
            opacity: 0,
            duration: 0.5,
            ease: 'power2.out',
            onComplete: () => {
                window.location.href = 'index.html';
            }
        });
    };{
    
    gsap.registerPlugin(ScrollTrigger);

    // Initial check: ensure all triggers are set up correctly on load
    ScrollTrigger.refresh();


    // --- 1. Custom Cursor Logic ---
    const cursorDot = document.querySelector(".cursor-dot");
    const cursorOutline = document.querySelector(".cursor-outline");
    
    if (cursorDot && cursorOutline) {
        window.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;
            gsap.to(cursorDot, { left: clientX, top: clientY, duration: 0.1, ease: 'power2.out' });
            gsap.to(cursorOutline, { left: clientX, top: clientY, duration: 0.4, ease: 'power2.out' });
        });
    }


    // --- 2. Advanced: Multi-Page Routing Simulation ---
    const appContainer = document.getElementById('app-container');
    const pages = document.querySelectorAll('[data-page]');

    function showPage(pageId) {
        pages.forEach(page => page.classList.add('hidden-page'));
        
        const targetPage = document.querySelector(`[data-page="${pageId}"]`);
        if (targetPage) {
            targetPage.classList.remove('hidden-page');
            
            window.scrollTo(0, 0);
            ScrollTrigger.refresh(); // Re-check triggers after page change
            
            if (pageId === 'home') {
                gsap.fromTo(".gsap-hero-fade", 
                    { opacity: 0, y: 50 }, 
                    { opacity: 1, y: 0, duration: 1.5, delay: 0.2, ease: "power4.out" }
                );
            }
        }
    }

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            const route = this.getAttribute('data-route');
            if (route) {
                e.preventDefault();
                showPage(route);
            }
        });
    });

    // Initialize to the home page on load
    showPage('home');


    // --- 3. Royalty Animations (GSAP ScrollTrigger) ---
    function initializeScrollAnimations() {
        document.querySelectorAll('.gsap-scroll-fade').forEach(element => {
            const delay = parseFloat(element.getAttribute('data-delay')) || 0;
            
            gsap.fromTo(element, 
                { 
                    opacity: 0, 
                    y: 30, 
                    scale: 0.98 
                },
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 1,
                    delay: delay,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: element,
                        start: "top 88%", 
                        toggleActions: "play none none none",
                        containerAnimation: appContainer
                    }
                }
            );
        });
    }
    initializeScrollAnimations();


    // b) Parallax Effect on Campus Images
    document.querySelectorAll('.campus-parallax').forEach(image => {
        gsap.fromTo(image,
            { y: -30, scale: 1.0 },
            {
                y: 30, 
                scale: 1.05, 
                ease: "none",
                scrollTrigger: {
                    trigger: image.closest('.image-box'),
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 1 
                }
            }
        );
    });


    // --- 4. Counting Number Logic ---
    const counterElements = document.querySelectorAll('.stat-number');

    counterElements.forEach(element => {
        const target = parseInt(element.getAttribute('data-target'));
        const isPercentage = element.textContent.includes('%');
        
        ScrollTrigger.create({
            trigger: element,
            start: "top bottom", 
            once: true, 
            onEnter: () => {
                gsap.to(element, {
                    innerText: target, 
                    duration: 2.5,
                    snap: { innerText: 1 }, 
                    ease: "power1.out",
                    onUpdate: () => {
                        let value = Math.floor(element.innerText);
                        element.textContent = isPercentage ? value + '%' : value.toLocaleString();
                    }
                });
            }
        });
    });


    // --- 5. Advanced: Vanilla Tilt Initialization (3D Effect) ---
    VanillaTilt.init(document.querySelectorAll(".tilt-element"), {
        max: 5,
        speed: 400,
        glare: true,
        "max-glare": 0.1,
    });


    // --- 6. Advanced: Infinite Logo Scroller (GSAP Loop) ---
    const logoTrack = document.querySelector('.logo-track');
    const logoImages = logoTrack.querySelectorAll('img');

    if (logoImages.length > 0) {
        logoTrack.innerHTML += logoTrack.innerHTML;
        
        const totalWidth = logoTrack.scrollWidth / 2;
        
        gsap.to(logoTrack, {
            x: -totalWidth,
            duration: 40, 
            ease: "none",
            repeat: -1, 
            overwrite: true
        });
    }

}); // <-- End of window.addEventListener('load')