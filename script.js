// --- CRITICAL FIX: Defer script execution until everything is fully loaded ---
window.addEventListener('load', function() {
    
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


    // --- AUTH: Minimal client-side gate using SHA-256 + localStorage ---
    const AUTH_STORAGE_KEY = 'heuc_auth_session_v1';
    const AUTH_HASH = '4f4a5329be365f9ceeb1ae2ec68e78013a4e7e19cf8ab27660b7d44ed68876f9'; // sha256('hope2025')

    const overlay = document.getElementById('auth-overlay');
    const authForm = document.getElementById('auth-form');
    const accessInput = document.getElementById('access-code');
    const toggleVisibilityBtn = document.getElementById('toggle-visibility');
    const authError = document.getElementById('auth-error');
    const logoutButton = document.getElementById('logoutButton');

    function setOverlayVisible(visible) {
        if (!overlay) return;
        overlay.setAttribute('aria-hidden', String(!visible));
        overlay.classList.toggle('visible', visible);
        document.body.style.overflow = visible ? 'hidden' : '';
    }

    function isAuthed() {
        try {
            return window.localStorage.getItem(AUTH_STORAGE_KEY) === AUTH_HASH;
        } catch (_) {
            return false;
        }
    }

    async function sha256Hex(input) {
        const encoder = new TextEncoder();
        const data = encoder.encode(input);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const byteArray = Array.from(new Uint8Array(hashBuffer));
        return byteArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    function afterAuth() {
        setOverlayVisible(false);
        if (logoutButton) logoutButton.style.display = 'inline-block';
        // Refresh ScrollTrigger after content is re-enabled
        ScrollTrigger.refresh();
    }

    // Gate on load
    if (!isAuthed()) {
        setOverlayVisible(true);
        if (logoutButton) logoutButton.style.display = 'none';
        // Focus input after a tick for smoother transition
        setTimeout(() => accessInput && accessInput.focus(), 150);
    } else {
        afterAuth();
    }

    // Form submit -> verify hash
    if (authForm) {
        authForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            authError.textContent = '';
            const code = accessInput.value.trim();
            if (!code) return;
            try {
                const hex = await sha256Hex(code);
                if (hex === AUTH_HASH) {
                    try { window.localStorage.setItem(AUTH_STORAGE_KEY, AUTH_HASH); } catch (_) {}
                    afterAuth();
                } else {
                    authError.textContent = 'Invalid access code. Please try again.';
                    accessInput.focus();
                    accessInput.select();
                }
            } catch (err) {
                authError.textContent = 'Unable to verify code on this browser.';
            }
        });
    }

    if (toggleVisibilityBtn && accessInput) {
        toggleVisibilityBtn.addEventListener('click', () => {
            const isPassword = accessInput.getAttribute('type') === 'password';
            accessInput.setAttribute('type', isPassword ? 'text' : 'password');
            toggleVisibilityBtn.innerHTML = isPassword ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
            toggleVisibilityBtn.setAttribute('aria-label', isPassword ? 'Hide access code' : 'Show access code');
            accessInput.focus();
        });
    }

    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            try { window.localStorage.removeItem(AUTH_STORAGE_KEY); } catch (_) {}
            setOverlayVisible(true);
            logoutButton.style.display = 'none';
            if (accessInput) {
                accessInput.value = '';
                setTimeout(() => accessInput.focus(), 150);
            }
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

    // Initialize to the home page on load (after auth gate decides visibility)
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