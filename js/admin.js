/**
 * Patitas Felices - Sistema de Gestión para Refugio Animal
 * JavaScript para el panel de administración
 */

// Variables globales
let animalesTable = null;
let currentSection = 'dashboard';
let solicitudesData = [];

// ============================================
// INICIALIZACIÓN
// ============================================

$(document).ready(function() {
    // Verificar autenticación
    if (!checkAuth()) return;
    
    // Inicializar componentes
    initSidebar();
    initDialogs();
    initDataTable();
    loadDashboardStats();
    loadSolicitudes();
    
    // Navegación por secciones
    $('.sidebar-link[data-section]').on('click', function(e) {
        e.preventDefault();
        const section = $(this).data('section');
        showSection(section);
    });
    
    // Botón nuevo animal
    $('#btnNuevoAnimal').on('click', openCreateAnimalDialog);
    
    // Tabs de solicitudes
    $('.nav-tab').on('click', function() {
        const tab = $(this).data('tab');
        filterSolicitudes(tab);
        $('.nav-tab').removeClass('active');
        $(this).addClass('active');
    });
});

// ============================================
// SIDEBAR
// ============================================

function initSidebar() {
    const sidebar = $('#sidebar');
    const overlay = $('#sidebarOverlay');
    const toggle = $('#sidebarToggle');
    
    toggle.on('click', function() {
        sidebar.toggleClass('active');
        overlay.toggleClass('active');
    });
    
    overlay.on('click', function() {
        sidebar.removeClass('active');
        overlay.removeClass('active');
    });
}

// ============================================
// NAVEGACIÓN POR SECCIONES
// ============================================

function showSection(section) {
    currentSection = section;
    
    // Actualizar título
    const titles = {
        'dashboard': 'Dashboard',
        'animales': 'Gestión de Animales',
        'solicitudes': 'Gestión de Solicitudes'
    };
    $('#pageTitle').text(titles[section] || 'Dashboard');
    
    // Actualizar navegación activa
    $('.sidebar-link').removeClass('active');
    $(`.sidebar-link[data-section="${section}"]`).addClass('active');
    
    // Mostrar/ocultar secciones
    $('.page-section').hide();
    $(`#section-${section}`).fadeIn(300);
    
    // Recargar datos según la sección
    if (section === 'animales' && animalesTable) {
        animalesTable.ajax.reload();
    } else if (section === 'solicitudes') {
        loadSolicitudes();
    } else if (section === 'dashboard') {
        loadDashboardStats();
    }
    
    // Cerrar sidebar en móvil
    $('#sidebar').removeClass('active');
    $('#sidebarOverlay').removeClass('active');
}

// ============================================
// DASHBOARD STATS
// ============================================

async function loadDashboardStats() {
    try {
        const result = await adminApiRequest('dashboard-stats');
        
        if (result.success && result.data) {
            const stats = result.data;
            
            // Actualizar cards de estadísticas
            $('#statTotal').text(stats.total_animales);
            $('#statPendientes').text(stats.solicitudes_pendientes);
            $('#badgePendientes').text(stats.solicitudes_pendientes);
            
            if (stats.solicitudes_pendientes > 0) {
                $('#notificationBadge').show().text(stats.solicitudes_pendientes);
            } else {
                $('#notificationBadge').hide();
            }
            
            // Calcular disponibles y adoptados por estatus
            let disponibles = 0;
            let adoptados = 0;
            
            stats.por_estatus.forEach(item => {
                if (item.estatus === 'Disponible') disponibles = item.total;
                if (item.estatus === 'Adoptado') adoptados = item.total;
            });
            
            $('#statDisponibles').text(disponibles);
            $('#statAdoptados').text(adoptados);
            
            // Grid de especies
            const especiesGrid = $('#especiesGrid');
            especiesGrid.empty();
            
            const iconos = {
                'Perro': '🐕',
                'Gato': '🐈',
                'Conejo': '🐰',
                'Ave': '🐦',
                'Otro': '🐹'
            };
            
            stats.por_especie.forEach(item => {
                especiesGrid.append(`
                    <div class="stat-card">
                        <div class="stat-card-icon primary" style="font-size: 1.5rem;">${iconos[item.especie] || '🐾'}</div>
                        <div class="stat-card-info">
                            <div class="stat-card-value">${item.total}</div>
                            <div class="stat-card-label">${item.especie}s</div>
                        </div>
                    </div>
                `);
            });
        }
    } catch (error) {
        console.error('Error al cargar stats:', error);
    }
}

// ============================================
// DATATABLE DE ANIMALES
// ============================================

function initDataTable() {
    animalesTable = $('#tablaAnimales').DataTable({
        processing: true,
        serverSide: true,
        responsive: true,
        ajax: {
            url: '../php/admin-api.php?action=list',
            type: 'GET',
            beforeSend: function(xhr) {
                const token = getToken();
                if (token) {
                    xhr.setRequestHeader('Authorization', 'Bearer ' + token);
                }
            },
            error: function(xhr, error, thrown) {
                console.error('Error DataTables:', error);
                showToast('error', 'Error', 'No se pudieron cargar los datos');
            }
        },
        columns: [
            { 
                data: 'id', 
                width: '50px',
                className: 'dt-center'
            },
            { 
                data: 'foto_url',
                width: '60px',
                orderable: false,
                searchable: false,
                render: function(data, type, row) {
                    const imageUrl = getTableImageUrl(data, row.especie);
                    return `<img src="${imageUrl}" alt="${row.nombre}" class="table-img">`;
                }
            },
            { 
                data: 'nombre',
                className: 'editable',
                render: function(data, type, row) {
                    return `<strong>${data}</strong>`;
                }
            },
            { 
                data: 'especie',
                className: 'editable'
            },
            { 
                data: 'raza',
                className: 'editable'
            },
            { 
                data: 'edad_estimada',
                className: 'editable'
            },
            { 
                data: 'sexo',
                className: 'editable'
            },
            { 
                data: 'tamanio',
                className: 'editable'
            },
            { 
                data: 'estatus',
                render: function(data) {
                    const statusClass = data.toLowerCase().replace(' ', '-');
                    return `<span class="status-badge ${statusClass}">${data}</span>`;
                }
            },
            {
                data: null,
                orderable: false,
                searchable: false,
                render: function(data, type, row) {
                    return `
                        <div class="health-icons">
                            <span class="health-icon ${row.vacunado == 1 ? 'active' : 'inactive'}" title="Vacunado">V</span>
                            <span class="health-icon ${row.esterilizado == 1 ? 'active' : 'inactive'}" title="Esterilizado">E</span>
                            <span class="health-icon ${row.desparasitado == 1 ? 'active' : 'inactive'}" title="Desparasitado">D</span>
                        </div>
                    `;
                }
            },
            { 
                data: 'fecha_ingreso',
                render: function(data) {
                    return formatDateShort(data);
                }
            },
            {
                data: null,
                orderable: false,
                searchable: false,
                render: function(data, type, row) {
                    return `
                        <div class="table-actions">
                            <button class="btn-action edit" onclick="openEditAnimalDialog(${row.id})" title="Editar">✏️</button>
                            <button class="btn-action delete" onclick="confirmDeleteAnimal(${row.id}, '${row.nombre}')" title="Eliminar">🗑️</button>
                        </div>
                    `;
                }
            }
        ],
        language: {
            processing: "Procesando...",
            search: "Buscar:",
            lengthMenu: "Mostrar _MENU_ registros",
            info: "Mostrando _START_ a _END_ de _TOTAL_ registros",
            infoEmpty: "Mostrando 0 a 0 de 0 registros",
            infoFiltered: "(filtrado de _MAX_ registros totales)",
            loadingRecords: "Cargando...",
            zeroRecords: "No se encontraron resultados",
            emptyTable: "No hay datos disponibles",
            paginate: {
                first: "Primero",
                previous: "Anterior",
                next: "Siguiente",
                last: "Último"
            }
        },
        order: [[0, 'asc']],
        pageLength: 10,
        lengthMenu: [[10, 25, 50, -1], [10, 25, 50, "Todos"]]
    });
    
    // Edición inline al hacer clic en celdas editables
    $('#tablaAnimales tbody').on('click', 'td.editable', function() {
        const cell = animalesTable.cell(this);
        const columnIndex = cell.index().column;
        const row = animalesTable.row($(this).closest('tr'));
        const data = row.data();
        
        // Mapeo de columnas a campos
        const fieldMap = {
            2: 'nombre',
            3: 'especie',
            4: 'raza',
            5: 'edad_estimada',
            6: 'sexo',
            7: 'tamanio'
        };
        
        const field = fieldMap[columnIndex];
        if (!field) return;
        
        startInlineEdit(this, data.id, field, cell.data());
    });
}

/**
 * Inicia la edición inline de una celda
 */
function startInlineEdit(td, id, field, currentValue) {
    const $td = $(td);
    
    // Evitar doble edición
    if ($td.hasClass('editing')) return;
    
    $td.addClass('editing');
    
    let inputHtml;
    
    // Crear input según el tipo de campo
    if (field === 'especie') {
        inputHtml = `
            <select class="inline-edit-input">
                <option value="Perro" ${currentValue === 'Perro' ? 'selected' : ''}>Perro</option>
                <option value="Gato" ${currentValue === 'Gato' ? 'selected' : ''}>Gato</option>
                <option value="Conejo" ${currentValue === 'Conejo' ? 'selected' : ''}>Conejo</option>
                <option value="Ave" ${currentValue === 'Ave' ? 'selected' : ''}>Ave</option>
                <option value="Otro" ${currentValue === 'Otro' ? 'selected' : ''}>Otro</option>
            </select>
        `;
    } else if (field === 'sexo') {
        inputHtml = `
            <select class="inline-edit-input">
                <option value="Macho" ${currentValue === 'Macho' ? 'selected' : ''}>Macho</option>
                <option value="Hembra" ${currentValue === 'Hembra' ? 'selected' : ''}>Hembra</option>
            </select>
        `;
    } else if (field === 'tamanio') {
        inputHtml = `
            <select class="inline-edit-input">
                <option value="Pequeño" ${currentValue === 'Pequeño' ? 'selected' : ''}>Pequeño</option>
                <option value="Mediano" ${currentValue === 'Mediano' ? 'selected' : ''}>Mediano</option>
                <option value="Grande" ${currentValue === 'Grande' ? 'selected' : ''}>Grande</option>
            </select>
        `;
    } else {
        inputHtml = `<input type="text" class="inline-edit-input" value="${currentValue || ''}">`;
    }
    
    $td.html(inputHtml);
    const $input = $td.find('.inline-edit-input');
    $input.focus().select();
    
    // Guardar al perder foco o presionar Enter
    $input.on('blur keypress', async function(e) {
        if (e.type === 'keypress' && e.which !== 13) return;
        
        const newValue = $(this).val();
        
        // Si no cambió, restaurar
        if (newValue === currentValue) {
            $td.removeClass('editing').html(field === 'nombre' ? `<strong>${currentValue}</strong>` : currentValue);
            return;
        }
        
        // Guardar cambio
        try {
            const result = await adminApiRequest('update-field', 'POST', {
                id: id,
                field: field,
                value: newValue
            });
            
            if (result.success) {
                showToast('success', 'Guardado', `${field} actualizado correctamente`);
                animalesTable.ajax.reload(null, false);
            } else {
                showToast('error', 'Error', result.message || 'No se pudo guardar');
                $td.removeClass('editing').html(field === 'nombre' ? `<strong>${currentValue}</strong>` : currentValue);
            }
        } catch (error) {
            showToast('error', 'Error', 'Error de conexión');
            $td.removeClass('editing').html(field === 'nombre' ? `<strong>${currentValue}</strong>` : currentValue);
        }
    });
    
    // Cancelar con Escape
    $input.on('keydown', function(e) {
        if (e.which === 27) {
            $td.removeClass('editing').html(field === 'nombre' ? `<strong>${currentValue}</strong>` : currentValue);
        }
    });
}

/**
 * Obtiene URL de imagen para la tabla
 */
function getTableImageUrl(fotoUrl, especie) {
    if (fotoUrl && fotoUrl !== 'default-pet.png') {
        return `../img/animales/${fotoUrl}`;
    }
    
    const unsplashImages = {
        'Perro': 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=100&h=100&fit=crop',
        'Gato': 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=100&h=100&fit=crop',
        'Conejo': 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=100&h=100&fit=crop',
        'Ave': 'https://images.unsplash.com/photo-1522926193341-e9ffd686c60f?w=100&h=100&fit=crop',
        'Otro': 'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=100&h=100&fit=crop'
    };
    
    return unsplashImages[especie] || unsplashImages['Otro'];
}

function formatDateShort(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ============================================
// DIALOGS JQUERY UI
// ============================================

function initDialogs() {
    // Dialog para crear/editar animal
    $('#dialogAnimal').dialog({
        autoOpen: false,
        modal: true,
        width: 700,
        maxHeight: $(window).height() - 100,
        buttons: {
            "Guardar": function() {
                saveAnimal();
            },
            "Cancelar": function() {
                $(this).dialog('close');
            }
        },
        open: function() {
            $(this).css('max-height', $(window).height() - 200);
        }
    });
    
    // Dialog para ver/editar solicitud
    $('#dialogSolicitud').dialog({
        autoOpen: false,
        modal: true,
        width: 600,
        buttons: {
            "Guardar Cambios": function() {
                updateSolicitudStatus();
            },
            "Cerrar": function() {
                $(this).dialog('close');
            }
        }
    });
    
    // Dialog para convertir reporte a animal
    $('#dialogReporteAnimal').dialog({
        autoOpen: false,
        modal: true,
        width: 600,
        buttons: {
            "Registrar Animal": function() {
                saveReporteAsAnimal();
            },
            "Cancelar": function() {
                $(this).dialog('close');
            }
        }
    });
    
    // Dialog de confirmación de eliminación
    $('#dialogConfirmDelete').dialog({
        autoOpen: false,
        modal: true,
        width: 450,
        buttons: {
            "Eliminar": {
                text: "Eliminar",
                class: "btn btn-danger",
                click: function() {
                    deleteAnimal();
                }
            },
            "Cancelar": function() {
                $(this).dialog('close');
            }
        }
    });
}

// ============================================
// CRUD DE ANIMALES
// ============================================

let currentAnimalId = null;

function openCreateAnimalDialog() {
    currentAnimalId = null;
    $('#dialogAnimal').dialog('option', 'title', 'Nuevo Animal');
    $('#formAnimal')[0].reset();
    
    // Establecer fecha de hoy por defecto
    const today = new Date().toISOString().split('T')[0];
    $('#animalFechaIngreso').val(today);
    
    $('#dialogAnimal').dialog('open');
}

async function openEditAnimalDialog(id) {
    currentAnimalId = id;
    $('#dialogAnimal').dialog('option', 'title', 'Editar Animal');
    
    try {
        const result = await adminApiRequest('get', 'GET', { id: id });
        
        if (result.success && result.data) {
            const animal = result.data;
            
            $('#animalId').val(animal.id);
            $('#animalNombre').val(animal.nombre);
            $('#animalEspecie').val(animal.especie);
            $('#animalRaza').val(animal.raza);
            $('#animalColor').val(animal.color);
            $('#animalEdad').val(animal.edad_estimada);
            $('#animalSexo').val(animal.sexo);
            $('#animalTamanio').val(animal.tamanio);
            $('#animalPeso').val(animal.peso);
            $('#animalFechaIngreso').val(animal.fecha_ingreso);
            $('#animalEstatus').val(animal.estatus);
            $('#animalPersonalidad').val(animal.personalidad);
            $('#animalDescripcion').val(animal.descripcion);
            $('#animalVacunado').prop('checked', animal.vacunado == 1);
            $('#animalEsterilizado').prop('checked', animal.esterilizado == 1);
            $('#animalDesparasitado').prop('checked', animal.desparasitado == 1);
            $('#animalFotoUrl').val(animal.foto_url);
            $('#animalNotasMedicas').val(animal.notas_medicas);
            
            $('#dialogAnimal').dialog('open');
        } else {
            showToast('error', 'Error', 'No se pudo cargar el animal');
        }
    } catch (error) {
        showToast('error', 'Error', 'Error de conexión');
    }
}

async function saveAnimal() {
    const form = $('#formAnimal');
    
    // Validar campos requeridos
    if (!form[0].checkValidity()) {
        form[0].reportValidity();
        return;
    }
    
    const data = {
        nombre: $('#animalNombre').val(),
        especie: $('#animalEspecie').val(),
        raza: $('#animalRaza').val() || 'Mestizo',
        color: $('#animalColor').val(),
        edad_estimada: $('#animalEdad').val(),
        sexo: $('#animalSexo').val(),
        tamanio: $('#animalTamanio').val(),
        peso: $('#animalPeso').val() || 0,
        fecha_ingreso: $('#animalFechaIngreso').val(),
        estatus: $('#animalEstatus').val(),
        personalidad: $('#animalPersonalidad').val(),
        descripcion: $('#animalDescripcion').val(),
        vacunado: $('#animalVacunado').is(':checked') ? 1 : 0,
        esterilizado: $('#animalEsterilizado').is(':checked') ? 1 : 0,
        desparasitado: $('#animalDesparasitado').is(':checked') ? 1 : 0,
        foto_url: $('#animalFotoUrl').val() || 'default-pet.png',
        notas_medicas: $('#animalNotasMedicas').val()
    };
    
    try {
        let result;
        
        if (currentAnimalId) {
            data.id = currentAnimalId;
            result = await adminApiRequest('update', 'POST', data);
        } else {
            result = await adminApiRequest('create', 'POST', data);
        }
        
        if (result.success) {
            showToast('success', 'Éxito', currentAnimalId ? 'Animal actualizado correctamente' : 'Animal registrado correctamente');
            $('#dialogAnimal').dialog('close');
            animalesTable.ajax.reload();
            loadDashboardStats();
        } else {
            showToast('error', 'Error', result.message || 'No se pudo guardar');
        }
    } catch (error) {
        showToast('error', 'Error', 'Error de conexión');
    }
}

let deleteAnimalId = null;

function confirmDeleteAnimal(id, nombre) {
    deleteAnimalId = id;
    $('#deleteAnimalName').text(nombre);
    $('#dialogConfirmDelete').dialog('open');
}

async function deleteAnimal() {
    if (!deleteAnimalId) return;
    
    try {
        const result = await adminApiRequest('delete', 'POST', { id: deleteAnimalId });
        
        if (result.success) {
            showToast('success', 'Eliminado', result.message);
            $('#dialogConfirmDelete').dialog('close');
            
            // Animar la fila antes de eliminarla
            const row = animalesTable.row($(`button[onclick*="confirmDeleteAnimal(${deleteAnimalId}"]`).closest('tr'));
            $(row.node()).addClass('removing-row');
            
            setTimeout(() => {
                animalesTable.ajax.reload();
                loadDashboardStats();
            }, 500);
        } else {
            showToast('error', 'Error', result.message || 'No se pudo eliminar');
        }
    } catch (error) {
        showToast('error', 'Error', 'Error de conexión');
    }
    
    deleteAnimalId = null;
}

// ============================================
// SOLICITUDES
// ============================================

async function loadSolicitudes() {
    try {
        const result = await adminApiRequest('solicitudes');
        
        if (result.success && result.data) {
            solicitudesData = result.data;
            
            // Actualizar contadores
            const total = solicitudesData.length;
            const adopciones = solicitudesData.filter(s => s.tipo === 'Adopcion').length;
            const reportes = solicitudesData.filter(s => s.tipo === 'Reporte').length;
            const pendientes = solicitudesData.filter(s => s.estatus === 'Pendiente').length;
            
            $('#tabTodas').text(total);
            $('#tabAdopciones').text(adopciones);
            $('#tabReportes').text(reportes);
            $('#tabPendientes').text(pendientes);
            
            renderSolicitudes(solicitudesData);
        }
    } catch (error) {
        console.error('Error al cargar solicitudes:', error);
    }
}

function filterSolicitudes(filter) {
    let filtered = solicitudesData;
    
    if (filter === 'adopcion') {
        filtered = solicitudesData.filter(s => s.tipo === 'Adopcion');
    } else if (filter === 'reporte') {
        filtered = solicitudesData.filter(s => s.tipo === 'Reporte');
    } else if (filter === 'pendiente') {
        filtered = solicitudesData.filter(s => s.estatus === 'Pendiente');
    }
    
    renderSolicitudes(filtered);
}

function renderSolicitudes(solicitudes) {
    const grid = $('#solicitudesGrid');
    const empty = $('#solicitudesEmpty');
    
    if (solicitudes.length === 0) {
        grid.hide();
        empty.show();
        return;
    }
    
    empty.hide();
    grid.show().empty();
    
    solicitudes.forEach(sol => {
        const tipoClass = sol.tipo.toLowerCase();
        const tipoIcon = sol.tipo === 'Adopcion' ? '🏠' : '📢';
        const statusClass = sol.estatus.toLowerCase().replace(' ', '-');
        
        let animalInfo = '';
        if (sol.animal_id && sol.animal_nombre) {
            const imgUrl = getTableImageUrl('default-pet.png', 'Perro');
            animalInfo = `
                <div class="solicitud-animal">
                    <img src="${imgUrl}" alt="${sol.animal_nombre}" class="solicitud-animal-img">
                    <span class="solicitud-animal-name">${sol.animal_nombre}</span>
                </div>
            `;
        }
        
        const card = `
            <div class="solicitud-card" data-id="${sol.id}">
                <div class="solicitud-header">
                    <div class="solicitud-tipo ${tipoClass}">
                        <div class="solicitud-tipo-icon">${tipoIcon}</div>
                        <span>${sol.tipo}</span>
                    </div>
                    <span class="status-badge ${statusClass}">${sol.estatus}</span>
                </div>
                <div class="solicitud-body">
                    ${animalInfo}
                    <div class="solicitud-info">
                        <div class="solicitud-info-item">
                            <i>👤</i>
                            <span>${sol.nombre_solicitante}</span>
                        </div>
                        <div class="solicitud-info-item">
                            <i>📞</i>
                            <span>${sol.telefono}</span>
                        </div>
                        <div class="solicitud-info-item">
                            <i>✉️</i>
                            <span>${sol.email}</span>
                        </div>
                        ${sol.direccion ? `
                        <div class="solicitud-info-item">
                            <i>📍</i>
                            <span>${sol.direccion}</span>
                        </div>
                        ` : ''}
                    </div>
                    <div class="solicitud-mensaje">
                        ${sol.mensaje}
                    </div>
                </div>
                <div class="solicitud-footer">
                    <span class="solicitud-fecha">${formatDateShort(sol.fecha_solicitud)}</span>
                    <div class="solicitud-actions">
                        <button class="btn-action edit" onclick="openSolicitudDialog(${sol.id})" title="Ver/Editar">👁️</button>
                        ${sol.tipo === 'Reporte' && sol.estatus !== 'Aprobada' ? `
                        <button class="btn-action view" onclick="openConvertReporteDialog(${sol.id})" title="Registrar como animal">➕</button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
        
        grid.append(card);
    });
}

function openSolicitudDialog(id) {
    const sol = solicitudesData.find(s => s.id === id);
    if (!sol) return;
    
    const tipoIcon = sol.tipo === 'Adopcion' ? '🏠' : '📢';
    
    let detailHtml = `
        <div style="margin-bottom: 1rem;">
            <strong>${tipoIcon} ${sol.tipo}</strong>
            ${sol.animal_nombre ? ` - ${sol.animal_nombre}` : ''}
        </div>
        <div class="solicitud-info">
            <div class="solicitud-info-item">
                <i>👤</i>
                <span><strong>Solicitante:</strong> ${sol.nombre_solicitante}</span>
            </div>
            <div class="solicitud-info-item">
                <i>📞</i>
                <span><strong>Teléfono:</strong> ${sol.telefono}</span>
            </div>
            <div class="solicitud-info-item">
                <i>✉️</i>
                <span><strong>Email:</strong> ${sol.email}</span>
            </div>
            ${sol.direccion ? `
            <div class="solicitud-info-item">
                <i>📍</i>
                <span><strong>Dirección:</strong> ${sol.direccion}</span>
            </div>
            ` : ''}
        </div>
        <div style="margin-top: 1rem;">
            <strong>Mensaje:</strong>
            <p style="background: var(--gray-100); padding: 1rem; border-radius: 8px; margin-top: 0.5rem;">
                ${sol.mensaje}
            </p>
        </div>
    `;
    
    $('#solicitudDetalle').html(detailHtml);
    $('#solicitudId').val(sol.id);
    $('#solicitudEstatus').val(sol.estatus);
    $('#solicitudNotas').val(sol.notas_admin || '');
    
    $('#dialogSolicitud').dialog('option', 'title', `Solicitud #${sol.id}`);
    $('#dialogSolicitud').dialog('open');
}

async function updateSolicitudStatus() {
    const id = $('#solicitudId').val();
    const estatus = $('#solicitudEstatus').val();
    const notas = $('#solicitudNotas').val();
    
    try {
        const result = await adminApiRequest('solicitud-update', 'POST', {
            id: id,
            estatus: estatus,
            notas_admin: notas
        });
        
        if (result.success) {
            showToast('success', 'Actualizado', 'Solicitud actualizada correctamente');
            $('#dialogSolicitud').dialog('close');
            loadSolicitudes();
            loadDashboardStats();
        } else {
            showToast('error', 'Error', result.message || 'No se pudo actualizar');
        }
    } catch (error) {
        showToast('error', 'Error', 'Error de conexión');
    }
}

function openConvertReporteDialog(id) {
    const sol = solicitudesData.find(s => s.id === id);
    if (!sol) return;
    
    $('#reporteSolicitudId').val(id);
    $('#formReporteAnimal')[0].reset();
    
    $('#dialogReporteAnimal').dialog('open');
}

async function saveReporteAsAnimal() {
    const form = $('#formReporteAnimal');
    
    if (!form[0].checkValidity()) {
        form[0].reportValidity();
        return;
    }
    
    const data = {
        solicitud_id: $('#reporteSolicitudId').val(),
        nombre: $('#reporteNombre').val(),
        especie: $('#reporteEspecie').val(),
        raza: 'Mestizo',
        edad_estimada: $('#reporteEdad').val(),
        sexo: $('#reporteSexo').val(),
        tamanio: $('#reporteTamanio').val(),
        color: $('#reporteColor').val(),
        notas_medicas: $('#reporteNotas').val()
    };
    
    try {
        const result = await adminApiRequest('solicitud-to-animal', 'POST', data);
        
        if (result.success) {
            showToast('success', 'Éxito', 'Animal registrado correctamente');
            $('#dialogReporteAnimal').dialog('close');
            loadSolicitudes();
            loadDashboardStats();
            animalesTable.ajax.reload();
        } else {
            showToast('error', 'Error', result.message || 'No se pudo registrar');
        }
    } catch (error) {
        showToast('error', 'Error', 'Error de conexión');
    }
}

// ============================================
// TOAST NOTIFICATIONS
// ============================================

function showToast(type, title, message) {
    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠️',
        info: 'ℹ️'
    };
    
    const toast = $(`
        <div class="toast ${type}">
            <span class="toast-icon">${icons[type]}</span>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close" onclick="$(this).parent().remove()">×</button>
        </div>
    `);
    
    $('#toastContainer').append(toast);
    
    // Auto-remove después de 5 segundos
    setTimeout(() => {
        toast.fadeOut(300, function() {
            $(this).remove();
        });
    }, 5000);
}

