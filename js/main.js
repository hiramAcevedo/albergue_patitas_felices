/**
 * Patitas Felices - Sistema de Gestión para Refugio Animal
 * JavaScript principal para páginas públicas
 */

// Configuración de la API
const API_URL = 'php/api.php';

// ============================================
// UTILIDADES
// ============================================

/**
 * Realiza peticiones AJAX a la API
 */
async function apiRequest(action, method = 'GET', data = null) {
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    let url = `${API_URL}?action=${action}`;

    if (method === 'POST' && data) {
        options.body = JSON.stringify(data);
    } else if (method === 'GET' && data) {
        const params = new URLSearchParams(data);
        url += '&' + params.toString();
    }

    try {
        const response = await fetch(url, options);
        const result = await response.json();
        return result;
    } catch (error) {
        console.error('Error en la petición:', error);
        return { success: false, message: 'Error de conexión' };
    }
}

/**
 * Formatea una fecha a formato legible
 */
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('es-MX', options);
}

/**
 * Obtiene el ícono de la especie
 */
function getEspecieIcon(especie) {
    const icons = {
        'Perro': '🐕',
        'Gato': '🐈',
        'Conejo': '🐰',
        'Ave': '🐦',
        'Otro': '🐹'
    };
    return icons[especie] || '🐾';
}

/**
 * Genera una URL de imagen placeholder para animales
 */
function getAnimalImageUrl(fotoUrl, especie) {
    // Si tiene foto personalizada
    if (fotoUrl && fotoUrl !== 'default-pet.png') {
        return `img/animales/${fotoUrl}`;
    }
    
    // Imágenes de Unsplash por especie
    const unsplashImages = {
        'Perro': 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=300&fit=crop',
        'Gato': 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&h=300&fit=crop',
        'Conejo': 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=400&h=300&fit=crop',
        'Ave': 'https://images.unsplash.com/photo-1522926193341-e9ffd686c60f?w=400&h=300&fit=crop',
        'Otro': 'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=400&h=300&fit=crop'
    };
    
    return unsplashImages[especie] || unsplashImages['Otro'];
}

/**
 * Crea el HTML de una card de animal
 */
function createAnimalCard(animal) {
    const sexIcon = animal.sexo === 'Macho' ? '♂️' : '♀️';
    const especieClass = animal.especie.toLowerCase();
    const imageUrl = getAnimalImageUrl(animal.foto_url, animal.especie);
    
    return `
        <div class="animal-card" data-id="${animal.id}">
            <div class="animal-card-image">
                <img src="${imageUrl}" alt="${animal.nombre}" loading="lazy">
                <span class="animal-card-badge ${especieClass}">${animal.especie}</span>
                <div class="animal-card-favorite" onclick="event.stopPropagation(); toggleFavorite(${animal.id})">
                    ❤️
                </div>
            </div>
            <div class="animal-card-content">
                <div class="animal-card-header">
                    <h3 class="animal-card-name">${animal.nombre}</h3>
                    <span class="animal-card-sex">${sexIcon}</span>
                </div>
                <div class="animal-card-info">
                    <span class="animal-card-tag">${animal.edad_estimada}</span>
                    <span class="animal-card-tag">${animal.tamanio}</span>
                    ${animal.raza !== 'Mestizo' ? `<span class="animal-card-tag">${animal.raza}</span>` : ''}
                </div>
                <p class="animal-card-personality">${animal.personalidad || animal.descripcion || 'Un compañero ideal esperando por ti.'}</p>
                <div class="animal-card-health">
                    <span class="health-badge ${animal.vacunado == 1 ? 'active' : ''}">Vacunado</span>
                    <span class="health-badge ${animal.esterilizado == 1 ? 'active' : ''}">Esterilizado</span>
                    <span class="health-badge ${animal.desparasitado == 1 ? 'active' : ''}">Desparasitado</span>
                </div>
            </div>
            <div class="animal-card-footer">
                <span class="animal-card-date">Ingreso: ${formatDate(animal.fecha_ingreso)}</span>
                <button class="animal-card-btn" onclick="openAnimalModal(${animal.id})">
                    Ver más →
                </button>
            </div>
        </div>
    `;
}

// ============================================
// MODAL DE ANIMAL
// ============================================

let currentAnimalId = null;

/**
 * Abre el modal con los detalles del animal
 */
async function openAnimalModal(id) {
    currentAnimalId = id;
    const modal = document.getElementById('animalModal');
    const modalBody = document.getElementById('modalAnimalBody');
    const modalTitle = document.getElementById('modalAnimalNombre');
    
    // Mostrar loader
    modalBody.innerHTML = '<div class="loader"><div class="spinner"></div><p class="loader-text">Cargando...</p></div>';
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    try {
        const result = await apiRequest('animal', 'GET', { id: id });
        
        if (result.success && result.data) {
            const animal = result.data;
            modalTitle.textContent = animal.nombre;
            
            const imageUrl = getAnimalImageUrl(animal.foto_url, animal.especie);
            const sexIcon = animal.sexo === 'Macho' ? '♂️' : '♀️';
            
            modalBody.innerHTML = `
                <img src="${imageUrl}" alt="${animal.nombre}" class="animal-modal-image">
                
                <p style="margin-bottom: 1.5rem; color: var(--gray-600);">
                    ${animal.descripcion || 'Un compañero ideal esperando por ti.'}
                </p>
                
                <div class="animal-modal-info">
                    <div class="animal-modal-item">
                        <span class="animal-modal-item-icon">${getEspecieIcon(animal.especie)}</span>
                        <div class="animal-modal-item-content">
                            <span class="animal-modal-item-label">Especie</span>
                            <span class="animal-modal-item-value">${animal.especie}</span>
                        </div>
                    </div>
                    <div class="animal-modal-item">
                        <span class="animal-modal-item-icon">🏷️</span>
                        <div class="animal-modal-item-content">
                            <span class="animal-modal-item-label">Raza</span>
                            <span class="animal-modal-item-value">${animal.raza}</span>
                        </div>
                    </div>
                    <div class="animal-modal-item">
                        <span class="animal-modal-item-icon">${sexIcon}</span>
                        <div class="animal-modal-item-content">
                            <span class="animal-modal-item-label">Sexo</span>
                            <span class="animal-modal-item-value">${animal.sexo}</span>
                        </div>
                    </div>
                    <div class="animal-modal-item">
                        <span class="animal-modal-item-icon">📅</span>
                        <div class="animal-modal-item-content">
                            <span class="animal-modal-item-label">Edad</span>
                            <span class="animal-modal-item-value">${animal.edad_estimada}</span>
                        </div>
                    </div>
                    <div class="animal-modal-item">
                        <span class="animal-modal-item-icon">📏</span>
                        <div class="animal-modal-item-content">
                            <span class="animal-modal-item-label">Tamaño</span>
                            <span class="animal-modal-item-value">${animal.tamanio}</span>
                        </div>
                    </div>
                    <div class="animal-modal-item">
                        <span class="animal-modal-item-icon">⚖️</span>
                        <div class="animal-modal-item-content">
                            <span class="animal-modal-item-label">Peso</span>
                            <span class="animal-modal-item-value">${animal.peso ? animal.peso + ' kg' : 'N/A'}</span>
                        </div>
                    </div>
                    <div class="animal-modal-item">
                        <span class="animal-modal-item-icon">🎨</span>
                        <div class="animal-modal-item-content">
                            <span class="animal-modal-item-label">Color</span>
                            <span class="animal-modal-item-value">${animal.color || 'N/A'}</span>
                        </div>
                    </div>
                    <div class="animal-modal-item">
                        <span class="animal-modal-item-icon">💚</span>
                        <div class="animal-modal-item-content">
                            <span class="animal-modal-item-label">Personalidad</span>
                            <span class="animal-modal-item-value">${animal.personalidad || 'Amigable'}</span>
                        </div>
                    </div>
                </div>
                
                <div style="margin-top: 1.5rem; padding: 1rem; background: var(--gray-100); border-radius: var(--radius-md);">
                    <h4 style="margin-bottom: 0.5rem; font-size: 0.875rem; color: var(--gray-600);">Estado de salud</h4>
                    <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
                        <span style="display: flex; align-items: center; gap: 0.25rem; color: ${animal.vacunado == 1 ? 'var(--success)' : 'var(--gray-400)'}">
                            ${animal.vacunado == 1 ? '✓' : '○'} Vacunado
                        </span>
                        <span style="display: flex; align-items: center; gap: 0.25rem; color: ${animal.esterilizado == 1 ? 'var(--success)' : 'var(--gray-400)'}">
                            ${animal.esterilizado == 1 ? '✓' : '○'} Esterilizado
                        </span>
                        <span style="display: flex; align-items: center; gap: 0.25rem; color: ${animal.desparasitado == 1 ? 'var(--success)' : 'var(--gray-400)'}">
                            ${animal.desparasitado == 1 ? '✓' : '○'} Desparasitado
                        </span>
                    </div>
                </div>
            `;
            
            // Actualizar enlace de adopción
            document.getElementById('modalAdoptarBtn').href = `contacto.html?animal=${animal.id}`;
            
        } else {
            modalBody.innerHTML = '<p class="text-center text-danger">No se pudo cargar la información del animal.</p>';
        }
    } catch (error) {
        console.error('Error:', error);
        modalBody.innerHTML = '<p class="text-center text-danger">Error al cargar los datos.</p>';
    }
}

/**
 * Cierra el modal de animal
 */
function closeAnimalModal() {
    const modal = document.getElementById('animalModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
    currentAnimalId = null;
}

/**
 * Toggle favorito (placeholder - sin backend)
 */
function toggleFavorite(id) {
    console.log('Toggle favorito:', id);
    // Aquí se podría implementar localStorage para guardar favoritos
}

// ============================================
// NAVBAR
// ============================================

/**
 * Inicializa la funcionalidad del navbar
 */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const navbarToggle = document.getElementById('navbarToggle');
    const navbarMenu = document.getElementById('navbarMenu');

    // Toggle menu móvil
    if (navbarToggle) {
        navbarToggle.addEventListener('click', () => {
            navbarToggle.classList.toggle('active');
            navbarMenu.classList.toggle('active');
        });
    }

    // Cerrar menu al hacer click en un enlace
    document.querySelectorAll('.navbar-link').forEach(link => {
        link.addEventListener('click', () => {
            navbarToggle?.classList.remove('active');
            navbarMenu?.classList.remove('active');
        });
    });

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar?.classList.add('scrolled');
        } else {
            navbar?.classList.remove('scrolled');
        }
    });
}

// ============================================
// ESTADÍSTICAS (Página de inicio)
// ============================================

/**
 * Carga las estadísticas del refugio
 */
async function loadEstadisticas() {
    try {
        const result = await apiRequest('estadisticas');
        
        if (result.success && result.data) {
            const data = result.data;
            
            // Hero stats
            animateNumber('statDisponibles', data.disponibles);
            animateNumber('statAdoptados', data.adoptados);
            animateNumber('statEnProceso', data.en_proceso);
            
            // Stats section
            animateNumber('totalAdoptados', data.adoptados);
            animateNumber('totalRescatados', data.disponibles + data.adoptados + data.en_proceso);
            animateNumber('totalDisponibles', data.disponibles);
        }
    } catch (error) {
        console.error('Error al cargar estadísticas:', error);
    }
}

/**
 * Anima un número de 0 al valor final
 */
function animateNumber(elementId, finalValue) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const duration = 1500;
    const start = 0;
    const increment = finalValue / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= finalValue) {
            element.textContent = finalValue;
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, 16);
}

/**
 * Carga los animales destacados (para el index)
 */
async function loadAnimalesDestacados() {
    const container = document.getElementById('animalesDestacados');
    if (!container) return;
    
    try {
        const result = await apiRequest('estadisticas');
        
        if (result.success && result.data && result.data.destacados) {
            const animales = result.data.destacados;
            
            if (animales.length === 0) {
                container.innerHTML = '<p class="text-center text-muted">No hay animales disponibles en este momento.</p>';
                return;
            }
            
            // Agregar clase grid-4 si hay exactamente 4 animales
            if (animales.length === 4) {
                container.classList.add('grid-4');
            }
            
            container.innerHTML = animales.map(animal => createAnimalCard(animal)).join('');
            
            // Animar entrada de cards
            container.querySelectorAll('.animal-card').forEach((card, index) => {
                card.style.opacity = '0';
                card.style.transform = 'translateY(30px)';
                setTimeout(() => {
                    card.style.transition = 'all 0.5s ease';
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, index * 100);
            });
        } else {
            container.innerHTML = '<p class="text-center text-muted">No se pudieron cargar los animales.</p>';
        }
    } catch (error) {
        console.error('Error:', error);
        container.innerHTML = '<p class="text-center text-danger">Error al cargar los datos.</p>';
    }
}

// ============================================
// COMPARTIR
// ============================================

/**
 * Comparte el sitio web
 */
function shareWebsite() {
    if (navigator.share) {
        navigator.share({
            title: 'Patitas Felices - Refugio de Animales',
            text: '¡Ayuda a estos animalitos a encontrar un hogar! Adopta, no compres.',
            url: window.location.origin
        });
    } else {
        // Fallback: copiar URL al portapapeles
        navigator.clipboard.writeText(window.location.origin).then(() => {
            alert('¡Enlace copiado al portapapeles!');
        });
    }
}

// ============================================
// CERRAR MODAL CON ESC
// ============================================

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeAnimalModal();
    }
});

// Cerrar modal al hacer click fuera
document.getElementById('animalModal')?.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
        closeAnimalModal();
    }
});

// ============================================
// INICIALIZACIÓN
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    
    // Cargar estadísticas si estamos en el index
    if (document.getElementById('heroStats')) {
        loadEstadisticas();
        loadAnimalesDestacados();
    }
});

