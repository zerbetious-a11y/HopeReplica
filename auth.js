// Authentication System JavaScript
class AuthSystem {
    constructor() {
        this.init();
        this.setupEventListeners();
        this.initAnimations();
        this.checkAuthStatus();
    }

    init() {
        // Demo credentials for testing
        this.validCredentials = [
            { username: 'admin', password: 'admin123', role: 'admin' },
            { username: 'student', password: 'student123', role: 'student' },
            { username: 'faculty', password: 'faculty123', role: 'faculty' },
            { username: 'demo', password: 'demo123', role: 'demo' }
        ];
    }

    setupEventListeners() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Auto-fill credentials when clicking demo codes
        window.fillCredentials = (username, password) => {
            document.getElementById('username').value = username;
            document.getElementById('password').value = password;
            this.animateInputFocus();
        };

        // Password toggle
        window.togglePassword = () => {
            const passwordInput = document.getElementById('password');
            const toggleIcon = document.getElementById('passwordToggleIcon');
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                toggleIcon.classList.remove('fa-eye');
                toggleIcon.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                toggleIcon.classList.remove('fa-eye-slash');
                toggleIcon.classList.add('fa-eye');
            }
        };

        // Logout function for dashboard
        window.logout = () => {
            this.performLogout();
        };

        // Input focus animations
        const inputs = document.querySelectorAll('.auth-form input');
        inputs.forEach(input => {
            input.addEventListener('focus', () => this.animateInputFocus(input));
            input.addEventListener('blur', () => this.animateInputBlur(input));
        });
    }

    initAnimations() {
        // Initialize GSAP animations
        if (typeof gsap !== 'undefined') {
            // Animate auth card entrance
            gsap.fromTo('.auth-card', 
                { 
                    opacity: 0, 
                    y: 50, 
                    scale: 0.9 
                },
                { 
                    opacity: 1, 
                    y: 0, 
                    scale: 1, 
                    duration: 0.8, 
                    ease: 'power3.out',
                    delay: 0.2
                }
            );

            // Animate floating shapes
            gsap.to('.shape', {
                y: -20,
                duration: 3,
                ease: 'power2.inOut',
                stagger: 0.5,
                repeat: -1,
                yoyo: true
            });

            // Custom cursor for auth page
            this.initCustomCursor();
        }
    }

    initCustomCursor() {
        const cursorDot = document.querySelector('.cursor-dot');
        const cursorOutline = document.querySelector('.cursor-outline');
        
        if (cursorDot && cursorOutline) {
            document.addEventListener('mousemove', (e) => {
                const { clientX, clientY } = e;
                gsap.to(cursorDot, { 
                    left: clientX, 
                    top: clientY, 
                    duration: 0.1, 
                    ease: 'power2.out' 
                });
                gsap.to(cursorOutline, { 
                    left: clientX, 
                    top: clientY, 
                    duration: 0.4, 
                    ease: 'power2.out' 
                });
            });

            // Cursor hover effects
            const interactiveElements = document.querySelectorAll('button, a, input, .demo-item code');
            interactiveElements.forEach(el => {
                el.addEventListener('mouseenter', () => {
                    gsap.to(cursorOutline, { scale: 1.5, duration: 0.3 });
                });
                el.addEventListener('mouseleave', () => {
                    gsap.to(cursorOutline, { scale: 1, duration: 0.3 });
                });
            });
        }
    }

    animateInputFocus(input) {
        if (typeof gsap !== 'undefined' && input) {
            gsap.to(input, { scale: 1.02, duration: 0.2, ease: 'power2.out' });
        }
    }

    animateInputBlur(input) {
        if (typeof gsap !== 'undefined' && input) {
            gsap.to(input, { scale: 1, duration: 0.2, ease: 'power2.out' });
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;
        const submitBtn = document.querySelector('.auth-btn');
        
        // Clear any existing messages
        this.clearMessages();
        
        // Validate inputs
        if (!username || !password) {
            this.showError('Please enter both username and password');
            return;
        }

        // Show loading state
        this.setLoadingState(submitBtn, true);

        try {
            // Simulate API call delay
            await this.delay(1500);
            
            // Check credentials
            const user = this.validateCredentials(username, password);
            
            if (user) {
                // Success
                this.showSuccess('Login successful! Redirecting...');
                
                // Store session
                this.createSession(user, rememberMe);
                
                // Animate success and redirect
                await this.delay(1000);
                this.redirectToDashboard();
            } else {
                // Failed
                this.showError('Invalid username or password. Please try again.');
                this.setLoadingState(submitBtn, false);
                this.shakeForm();
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showError('An error occurred. Please try again.');
            this.setLoadingState(submitBtn, false);
        }
    }

    validateCredentials(username, password) {
        return this.validCredentials.find(
            cred => cred.username === username && cred.password === password
        );
    }

    createSession(user, rememberMe) {
        const sessionData = {
            username: user.username,
            role: user.role,
            loginTime: new Date().toISOString(),
            rememberMe: rememberMe
        };

        // Store in sessionStorage (temporary) or localStorage (persistent)
        if (rememberMe) {
            localStorage.setItem('huc_session', JSON.stringify(sessionData));
        } else {
            sessionStorage.setItem('huc_session', JSON.stringify(sessionData));
        }
    }

    checkAuthStatus() {
        // Check if we're on the dashboard page
        if (window.location.pathname.includes('dashboard.html')) {
            const session = this.getSession();
            if (!session) {
                // Not authenticated, redirect to login
                window.location.href = 'index.html';
                return;
            }
            // User is authenticated, show welcome message
            this.showWelcomeMessage(session);
        }
        
        // Check if we're on login page but already authenticated
        if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
            const session = this.getSession();
            if (session) {
                // Already authenticated, redirect to dashboard
                window.location.href = 'dashboard.html';
                return;
            }
        }
    }

    getSession() {
        // Check both storage types
        let session = sessionStorage.getItem('huc_session');
        if (!session) {
            session = localStorage.getItem('huc_session');
        }
        
        if (session) {
            try {
                return JSON.parse(session);
            } catch (e) {
                console.error('Invalid session data');
                this.clearSession();
                return null;
            }
        }
        return null;
    }

    showWelcomeMessage(session) {
        // Add welcome message to dashboard if element exists
        const header = document.querySelector('.hero-subtitle');
        if (header && session) {
            header.textContent = `Welcome back, ${session.username}! Developing Leadership for a World of Hope`;
        }
    }

    performLogout() {
        // Clear session data
        this.clearSession();
        
        // Show logout animation if GSAP is available
        if (typeof gsap !== 'undefined') {
            gsap.to('body', {
                opacity: 0,
                duration: 0.5,
                ease: 'power2.out',
                onComplete: () => {
                    window.location.href = 'index.html';
                }
            });
        } else {
            window.location.href = 'index.html';
        }
    }

    clearSession() {
        sessionStorage.removeItem('huc_session');
        localStorage.removeItem('huc_session');
    }

    redirectToDashboard() {
        if (typeof gsap !== 'undefined') {
            gsap.to('.auth-container', {
                opacity: 0,
                scale: 0.9,
                duration: 0.5,
                ease: 'power2.in',
                onComplete: () => {
                    window.location.href = 'dashboard.html';
                }
            });
        } else {
            window.location.href = 'dashboard.html';
        }
    }

    setLoadingState(button, loading) {
        if (loading) {
            button.classList.add('loading');
            button.disabled = true;
        } else {
            button.classList.remove('loading');
            button.disabled = false;
        }
    }

    showError(message) {
        this.showMessage(message, 'error');
    }

    showSuccess(message) {
        this.showMessage(message, 'success');
    }

    showMessage(message, type) {
        // Remove existing messages
        this.clearMessages();
        
        // Create message element
        const messageEl = document.createElement('div');
        messageEl.className = `${type}-message show`;
        messageEl.textContent = message;
        
        // Insert before form
        const form = document.getElementById('loginForm');
        form.parentNode.insertBefore(messageEl, form);
        
        // Auto-hide success messages
        if (type === 'success') {
            setTimeout(() => {
                messageEl.classList.remove('show');
                setTimeout(() => messageEl.remove(), 300);
            }, 3000);
        }
    }

    clearMessages() {
        const messages = document.querySelectorAll('.error-message, .success-message');
        messages.forEach(msg => msg.remove());
    }

    shakeForm() {
        const authCard = document.querySelector('.auth-card');
        if (typeof gsap !== 'undefined' && authCard) {
            gsap.to(authCard, {
                x: -10,
                duration: 0.1,
                ease: 'power2.out',
                yoyo: true,
                repeat: 5,
                onComplete: () => {
                    gsap.set(authCard, { x: 0 });
                }
            });
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize authentication system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AuthSystem();
});

// Also initialize when window loads (for GSAP)
window.addEventListener('load', () => {
    // Additional initialization if needed
    console.log('Hope University College Authentication System Loaded');
});