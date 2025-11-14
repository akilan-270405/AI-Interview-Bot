// Sample credentials for each role
const sampleCredentials = {
    student: { username: 'student01', password: 'student123' },
    staff: { username: 'staff01', password: 'staff123' },
    admin: { username: 'admin01', password: 'admin123' }
};

// Dashboard URLs for each role
const dashboardUrls = {
    student: 'student.html',
    staff: 'staff.html', 
    admin: 'admin.html'
};

// Global variables
let selectedRole = null;
let isLoading = false;

/**
 * Initialize the application
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('AI Interview System Login Page Loaded');
    
    // Add event listeners
    const loginForm = document.getElementById('login-form');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    
    // Clear form when inputs are manually changed
    usernameInput.addEventListener('input', clearRoleSelection);
    passwordInput.addEventListener('input', clearRoleSelection);
});

/**
 * Select a role and auto-fill credentials
 * @param {string} role - The selected role (student, staff, admin)
 */
function selectRole(role) {
    console.log(`Role selected: ${role}`);
    
    // Clear previous selection
    clearRoleSelection();
    
    // Set new selection
    selectedRole = role;
    
    // Update UI
    updateRoleButtons(role);
    
    // Auto-fill credentials
    const credentials = sampleCredentials[role];
    if (credentials) {
        document.getElementById('username').value = credentials.username;
        document.getElementById('password').value = credentials.password;
    }
    
    // Show credentials display
    document.getElementById('credentials-display').style.display = 'block';
    
    // Enable login button
    document.getElementById('login-btn').disabled = false;
    
    // Clear any error messages
    hideError();
}

/**
 * Clear role selection and reset form
 */
function clearRoleSelection() {
    selectedRole = null;
    updateRoleButtons(null);
    document.getElementById('credentials-display').style.display = 'none';
    document.getElementById('login-btn').disabled = true;
    hideError();
}

/**
 * Update role button visual states
 * @param {string} selectedRole - The currently selected role
 */
function updateRoleButtons(selectedRole) {
    const roleButtons = document.querySelectorAll('.role-btn');
    
    roleButtons.forEach(button => {
        const role = button.dataset.role;
        button.classList.remove('selected', 'student', 'staff', 'admin');
        
        if (role === selectedRole) {
            button.classList.add('selected', role);
        }
    });
}

/**
 * Handle login form submission
 * @param {Event} event - The form submit event
 */
function handleLogin(event) {
    event.preventDefault();
    
    if (isLoading) return;
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();
    
    // Validate inputs
    if (!username || !password) {
        showError('Username and password are required');
        return;
    }
    
    if (!selectedRole) {
        showError('Please select a role first');
        return;
    }
    
    // Start loading
    setLoading(true);
    
    // Simulate API call delay
    setTimeout(() => {
        validateCredentials(username, password);
    }, 1000);
}

/**
 * Validate user credentials
 * @param {string} username - The entered username
 * @param {string} password - The entered password
 */
function validateCredentials(username, password) {
    let isValidCredentials = false;
    let userRole = null;
    
    // Check against sample credentials
    for (const [role, credentials] of Object.entries(sampleCredentials)) {
        if (username === credentials.username && password === credentials.password) {
            isValidCredentials = true;
            userRole = role;
            break;
        }
    }
    
    if (!isValidCredentials) {
        showError('Invalid username or password. Please check your credentials.');
        setLoading(false);
        return;
    }
    
    // Store user session (simulate)
    storeUserSession(userRole, username);
    
    // Redirect to appropriate dashboard
    redirectToDashboard(userRole);
}

/**
 * Store user session data
 * @param {string} role - The user's role
 * @param {string} username - The username
 */
function storeUserSession(role, username) {
    // In a real application, this would be handled by the server
    const sessionData = {
        role: role,
        username: username,
        loginTime: new Date().toISOString(),
        token: `${role}-demo-token-${Date.now()}`
    };
    
    // Store in localStorage for demo purposes
    localStorage.setItem('userSession', JSON.stringify(sessionData));
    localStorage.setItem('userRole', role);
    localStorage.setItem('username', username);
    
    console.log('User session stored:', sessionData);
}

/**
 * Redirect to the appropriate dashboard
 * @param {string} role - The user's role
 */
function redirectToDashboard(role) {
    const dashboardUrl = dashboardUrls[role];
    
    if (dashboardUrl) {
        console.log(`Redirecting to ${role} dashboard: ${dashboardUrl}`);
        
        // Show success message briefly before redirect
        showSuccess(`Welcome! Redirecting to ${role} dashboard...`);
        
        setTimeout(() => {
            window.location.href = dashboardUrl;
        }, 1500);
    } else {
        showError('Invalid role. Cannot redirect to dashboard.');
        setLoading(false);
    }
}

/**
 * Direct access to dashboard (bypass login)
 * @param {string} role - The role to access
 */
function directAccess(role) {
    console.log(`Direct access to ${role} dashboard`);
    
    // Store session data
    const credentials = sampleCredentials[role];
    storeUserSession(role, credentials.username);
    
    // Redirect immediately
    redirectToDashboard(role);
}

/**
 * Set loading state
 * @param {boolean} loading - Whether the form is in loading state
 */
function setLoading(loading) {
    isLoading = loading;
    const loginBtn = document.getElementById('login-btn');
    const btnText = document.getElementById('btn-text');
    
    if (loading) {
        loginBtn.disabled = true;
        btnText.innerHTML = '<span class="loading"></span> Signing in...';
    } else {
        loginBtn.disabled = !selectedRole;
        btnText.textContent = 'Sign In';
    }
}

/**
 * Show error message
 * @param {string} message - The error message to display
 */
function showError(message) {
    const errorDiv = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');
    
    errorText.textContent = message;
    errorDiv.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        hideError();
    }, 5000);
    
    console.error('Login error:', message);
}

/**
 * Hide error message
 */
function hideError() {
    document.getElementById('error-message').style.display = 'none';
}

/**
 * Show success message
 * @param {string} message - The success message to display
 */
function showSuccess(message) {
    // Create temporary success message
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #10b981;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 1000;
        font-weight: 500;
    `;
    successDiv.textContent = message;
    
    document.body.appendChild(successDiv);
    
    // Remove after 3 seconds
    setTimeout(() => {
        if (successDiv.parentNode) {
            successDiv.parentNode.removeChild(successDiv);
        }
    }, 3000);
    
    console.log('Success:', message);
}

/**
 * Utility function to check if user is already logged in
 */
function checkExistingSession() {
    const sessionData = localStorage.getItem('userSession');
    if (sessionData) {
        try {
            const session = JSON.parse(sessionData);
            const role = session.role;
            
            // Check if session is still valid (demo: 24 hours)
            const loginTime = new Date(session.loginTime);
            const now = new Date();
            const hoursDiff = (now - loginTime) / (1000 * 60 * 60);
            
            if (hoursDiff < 24) {
                console.log('Existing valid session found, redirecting...');
                redirectToDashboard(role);
                return true;
            } else {
                // Clear expired session
                localStorage.removeItem('userSession');
                localStorage.removeItem('userRole');
                localStorage.removeItem('username');
            }
        } catch (error) {
            console.error('Error parsing session data:', error);
            localStorage.removeItem('userSession');
        }
    }
    return false;
}

// Check for existing session on page load
document.addEventListener('DOMContentLoaded', function() {
    checkExistingSession();
});

// Add keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // Enter key on role buttons
    if (event.key === 'Enter' && event.target.classList.contains('role-btn')) {
        event.target.click();
    }
    
    // Escape key to clear selection
    if (event.key === 'Escape') {
        clearRoleSelection();
    }
});

// Add some helpful console messages
console.log('🎯 AI Interview System Login Page');
console.log('📝 Sample Credentials:');
console.log('   Student: student01 / student123');
console.log('   Staff: staff01 / staff123');
console.log('   Admin: admin01 / admin123');
console.log('💡 Tip: Click a role button to auto-fill credentials');
