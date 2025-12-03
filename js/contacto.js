/**
 * Patitas Felices - Sistema de Gestión para Refugio Animal
 * JavaScript para la página de contacto
 */

// ============================================
// TABS
// ============================================

/**
 * Cambia entre los formularios de adopción y reporte
 */
function switchTab(tabName) {
    // Actualizar tabs activos
    document.querySelectorAll('.form-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.tab === tabName) {
            tab.classList.add('active');
        }
    });
    
    // Mostrar/ocultar formularios
    const formAdopcion = document.getElementById('formAdopcion');
    const formReporte = document.getElementById('formReporte');
    
    if (tabName === 'adopcion') {
        formAdopcion.style.display = 'block';
        formReporte.style.display = 'none';
    } else {
        formAdopcion.style.display = 'none';
        formReporte.style.display = 'block';
    }
    
    // Ocultar alertas
    hideAlerts();
}

// ============================================
// CARGAR ANIMALES DISPONIBLES
// ============================================

/**
 * Carga la lista de animales disponibles para el select de adopción
 */
async function loadAnimalesDisponibles() {
    const select = document.getElementById('selectAnimal');
    if (!select) return;
    
    try {
        const result = await apiRequest('animales-disponibles');
        
        if (result.success && result.data) {
            const animales = result.data;
            
            // Agrupar por especie
            const grupos = {};
            animales.forEach(animal => {
                if (!grupos[animal.especie]) {
                    grupos[animal.especie] = [];
                }
                grupos[animal.especie].push(animal);
            });
            
            // Generar opciones agrupadas
            let optionsHTML = '<option value="">Selecciona un animal</option>';
            
            Object.keys(grupos).sort().forEach(especie => {
                optionsHTML += `<optgroup label="${getEspecieIcon(especie)} ${especie}s">`;
                grupos[especie].forEach(animal => {
                    const selected = animal.id == preselectedAnimalId ? 'selected' : '';
                    optionsHTML += `<option value="${animal.id}" ${selected}>${animal.nombre} - ${animal.raza} (${animal.edad_estimada})</option>`;
                });
                optionsHTML += '</optgroup>';
            });
            
            select.innerHTML = optionsHTML;
        }
    } catch (error) {
        console.error('Error al cargar animales:', error);
    }
}

// Variable para preseleccionar animal
let preselectedAnimalId = null;

// ============================================
// VALIDACIÓN
// ============================================

/**
 * Valida un email
 */
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

/**
 * Valida un teléfono (al menos 10 dígitos)
 */
function isValidPhone(phone) {
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 10;
}

/**
 * Valida un formulario
 */
function validateForm(formData, tipo) {
    const errors = [];
    
    if (tipo === 'adopcion' && !formData.animal_id) {
        errors.push('Debes seleccionar un animal');
    }
    
    if (!formData.nombre_solicitante || formData.nombre_solicitante.length < 3) {
        errors.push('El nombre debe tener al menos 3 caracteres');
    }
    
    if (!isValidPhone(formData.telefono)) {
        errors.push('El teléfono debe tener al menos 10 dígitos');
    }
    
    if (!isValidEmail(formData.email)) {
        errors.push('El correo electrónico no es válido');
    }
    
    if (tipo === 'reporte' && !formData.direccion) {
        errors.push('La ubicación del animal es requerida');
    }
    
    if (!formData.mensaje || formData.mensaje.length < 20) {
        errors.push('El mensaje debe tener al menos 20 caracteres');
    }
    
    return errors;
}

// ============================================
// ENVÍO DE FORMULARIOS
// ============================================

/**
 * Envía el formulario de adopción
 */
async function submitAdopcion(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = {
        animal_id: form.animal_id.value,
        nombre_solicitante: form.nombre_solicitante.value.trim(),
        telefono: form.telefono.value.trim(),
        email: form.email.value.trim(),
        direccion: form.direccion.value.trim(),
        mensaje: form.mensaje.value.trim()
    };
    
    // Validar
    const errors = validateForm(formData, 'adopcion');
    if (errors.length > 0) {
        showError(errors.join('<br>'));
        return;
    }
    
    // Deshabilitar botón
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" style="width: 20px; height: 20px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 1s linear infinite; display: inline-block;"></span> Enviando...';
    
    try {
        const result = await apiRequest('solicitud-adopcion', 'POST', formData);
        
        if (result.success) {
            showSuccess(result.message);
            form.reset();
        } else {
            showError(result.message || 'Error al enviar la solicitud');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('Error de conexión. Intenta de nuevo más tarde.');
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalText;
    }
}

/**
 * Envía el formulario de reporte
 */
async function submitReporte(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = {
        nombre_solicitante: form.nombre_solicitante.value.trim(),
        telefono: form.telefono.value.trim(),
        email: form.email.value.trim(),
        direccion: form.direccion.value.trim(),
        mensaje: form.mensaje.value.trim()
    };
    
    // Validar
    const errors = validateForm(formData, 'reporte');
    if (errors.length > 0) {
        showError(errors.join('<br>'));
        return;
    }
    
    // Deshabilitar botón
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" style="width: 20px; height: 20px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 1s linear infinite; display: inline-block;"></span> Enviando...';
    
    try {
        const result = await apiRequest('reporte-animal', 'POST', formData);
        
        if (result.success) {
            showSuccess(result.message);
            form.reset();
        } else {
            showError(result.message || 'Error al enviar el reporte');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('Error de conexión. Intenta de nuevo más tarde.');
    } finally {
        btn.disabled = false;
        btn.innerHTML = originalText;
    }
}

// ============================================
// ALERTAS
// ============================================

/**
 * Muestra alerta de éxito
 */
function showSuccess(message) {
    hideAlerts();
    const alert = document.getElementById('alertSuccess');
    document.getElementById('alertMessage').innerHTML = message;
    alert.classList.remove('d-none');
    alert.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/**
 * Muestra alerta de error
 */
function showError(message) {
    hideAlerts();
    const alert = document.getElementById('alertError');
    document.getElementById('alertErrorMessage').innerHTML = message;
    alert.classList.remove('d-none');
    alert.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/**
 * Oculta todas las alertas
 */
function hideAlerts() {
    document.getElementById('alertSuccess')?.classList.add('d-none');
    document.getElementById('alertError')?.classList.add('d-none');
}

// ============================================
// INICIALIZACIÓN
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Event listeners para tabs
    document.querySelectorAll('.form-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            switchTab(tab.dataset.tab);
        });
    });
    
    // Verificar si viene un parámetro de animal en la URL
    const urlParams = new URLSearchParams(window.location.search);
    const animalId = urlParams.get('animal');
    
    if (animalId) {
        preselectedAnimalId = animalId;
        switchTab('adopcion');
    }
    
    // Cargar animales disponibles
    loadAnimalesDisponibles();
    
    // Event listeners para formularios
    document.getElementById('formAdopcion')?.addEventListener('submit', submitAdopcion);
    document.getElementById('formReporte')?.addEventListener('submit', submitReporte);
    
    // Limpiar alertas al escribir
    document.querySelectorAll('.form-control').forEach(input => {
        input.addEventListener('input', hideAlerts);
    });
});

// CSS para spinner inline
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        to { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);

