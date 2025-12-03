<?php
/**
 * API Administrativa - Endpoints protegidos con autenticación
 * Patitas Felices - Sistema de Gestión para Refugio Animal
 */

require_once 'config.php';
require_once 'auth.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';
$pdo = getDBConnection();

// Acciones que no requieren autenticación
$publicActions = ['login'];

// Verificar autenticación para acciones protegidas
if (!in_array($action, $publicActions)) {
    $userData = requireAuth();
}

switch ($action) {
    // === AUTENTICACIÓN ===
    case 'login':
        handleLogin($pdo);
        break;
        
    case 'verify-token':
        verifyToken();
        break;
    
    // === CRUD ANIMALES ===
    case 'list':
        listAnimales($pdo);
        break;
        
    case 'get':
        getAnimal($pdo);
        break;
        
    case 'create':
        createAnimal($pdo);
        break;
        
    case 'update':
        updateAnimal($pdo);
        break;
        
    case 'update-field':
        updateAnimalField($pdo);
        break;
        
    case 'delete':
        deleteAnimal($pdo);
        break;
    
    // === SOLICITUDES ===
    case 'solicitudes':
        listSolicitudes($pdo);
        break;
        
    case 'solicitud-update':
        updateSolicitud($pdo);
        break;
        
    case 'solicitud-to-animal':
        convertReportToAnimal($pdo);
        break;
    
    // === ESTADÍSTICAS ADMIN ===
    case 'dashboard-stats':
        getDashboardStats($pdo);
        break;
        
    default:
        jsonResponse([
            'success' => false,
            'message' => 'Acción no válida'
        ], 400);
}

// ============================================
// FUNCIONES DE AUTENTICACIÓN
// ============================================

function handleLogin($pdo) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        jsonResponse(['success' => false, 'message' => 'Método no permitido'], 405);
    }
    
    $data = getRequestData();
    
    if (empty($data['usuario']) || empty($data['password'])) {
        jsonResponse([
            'success' => false,
            'message' => 'Usuario y contraseña son requeridos'
        ], 400);
    }
    
    $admin = authenticateAdmin($data['usuario'], $data['password']);
    
    if (!$admin) {
        jsonResponse([
            'success' => false,
            'message' => 'Credenciales inválidas'
        ], 401);
    }
    
    $token = generateToken($admin['id'], $admin['usuario']);
    
    jsonResponse([
        'success' => true,
        'message' => 'Inicio de sesión exitoso',
        'data' => [
            'token' => $token,
            'user' => $admin,
            'expires_in' => TOKEN_EXPIRY
        ]
    ]);
}

function verifyToken() {
    global $userData;
    jsonResponse([
        'success' => true,
        'message' => 'Token válido',
        'data' => $userData
    ]);
}

// ============================================
// FUNCIONES CRUD ANIMALES
// ============================================

/**
 * Construye la cláusula ORDER BY con ordenamiento secundario inteligente
 */
function buildOrderByClause($column, $dir) {
    $oppositeDir = ($dir === 'ASC') ? 'DESC' : 'ASC';
    
    switch ($column) {
        case 'id':
            // ID: ordenamiento simple
            return "id $dir";
            
        case 'fecha_ingreso':
            // Fecha: ordenamiento simple
            return "fecha_ingreso $dir";
            
        case 'nombre':
            // Nombre: alfabético, secundario por ID
            return "nombre $dir, id ASC";
            
        case 'especie':
            // Especie: alfabético, secundario por nombre, terciario por ID
            return "especie $dir, nombre ASC, id ASC";
            
        case 'raza':
            // Raza: alfabético, secundario por nombre, terciario por ID
            return "raza $dir, nombre ASC, id ASC";
            
        case 'sexo':
            // Sexo: alfabético, secundario por nombre, terciario por ID
            return "sexo $dir, nombre ASC, id ASC";
            
        case 'tamanio':
            // Tamaño: orden lógico (Pequeño < Mediano < Grande), secundario por nombre
            if ($dir === 'ASC') {
                return "FIELD(tamanio, 'Pequeño', 'Mediano', 'Grande'), nombre ASC, id ASC";
            } else {
                return "FIELD(tamanio, 'Grande', 'Mediano', 'Pequeño'), nombre ASC, id ASC";
            }
            
        case 'estatus':
            // Estatus: orden lógico por prioridad, secundario por nombre
            if ($dir === 'ASC') {
                return "FIELD(estatus, 'Disponible', 'En proceso', 'En tratamiento', 'Adoptado', 'Fallecido'), nombre ASC, id ASC";
            } else {
                return "FIELD(estatus, 'Fallecido', 'Adoptado', 'En tratamiento', 'En proceso', 'Disponible'), nombre ASC, id ASC";
            }
            
        case 'edad_estimada':
            // Edad: convertir texto a valor numérico aproximado para ordenar
            // Lógica: "X meses" = X/12, "X años" = X, "Senior" = 10+
            $edadCalc = "CASE 
                WHEN edad_estimada LIKE '%mes%' THEN CAST(REGEXP_SUBSTR(edad_estimada, '[0-9]+') AS DECIMAL) / 12
                WHEN edad_estimada LIKE '%año%' THEN CAST(REGEXP_SUBSTR(edad_estimada, '[0-9]+') AS DECIMAL)
                WHEN edad_estimada LIKE '%Senior%' THEN 15
                ELSE 99
            END";
            return "($edadCalc) $dir, nombre ASC, id ASC";
            
        case 'foto_url':
        case 'salud':
            // Columnas no ordenables, ordenar por ID
            return "id ASC";
            
        default:
            return "id ASC";
    }
}

function listAnimales($pdo) {
    // Parámetros para DataTables
    $draw = isset($_GET['draw']) ? intval($_GET['draw']) : 1;
    $start = isset($_GET['start']) ? intval($_GET['start']) : 0;
    $length = isset($_GET['length']) ? intval($_GET['length']) : 10;
    $search = isset($_GET['search']['value']) ? $_GET['search']['value'] : '';
    
    // Ordenamiento
    $orderColumn = isset($_GET['order'][0]['column']) ? intval($_GET['order'][0]['column']) : 0;
    $orderDir = isset($_GET['order'][0]['dir']) && $_GET['order'][0]['dir'] === 'desc' ? 'DESC' : 'ASC';
    
    // Mapeo de columnas DataTables a campos de BD
    $columns = ['id', 'foto_url', 'nombre', 'especie', 'raza', 'edad_estimada', 'sexo', 'tamanio', 'estatus', 'salud', 'fecha_ingreso'];
    $columnName = isset($columns[$orderColumn]) ? $columns[$orderColumn] : 'id';
    
    // Construir cláusula ORDER BY con ordenamiento secundario inteligente
    $orderByClause = buildOrderByClause($columnName, $orderDir);
    
    // Contar total
    $stmt = $pdo->query("SELECT COUNT(*) FROM animales");
    $totalRecords = $stmt->fetchColumn();
    
    // Construir query con búsqueda
    $sql = "SELECT * FROM animales WHERE 1=1";
    $params = [];
    
    if (!empty($search)) {
        $sql .= " AND (nombre LIKE ? OR especie LIKE ? OR raza LIKE ? OR color LIKE ? OR estatus LIKE ?)";
        $searchTerm = "%$search%";
        $params = array_fill(0, 5, $searchTerm);
    }
    
    // Contar filtrados
    $countSql = str_replace("SELECT *", "SELECT COUNT(*)", $sql);
    $stmt = $pdo->prepare($countSql);
    $stmt->execute($params);
    $filteredRecords = $stmt->fetchColumn();
    
    // Agregar ordenamiento y paginación
    $sql .= " ORDER BY $orderByClause LIMIT $start, $length";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $animales = $stmt->fetchAll();
    
    // Formato DataTables
    jsonResponse([
        'draw' => $draw,
        'recordsTotal' => intval($totalRecords),
        'recordsFiltered' => intval($filteredRecords),
        'data' => $animales
    ]);
}

function getAnimal($pdo) {
    $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
    
    if (!$id) {
        jsonResponse(['success' => false, 'message' => 'ID requerido'], 400);
    }
    
    $stmt = $pdo->prepare("SELECT * FROM animales WHERE id = ?");
    $stmt->execute([$id]);
    $animal = $stmt->fetch();
    
    if (!$animal) {
        jsonResponse(['success' => false, 'message' => 'Animal no encontrado'], 404);
    }
    
    jsonResponse(['success' => true, 'data' => $animal]);
}

function createAnimal($pdo) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        jsonResponse(['success' => false, 'message' => 'Método no permitido'], 405);
    }
    
    $data = getRequestData();
    
    // Validar campos requeridos
    $required = ['nombre', 'especie', 'edad_estimada', 'sexo', 'tamanio', 'fecha_ingreso'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            jsonResponse(['success' => false, 'message' => "El campo '$field' es requerido"], 400);
        }
    }
    
    $sql = "INSERT INTO animales (nombre, especie, raza, edad_estimada, sexo, tamanio, peso, color, 
            descripcion, personalidad, vacunado, esterilizado, desparasitado, fecha_ingreso, 
            estatus, foto_url, notas_medicas) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        sanitize($data['nombre']),
        sanitize($data['especie']),
        sanitize($data['raza'] ?? 'Mestizo'),
        sanitize($data['edad_estimada']),
        sanitize($data['sexo']),
        sanitize($data['tamanio']),
        floatval($data['peso'] ?? 0),
        sanitize($data['color'] ?? ''),
        sanitize($data['descripcion'] ?? ''),
        sanitize($data['personalidad'] ?? ''),
        intval($data['vacunado'] ?? 0),
        intval($data['esterilizado'] ?? 0),
        intval($data['desparasitado'] ?? 0),
        sanitize($data['fecha_ingreso']),
        sanitize($data['estatus'] ?? 'Disponible'),
        sanitize($data['foto_url'] ?? 'default-pet.png'),
        sanitize($data['notas_medicas'] ?? '')
    ]);
    
    $newId = $pdo->lastInsertId();
    
    jsonResponse([
        'success' => true,
        'message' => 'Animal registrado exitosamente',
        'data' => ['id' => $newId]
    ], 201);
}

function updateAnimal($pdo) {
    if ($_SERVER['REQUEST_METHOD'] !== 'PUT' && $_SERVER['REQUEST_METHOD'] !== 'POST') {
        jsonResponse(['success' => false, 'message' => 'Método no permitido'], 405);
    }
    
    $data = getRequestData();
    
    if (empty($data['id'])) {
        jsonResponse(['success' => false, 'message' => 'ID requerido'], 400);
    }
    
    $id = intval($data['id']);
    
    // Verificar que existe
    $stmt = $pdo->prepare("SELECT id FROM animales WHERE id = ?");
    $stmt->execute([$id]);
    if (!$stmt->fetch()) {
        jsonResponse(['success' => false, 'message' => 'Animal no encontrado'], 404);
    }
    
    $sql = "UPDATE animales SET 
            nombre = ?, especie = ?, raza = ?, edad_estimada = ?, sexo = ?, tamanio = ?, 
            peso = ?, color = ?, descripcion = ?, personalidad = ?, vacunado = ?, 
            esterilizado = ?, desparasitado = ?, fecha_ingreso = ?, fecha_salida = ?,
            estatus = ?, foto_url = ?, notas_medicas = ?
            WHERE id = ?";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        sanitize($data['nombre']),
        sanitize($data['especie']),
        sanitize($data['raza'] ?? 'Mestizo'),
        sanitize($data['edad_estimada']),
        sanitize($data['sexo']),
        sanitize($data['tamanio']),
        floatval($data['peso'] ?? 0),
        sanitize($data['color'] ?? ''),
        sanitize($data['descripcion'] ?? ''),
        sanitize($data['personalidad'] ?? ''),
        intval($data['vacunado'] ?? 0),
        intval($data['esterilizado'] ?? 0),
        intval($data['desparasitado'] ?? 0),
        sanitize($data['fecha_ingreso']),
        !empty($data['fecha_salida']) ? sanitize($data['fecha_salida']) : null,
        sanitize($data['estatus'] ?? 'Disponible'),
        sanitize($data['foto_url'] ?? 'default-pet.png'),
        sanitize($data['notas_medicas'] ?? ''),
        $id
    ]);
    
    jsonResponse([
        'success' => true,
        'message' => 'Animal actualizado exitosamente'
    ]);
}

function updateAnimalField($pdo) {
    if ($_SERVER['REQUEST_METHOD'] !== 'PUT' && $_SERVER['REQUEST_METHOD'] !== 'POST') {
        jsonResponse(['success' => false, 'message' => 'Método no permitido'], 405);
    }
    
    $data = getRequestData();
    
    if (empty($data['id']) || empty($data['field'])) {
        jsonResponse(['success' => false, 'message' => 'ID y campo requeridos'], 400);
    }
    
    $id = intval($data['id']);
    $field = $data['field'];
    $value = $data['value'];
    
    // Campos permitidos para edición individual
    $allowedFields = ['nombre', 'especie', 'raza', 'edad_estimada', 'sexo', 'tamanio', 
                      'peso', 'color', 'descripcion', 'personalidad', 'vacunado', 
                      'esterilizado', 'desparasitado', 'estatus', 'notas_medicas', 'foto_url'];
    
    if (!in_array($field, $allowedFields)) {
        jsonResponse(['success' => false, 'message' => 'Campo no permitido'], 400);
    }
    
    // Verificar que existe
    $stmt = $pdo->prepare("SELECT id FROM animales WHERE id = ?");
    $stmt->execute([$id]);
    if (!$stmt->fetch()) {
        jsonResponse(['success' => false, 'message' => 'Animal no encontrado'], 404);
    }
    
    // Sanitizar valor según el tipo de campo
    if (in_array($field, ['vacunado', 'esterilizado', 'desparasitado'])) {
        $value = intval($value);
    } elseif ($field === 'peso') {
        $value = floatval($value);
    } else {
        $value = sanitize($value);
    }
    
    $sql = "UPDATE animales SET $field = ? WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$value, $id]);
    
    jsonResponse([
        'success' => true,
        'message' => 'Campo actualizado exitosamente',
        'data' => ['field' => $field, 'value' => $value]
    ]);
}

function deleteAnimal($pdo) {
    if ($_SERVER['REQUEST_METHOD'] !== 'DELETE' && $_SERVER['REQUEST_METHOD'] !== 'POST') {
        jsonResponse(['success' => false, 'message' => 'Método no permitido'], 405);
    }
    
    $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
    
    if (!$id) {
        $data = getRequestData();
        $id = isset($data['id']) ? intval($data['id']) : 0;
    }
    
    if (!$id) {
        jsonResponse(['success' => false, 'message' => 'ID requerido'], 400);
    }
    
    // Verificar que existe
    $stmt = $pdo->prepare("SELECT nombre FROM animales WHERE id = ?");
    $stmt->execute([$id]);
    $animal = $stmt->fetch();
    
    if (!$animal) {
        jsonResponse(['success' => false, 'message' => 'Animal no encontrado'], 404);
    }
    
    $stmt = $pdo->prepare("DELETE FROM animales WHERE id = ?");
    $stmt->execute([$id]);
    
    jsonResponse([
        'success' => true,
        'message' => "Animal '{$animal['nombre']}' eliminado exitosamente"
    ]);
}

// ============================================
// FUNCIONES DE SOLICITUDES
// ============================================

function listSolicitudes($pdo) {
    $tipo = isset($_GET['tipo']) ? sanitize($_GET['tipo']) : null;
    $estatus = isset($_GET['estatus']) ? sanitize($_GET['estatus']) : null;
    
    $sql = "SELECT s.*, a.nombre as animal_nombre 
            FROM solicitudes s 
            LEFT JOIN animales a ON s.animal_id = a.id 
            WHERE 1=1";
    $params = [];
    
    if ($tipo) {
        $sql .= " AND s.tipo = ?";
        $params[] = $tipo;
    }
    
    if ($estatus) {
        $sql .= " AND s.estatus = ?";
        $params[] = $estatus;
    }
    
    $sql .= " ORDER BY s.fecha_solicitud DESC";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $solicitudes = $stmt->fetchAll();
    
    jsonResponse([
        'success' => true,
        'data' => $solicitudes,
        'total' => count($solicitudes)
    ]);
}

function updateSolicitud($pdo) {
    if ($_SERVER['REQUEST_METHOD'] !== 'PUT' && $_SERVER['REQUEST_METHOD'] !== 'POST') {
        jsonResponse(['success' => false, 'message' => 'Método no permitido'], 405);
    }
    
    $data = getRequestData();
    
    if (empty($data['id'])) {
        jsonResponse(['success' => false, 'message' => 'ID requerido'], 400);
    }
    
    $id = intval($data['id']);
    $estatus = sanitize($data['estatus'] ?? 'Pendiente');
    $notas = sanitize($data['notas_admin'] ?? '');
    
    $stmt = $pdo->prepare("UPDATE solicitudes SET estatus = ?, notas_admin = ? WHERE id = ?");
    $stmt->execute([$estatus, $notas, $id]);
    
    jsonResponse([
        'success' => true,
        'message' => 'Solicitud actualizada exitosamente'
    ]);
}

function convertReportToAnimal($pdo) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        jsonResponse(['success' => false, 'message' => 'Método no permitido'], 405);
    }
    
    $data = getRequestData();
    
    if (empty($data['solicitud_id'])) {
        jsonResponse(['success' => false, 'message' => 'ID de solicitud requerido'], 400);
    }
    
    // Validar campos del nuevo animal
    $required = ['nombre', 'especie', 'edad_estimada', 'sexo', 'tamanio'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            jsonResponse(['success' => false, 'message' => "El campo '$field' es requerido"], 400);
        }
    }
    
    // Crear el animal
    $sql = "INSERT INTO animales (nombre, especie, raza, edad_estimada, sexo, tamanio, peso, color, 
            descripcion, personalidad, fecha_ingreso, estatus, notas_medicas) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE(), 'Disponible', ?)";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        sanitize($data['nombre']),
        sanitize($data['especie']),
        sanitize($data['raza'] ?? 'Mestizo'),
        sanitize($data['edad_estimada']),
        sanitize($data['sexo']),
        sanitize($data['tamanio']),
        floatval($data['peso'] ?? 0),
        sanitize($data['color'] ?? ''),
        sanitize($data['descripcion'] ?? ''),
        sanitize($data['personalidad'] ?? ''),
        sanitize($data['notas_medicas'] ?? 'Ingresado por reporte ciudadano')
    ]);
    
    $animalId = $pdo->lastInsertId();
    
    // Actualizar la solicitud
    $stmt = $pdo->prepare("UPDATE solicitudes SET estatus = 'Aprobada', animal_id = ?, 
                           notas_admin = CONCAT(IFNULL(notas_admin, ''), ' | Animal registrado con ID: $animalId') 
                           WHERE id = ?");
    $stmt->execute([$animalId, intval($data['solicitud_id'])]);
    
    jsonResponse([
        'success' => true,
        'message' => 'Reporte convertido a animal exitosamente',
        'data' => ['animal_id' => $animalId]
    ], 201);
}

// ============================================
// ESTADÍSTICAS DEL DASHBOARD
// ============================================

function getDashboardStats($pdo) {
    $stats = [];
    
    // Conteos por estatus
    $stmt = $pdo->query("SELECT estatus, COUNT(*) as total FROM animales GROUP BY estatus");
    $stats['por_estatus'] = $stmt->fetchAll();
    
    // Conteos por especie
    $stmt = $pdo->query("SELECT especie, COUNT(*) as total FROM animales GROUP BY especie");
    $stats['por_especie'] = $stmt->fetchAll();
    
    // Solicitudes pendientes
    $stmt = $pdo->query("SELECT COUNT(*) FROM solicitudes WHERE estatus = 'Pendiente'");
    $stats['solicitudes_pendientes'] = intval($stmt->fetchColumn());
    
    // Adopciones este mes
    $stmt = $pdo->query("SELECT COUNT(*) FROM animales WHERE estatus = 'Adoptado' AND MONTH(fecha_salida) = MONTH(CURRENT_DATE()) AND YEAR(fecha_salida) = YEAR(CURRENT_DATE())");
    $stats['adopciones_mes'] = intval($stmt->fetchColumn());
    
    // Ingresos este mes
    $stmt = $pdo->query("SELECT COUNT(*) FROM animales WHERE MONTH(fecha_ingreso) = MONTH(CURRENT_DATE()) AND YEAR(fecha_ingreso) = YEAR(CURRENT_DATE())");
    $stats['ingresos_mes'] = intval($stmt->fetchColumn());
    
    // Total animales
    $stmt = $pdo->query("SELECT COUNT(*) FROM animales");
    $stats['total_animales'] = intval($stmt->fetchColumn());
    
    jsonResponse([
        'success' => true,
        'data' => $stats
    ]);
}
?>

