const API_BASE = '/api';

function showAlert(message, type = 'error') {
    const container = document.getElementById('alert-container');
    if (!container) return;
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    container.appendChild(alert);
    
    setTimeout(() => {
        alert.remove();
    }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    
    if (loginForm) {
        // Redirect if already logged in
        if (sessionStorage.getItem('currentUser')) {
            window.location.href = '/dashboard.html';
        }

        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            try {
                const response = await fetch(`${API_BASE}/auth/login`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email, password })
                });
                
                if (response.ok) {
                    const user = await response.json();
                    sessionStorage.setItem('currentUser', JSON.stringify(user));
                    window.location.href = '/dashboard.html';
                } else {
                    const error = await response.text();
                    showAlert(error);
                }
            } catch (err) {
                showAlert('An error occurred during login. Please try again.');
            }
        });
    }
});

function logout() {
    sessionStorage.removeItem('currentUser');
    window.location.href = '/login.html';
}

function getCurrentUser() {
    const userStr = sessionStorage.getItem('currentUser');
    if (!userStr) {
        window.location.href = '/login.html';
        return null;
    }
    return JSON.parse(userStr);
}
