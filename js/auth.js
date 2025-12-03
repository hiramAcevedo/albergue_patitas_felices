/**
 * Patitas Felices - Sistema de Gestión para Refugio Animal
 * JavaScript para autenticación
 */

// Configuración
const ADMIN_API_URL = '../php/admin-api.php';
const TOKEN_KEY = 'patitas_auth_token';
const USER_KEY = 'patitas_user_data';

// ============================================
// GESTIÓN DE TOKEN
// ============================================

/**
 * Guarda el token de autenticación
 */
function saveToken(token, userData) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(userData));
}

/**
 * Obtiene el token de autenticación
 */
function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

/**
 * Obtiene los datos del usuario
 */
function getUserData() {
    const data = localStorage.getItem(USER_KEY);
    return data ? JSON.parse(data) : null;
}

/**
 * Elimina el token (logout)
 */
function clearToken() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

/**
 * Verifica si hay una sesión activa
 */
function isAuthenticated() {
    return !!getToken();
}

// ============================================
// PETICIONES API
// ============================================

/**
 * Realiza una petición a la API admin
 */
async function adminApiRequest(action, method = 'GET', data = null, useAuth = true) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    // Agregar token de autorización
    if (useAuth) {
        const token = getToken();
        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }
    }

    let url = `${ADMIN_API_URL}?action=${action}`;

    if (method === 'POST' || method === 'PUT') {
        if (data) {
            options.body = JSON.stringify(data);
        }
    } else if (method === 'GET' && data) {
        const params = new URLSearchParams(data);
        url += '&' + params.toString();
    }

    try {
        const response = await fetch(url, options);
        const result = await response.json();
        
        // Si el token expiró, redirigir al login
        if (response.status === 401) {
            clearToken();
            if (!window.location.pathname.includes('login.html')) {
                window.location.href = 'login.html';
            }
        }
        
        return result;
    } catch (error) {
        console.error('Error en la petición:', error);
        return { success: false, message: 'Error de conexión' };
    }
}

// ============================================
// LOGIN
// ============================================

/**
 * Procesa el formulario de login
 */
async function handleLogin(e) {
    e.preventDefault();
    
    const form = e.target;
    const usuario = form.usuario.value.trim();
    const password = form.password.value;
    
    const loginBtn = document.getElementById('loginBtn');
    const loginBtnText = document.getElementById('loginBtnText');
    const loginSpinner = document.getElementById('loginSpinner');
    const loginError = document.getElementById('loginError');
    
    // Ocultar error anterior
    loginError.style.display = 'none';
    
    // Validar campos
    if (!usuario || !password) {
        showLoginError('Por favor, completa todos los campos');
        return;
    }
    
    // Mostrar loading
    loginBtn.disabled = true;
    loginBtnText.style.display = 'none';
    loginSpinner.style.display = 'block';
    
    try {
        const result = await adminApiRequest('login', 'POST', { usuario, password }, false);
        
        if (result.success && result.data) {
            // Guardar token y datos de usuario
            saveToken(result.data.token, result.data.user);
            
            // Redirigir al dashboard
            window.location.href = 'dashboard.html';
        } else {
            showLoginError(result.message || 'Credenciales inválidas');
        }
    } catch (error) {
        console.error('Error de login:', error);
        showLoginError('Error de conexión. Intenta de nuevo.');
    } finally {
        loginBtn.disabled = false;
        loginBtnText.style.display = 'inline';
        loginSpinner.style.display = 'none';
    }
}

/**
 * Muestra un error de login
 */
function showLoginError(message) {
    const loginError = document.getElementById('loginError');
    const loginErrorText = document.getElementById('loginErrorText');
    
    loginErrorText.textContent = message;
    loginError.style.display = 'flex';
    
    // Efecto shake
    loginError.style.animation = 'none';
    setTimeout(() => {
        loginError.style.animation = 'shake 0.5s ease';
    }, 10);
}

// ============================================
// LOGOUT
// ============================================

/**
 * Cierra la sesión
 */
function logout() {
    clearToken();
    window.location.href = 'login.html';
}

// ============================================
// TOGGLE PASSWORD
// ============================================

function togglePasswordVisibility() {
    const passwordInput = document.getElementById('password');
    const toggleBtn = document.getElementById('togglePassword');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleBtn.textContent = '🙈';
    } else {
        passwordInput.type = 'password';
        toggleBtn.textContent = '👁️';
    }
}

// ============================================
// VERIFICAR AUTENTICACIÓN EN DASHBOARD
// ============================================

function checkAuth() {
    if (!isAuthenticated()) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// ============================================
// INICIALIZACIÓN
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const togglePassword = document.getElementById('togglePassword');
    const btnLogout = document.getElementById('btnLogout');
    
    // Si estamos en la página de login
    if (loginForm) {
        // Si ya está autenticado, ir al dashboard
        if (isAuthenticated()) {
            window.location.href = 'dashboard.html';
            return;
        }
        
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Toggle password visibility
    if (togglePassword) {
        togglePassword.addEventListener('click', togglePasswordVisibility);
    }
    
    // Botón de logout
    if (btnLogout) {
        btnLogout.addEventListener('click', logout);
    }
    
    // Si estamos en el dashboard, verificar autenticación
    if (document.getElementById('section-dashboard')) {
        if (!checkAuth()) return;
        
        // Mostrar nombre de usuario
        const userData = getUserData();
        if (userData) {
            const userName = document.getElementById('userName');
            const userAvatar = document.getElementById('userAvatar');
            
            if (userName) userName.textContent = userData.nombre || userData.usuario;
            if (userAvatar) userAvatar.textContent = (userData.nombre || userData.usuario).charAt(0).toUpperCase();
        }
    }
});

