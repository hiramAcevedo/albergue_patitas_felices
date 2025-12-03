/**
 * Patitas Felices - Sistema de Gestión para Refugio Animal
 * JavaScript para la galería de animales
 */

// Estado de la galería
let animalesData = [];
let filteredAnimales = [];

// ============================================
// CARGA DE ANIMALES
// ============================================

/**
 * Carga todos los animales disponibles
 */
async function loadAnimales(filters = {}) {
    const grid = document.getElementById('animalesGrid');
    const emptyState = document.getElementById('emptyState');
    const contador = document.getElementById('contadorAnimales');
    
    // Mostrar loader
    grid.innerHTML = '<div class="loader"><div class="spinner"></div><p class="loader-text">Cargando animales...</p></div>';
    emptyState?.classList.add('d-none');
    
    try {
        const result = await apiRequest('animales-disponibles', 'GET', filters);
        
        if (result.success && result.data) {
            animalesData = result.data;
            filteredAnimales = [...animalesData];
            
            // Aplicar ordenamiento
            applySort();
            
            renderAnimales();
        } else {
            grid.innerHTML = '<p class="text-center text-danger">No se pudieron cargar los animales.</p>';
        }
    } catch (error) {
        console.error('Error:', error);
        grid.innerHTML = '<p class="text-center text-danger">Error al cargar los datos.</p>';
    }
}

/**
 * Renderiza los animales en el grid
 */
function renderAnimales() {
    const grid = document.getElementById('animalesGrid');
    const emptyState = document.getElementById('emptyState');
    const contador = document.getElementById('contadorAnimales');
    
    if (filteredAnimales.length === 0) {
        grid.innerHTML = '';
        emptyState?.classList.remove('d-none');
        contador.textContent = '0';
        return;
    }
    
    emptyState?.classList.add('d-none');
    contador.textContent = filteredAnimales.length;
    
    grid.innerHTML = filteredAnimales.map(animal => createAnimalCard(animal)).join('');
    
    // Animar entrada de cards
    grid.querySelectorAll('.animal-card').forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        setTimeout(() => {
            card.style.transition = 'all 0.4s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 50);
    });
}

// ============================================
// FILTROS
// ============================================

/**
 * Aplica los filtros seleccionados
 */
function applyFilters() {
    const especie = document.getElementById('filterEspecie').value;
    const tamanio = document.getElementById('filterTamanio').value;
    const sexo = document.getElementById('filterSexo').value;
    
    filteredAnimales = animalesData.filter(animal => {
        let matches = true;
        
        if (especie && animal.especie !== especie) {
            matches = false;
        }
        
        if (tamanio && animal.tamanio !== tamanio) {
            matches = false;
        }
        
        if (sexo && animal.sexo !== sexo) {
            matches = false;
        }
        
        return matches;
    });
    
    applySort();
    renderAnimales();
}

/**
 * Limpia los filtros
 */
function limpiarFiltros() {
    document.getElementById('filterEspecie').value = '';
    document.getElementById('filterTamanio').value = '';
    document.getElementById('filterSexo').value = '';
    document.getElementById('ordenar').value = 'recientes';
    
    filteredAnimales = [...animalesData];
    applySort();
    renderAnimales();
}

/**
 * Aplica el ordenamiento seleccionado
 */
function applySort() {
    const orden = document.getElementById('ordenar').value;
    
    switch (orden) {
        case 'nombre':
            filteredAnimales.sort((a, b) => a.nombre.localeCompare(b.nombre));
            break;
        case 'edad':
            filteredAnimales.sort((a, b) => {
                // Ordenar por edad estimada (aproximado)
                const edadA = parseEdad(a.edad_estimada);
                const edadB = parseEdad(b.edad_estimada);
                return edadA - edadB;
            });
            break;
        case 'recientes':
        default:
            filteredAnimales.sort((a, b) => new Date(b.fecha_ingreso) - new Date(a.fecha_ingreso));
            break;
    }
}

/**
 * Convierte la edad estimada a un número para ordenar
 */
function parseEdad(edadStr) {
    if (!edadStr) return 999;
    
    const lower = edadStr.toLowerCase();
    
    if (lower.includes('mes')) {
        const meses = parseInt(edadStr) || 1;
        return meses / 12;
    }
    
    if (lower.includes('año')) {
        return parseInt(edadStr) || 1;
    }
    
    if (lower.includes('senior')) {
        return 10;
    }
    
    return 999;
}

// ============================================
// EVENT LISTENERS
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Cargar animales al iniciar
    loadAnimales();
    
    // Botón filtrar
    document.getElementById('btnFiltrar')?.addEventListener('click', applyFilters);
    
    // Botón limpiar
    document.getElementById('btnLimpiar')?.addEventListener('click', limpiarFiltros);
    
    // Cambio en ordenamiento
    document.getElementById('ordenar')?.addEventListener('change', () => {
        applySort();
        renderAnimales();
    });
    
    // Filtrar al presionar Enter en los selects
    document.querySelectorAll('.filter-select').forEach(select => {
        select.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                applyFilters();
            }
        });
    });
    
    // Verificar si viene un parámetro de especie en la URL
    const urlParams = new URLSearchParams(window.location.search);
    const especieParam = urlParams.get('especie');
    
    if (especieParam) {
        document.getElementById('filterEspecie').value = especieParam;
        // Los filtros se aplicarán después de cargar los datos
        setTimeout(() => {
            applyFilters();
        }, 1000);
    }
});

