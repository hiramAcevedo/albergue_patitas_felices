<?php
/**
 * API Pública - Endpoints sin autenticación
 * Patitas Felices - Sistema de Gestión para Refugio Animal
 */

require_once 'config.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';
$pdo = getDBConnection();

switch ($action) {
    case 'animales-disponibles':
        getAnimalesDisponibles($pdo);
        break;
        
    case 'animal':
        getAnimalById($pdo);
        break;
        
    case 'estadisticas':
        getEstadisticas($pdo);
        break;
        
    case 'solicitud-adopcion':
        crearSolicitudAdopcion($pdo);
        break;
        
    case 'reporte-animal':
        crearReporteAnimal($pdo);
        break;
        
    case 'especies':
        getEspecies($pdo);
        break;
        
    default:
        jsonResponse([
            'success' => false,
            'message' => 'Acción no válida',
            'available_actions' => [
                'animales-disponibles',
                'animal',
                'estadisticas',
                'solicitud-adopcion',
                'reporte-animal',
                'especies'
            ]
        ], 400);
}

/**
 * Obtener todos los animales disponibles para adopción
 */
function getAnimalesDisponibles($pdo) {
    $especie = isset($_GET['especie']) ? sanitize($_GET['especie']) : null;
    $tamanio = isset($_GET['tamanio']) ? sanitize($_GET['tamanio']) : null;
    $sexo = isset($_GET['sexo']) ? sanitize($_GET['sexo']) : null;
    
    $sql = "SELECT id, nombre, especie, raza, edad_estimada, sexo, tamanio, peso, color, 
                   descripcion, personalidad, vacunado, esterilizado, desparasitado, 
                   fecha_ingreso, foto_url 
            FROM animales 
            WHERE estatus = 'Disponible'";
    
    $params = [];
    
    if ($especie) {
        $sql .= " AND especie = ?";
        $params[] = $especie;
    }
    
    if ($tamanio) {
        $sql .= " AND tamanio = ?";
        $params[] = $tamanio;
    }
    
    if ($sexo) {
        $sql .= " AND sexo = ?";
        $params[] = $sexo;
    }
    
    $sql .= " ORDER BY fecha_ingreso DESC";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $animales = $stmt->fetchAll();
    
    jsonResponse([
        'success' => true,
        'data' => $animales,
        'total' => count($animales)
    ]);
}

/**
 * Obtener un animal por su ID
 */
function getAnimalById($pdo) {
    $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
    
    if (!$id) {
        jsonResponse([
            'success' => false,
            'message' => 'ID de animal requerido'
        ], 400);
    }
    
    $stmt = $pdo->prepare("SELECT * FROM animales WHERE id = ?");
    $stmt->execute([$id]);
    $animal = $stmt->fetch();
    
    if (!$animal) {
        jsonResponse([
            'success' => false,
            'message' => 'Animal no encontrado'
        ], 404);
    }
    
    jsonResponse([
        'success' => true,
        'data' => $animal
    ]);
}

/**
 * Obtener estadísticas del refugio
 */
function getEstadisticas($pdo) {
    // Total de animales disponibles
    $stmt = $pdo->prepare("SELECT COUNT(*) as total FROM animales WHERE estatus = 'Disponible'");
    $stmt->execute();
    $disponibles = $stmt->fetch()['total'];
    
    // Total de adopciones exitosas
    $stmt = $pdo->prepare("SELECT COUNT(*) as total FROM animales WHERE estatus = 'Adoptado'");
    $stmt->execute();
    $adoptados = $stmt->fetch()['total'];
    
    // Animales en proceso
    $stmt = $pdo->prepare("SELECT COUNT(*) as total FROM animales WHERE estatus = 'En proceso'");
    $stmt->execute();
    $enProceso = $stmt->fetch()['total'];
    
    // Animales en tratamiento
    $stmt = $pdo->prepare("SELECT COUNT(*) as total FROM animales WHERE estatus = 'En tratamiento'");
    $stmt->execute();
    $enTratamiento = $stmt->fetch()['total'];
    
    // Conteo por especie (solo disponibles)
    $stmt = $pdo->prepare("SELECT especie, COUNT(*) as total FROM animales WHERE estatus = 'Disponible' GROUP BY especie");
    $stmt->execute();
    $porEspecie = $stmt->fetchAll();
    
    // Animales destacados (los 4 más recientes disponibles)
    $stmt = $pdo->prepare("SELECT id, nombre, especie, raza, edad_estimada, sexo, foto_url, personalidad 
                           FROM animales 
                           WHERE estatus = 'Disponible' 
                           ORDER BY fecha_ingreso DESC 
                           LIMIT 4");
    $stmt->execute();
    $destacados = $stmt->fetchAll();
    
    jsonResponse([
        'success' => true,
        'data' => [
            'disponibles' => intval($disponibles),
            'adoptados' => intval($adoptados),
            'en_proceso' => intval($enProceso),
            'en_tratamiento' => intval($enTratamiento),
            'por_especie' => $porEspecie,
            'destacados' => $destacados
        ]
    ]);
}

/**
 * Crear solicitud de adopción
 */
function crearSolicitudAdopcion($pdo) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        jsonResponse(['success' => false, 'message' => 'Método no permitido'], 405);
    }
    
    $data = getRequestData();
    
    // Validar campos requeridos
    $required = ['animal_id', 'nombre_solicitante', 'telefono', 'email', 'mensaje'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            jsonResponse([
                'success' => false,
                'message' => "El campo '$field' es requerido"
            ], 400);
        }
    }
    
    // Verificar que el animal existe y está disponible
    $stmt = $pdo->prepare("SELECT id, nombre, estatus FROM animales WHERE id = ?");
    $stmt->execute([intval($data['animal_id'])]);
    $animal = $stmt->fetch();
    
    if (!$animal) {
        jsonResponse([
            'success' => false,
            'message' => 'Animal no encontrado'
        ], 404);
    }
    
    if ($animal['estatus'] !== 'Disponible') {
        jsonResponse([
            'success' => false,
            'message' => 'Este animal no está disponible para adopción actualmente'
        ], 400);
    }
    
    // Insertar solicitud
    $stmt = $pdo->prepare("INSERT INTO solicitudes (tipo, animal_id, nombre_solicitante, telefono, email, direccion, mensaje) 
                           VALUES ('Adopcion', ?, ?, ?, ?, ?, ?)");
    
    $stmt->execute([
        intval($data['animal_id']),
        sanitize($data['nombre_solicitante']),
        sanitize($data['telefono']),
        sanitize($data['email']),
        sanitize($data['direccion'] ?? ''),
        sanitize($data['mensaje'])
    ]);
    
    jsonResponse([
        'success' => true,
        'message' => "¡Gracias por tu interés en adoptar a {$animal['nombre']}! Nos pondremos en contacto contigo pronto.",
        'solicitud_id' => $pdo->lastInsertId()
    ], 201);
}

/**
 * Crear reporte de animal en situación de calle
 */
function crearReporteAnimal($pdo) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        jsonResponse(['success' => false, 'message' => 'Método no permitido'], 405);
    }
    
    $data = getRequestData();
    
    // Validar campos requeridos
    $required = ['nombre_solicitante', 'telefono', 'email', 'direccion', 'mensaje'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            jsonResponse([
                'success' => false,
                'message' => "El campo '$field' es requerido"
            ], 400);
        }
    }
    
    // Insertar reporte
    $stmt = $pdo->prepare("INSERT INTO solicitudes (tipo, animal_id, nombre_solicitante, telefono, email, direccion, mensaje) 
                           VALUES ('Reporte', NULL, ?, ?, ?, ?, ?)");
    
    $stmt->execute([
        sanitize($data['nombre_solicitante']),
        sanitize($data['telefono']),
        sanitize($data['email']),
        sanitize($data['direccion']),
        sanitize($data['mensaje'])
    ]);
    
    jsonResponse([
        'success' => true,
        'message' => '¡Gracias por reportar! Nuestro equipo revisará la información y tomará acción lo antes posible.',
        'reporte_id' => $pdo->lastInsertId()
    ], 201);
}

/**
 * Obtener lista de especies disponibles
 */
function getEspecies($pdo) {
    $stmt = $pdo->prepare("SELECT DISTINCT especie FROM animales WHERE estatus = 'Disponible' ORDER BY especie");
    $stmt->execute();
    $especies = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    jsonResponse([
        'success' => true,
        'data' => $especies
    ]);
}
?>

