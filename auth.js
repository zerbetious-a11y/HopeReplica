// === Authentication System ===

// Check if user is already logged in (for login page)
if (window.location.pathname.includes('login.html')) {
    if (sessionStorage.getItem('isAuthenticated') === 'true') {
        window.location.href = 'index.html';
    }
}

// Demo user credentials (in production, this would be handled by a backend)
const DEMO_USERS = [
    { username: 'admin', password: 'password' },
    { username: 'student', password: 'student123' },
    { username: 'faculty', password: 'faculty123' }
];

// DOM Elements
const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const loginButton = document.getElementById('loginButton');
const alertMessage = document.getElementById('alertMessage');
const togglePassword = document.getElementById('togglePassword');
const rememberMeCheckbox = document.getElementById('rememberMe');

// Toggle password visibility
if (togglePassword) {
    togglePassword.addEventListener('click', function() {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        const icon = this.querySelector('i');
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
    });
}

// Show alert message
function showAlert(message, type) {
    if (alertMessage) {
        alertMessage.textContent = message;
        alertMessage.className = `alert-message ${type}`;
        alertMessage.style.display = 'block';
        
        // Auto-hide success message after 3 seconds
        if (type === 'success') {
            setTimeout(() => {
                alertMessage.style.display = 'none';
            }, 3000);
        }
    }
}

// Validate credentials
function validateLogin(username, password) {
    return DEMO_USERS.some(user => 
        user.username === username && user.password === password
    );
}

// Handle form submission
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        
        // Validation
        if (!username || !password) {
            showAlert('Please enter both username and password', 'error');
            return;
        }
        
        // Add loading state
        loginButton.classList.add('loading');
        loginButton.disabled = true;
        
        // Simulate API call with setTimeout (for smooth UX)
        setTimeout(() => {
            if (validateLogin(username, password)) {
                // Success
                showAlert('Login successful! Redirecting...', 'success');
                
                // Store authentication state
                sessionStorage.setItem('isAuthenticated', 'true');
                sessionStorage.setItem('username', username);
                sessionStorage.setItem('loginTime', new Date().toISOString());
                
                // Store in localStorage if "Remember Me" is checked
                if (rememberMeCheckbox && rememberMeCheckbox.checked) {
                    localStorage.setItem('rememberedUser', username);
                }
                
                // Redirect to main page after short delay
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                // Failed login
                showAlert('Invalid username or password', 'error');
                loginButton.classList.remove('loading');
                loginButton.disabled = false;
                
                // Shake animation for error
                loginForm.classList.add('shake');
                setTimeout(() => {
                    loginForm.classList.remove('shake');
                }, 500);
            }
        }, 800); // Simulate network delay
    });
}

// Auto-fill remembered username
if (usernameInput && !usernameInput.value) {
    const rememberedUser = localStorage.getItem('rememberedUser');
    if (rememberedUser) {
        usernameInput.value = rememberedUser;
        if (rememberMeCheckbox) {
            rememberMeCheckbox.checked = true;
        }
    }
}

// Add shake animation style dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
    .shake {
        animation: shake 0.5s;
    }
`;
document.head.appendChild(style);

// === Auth Protection for Main Pages ===
function checkAuth() {
    // Only check auth on non-login pages
    if (!window.location.pathname.includes('login.html')) {
        const isAuthenticated = sessionStorage.getItem('isAuthenticated') === 'true';
        
        if (!isAuthenticated) {
            // Redirect to login if not authenticated
            window.location.href = 'login.html';
            return false;
        }
        return true;
    }
    return true;
}

// Logout function
function logout() {
    sessionStorage.removeItem('isAuthenticated');
    sessionStorage.removeItem('username');
    sessionStorage.removeItem('loginTime');
    window.location.href = 'login.html';
}

// Make logout function globally available
window.logout = logout;

// Initialize auth check
if (!window.location.pathname.includes('login.html')) {
    checkAuth();
}

// Session timeout (30 minutes of inactivity)
let inactivityTimer;
const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes in milliseconds

function resetInactivityTimer() {
    clearTimeout(inactivityTimer);
    if (sessionStorage.getItem('isAuthenticated') === 'true') {
        inactivityTimer = setTimeout(() => {
            alert('Your session has expired due to inactivity. Please log in again.');
            logout();
        }, INACTIVITY_TIMEOUT);
    }
}

// Track user activity
if (!window.location.pathname.includes('login.html')) {
    ['mousedown', 'keypress', 'scroll', 'touchstart'].forEach(event => {
        document.addEventListener(event, resetInactivityTimer, true);
    });
    resetInactivityTimer();
}

// Display current user info (if on main page)
if (!window.location.pathname.includes('login.html')) {
    const username = sessionStorage.getItem('username');
    if (username) {
        console.log(`Logged in as: ${username}`);
    }
}
