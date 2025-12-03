<?php
/**
 * Configuración de la base de datos y constantes del sistema
 * Patitas Felices - Sistema de Gestión para Refugio Animal
 */

// Configuración de la base de datos (Railway o Local)
// Si existe MYSQL_URL, parseamos la URL completa
$mysql_url = getenv('MYSQL_URL');

if ($mysql_url) {
    // Parsear la URL de MySQL de Railway
    // Formato: mysql://usuario:contraseña@host:puerto/database
    $db_parts = parse_url($mysql_url);
    
    define('DB_HOST', $db_parts['host'] ?? 'localhost');
    define('DB_PORT', $db_parts['port'] ?? '3306');
    define('DB_USER', $db_parts['user'] ?? 'root');
    define('DB_PASS', $db_parts['pass'] ?? '');
    define('DB_NAME', ltrim($db_parts['path'] ?? '/refugio_animal_db', '/'));
} else {
    // Usar variables individuales o valores por defecto (desarrollo local)
    define('DB_HOST', getenv('MYSQLHOST') ?: 'localhost');
    define('DB_PORT', getenv('MYSQLPORT') ?: '3306');
    define('DB_NAME', getenv('MYSQLDATABASE') ?: 'refugio_animal_db');
    define('DB_USER', getenv('MYSQLUSER') ?: 'root');
    define('DB_PASS', getenv('MYSQLPASSWORD') ?: '');
}

define('DB_CHARSET', 'utf8mb4');

// Configuración de seguridad
define('JWT_SECRET', getenv('JWT_SECRET') ?: 'patitas_felices_secret_key_2024_muy_segura');
define('TOKEN_EXPIRY', 3600); // 1 hora en segundos

// Configuración de la aplicación
define('APP_NAME', 'Patitas Felices');
define('APP_URL', getenv('RAILWAY_PUBLIC_DOMAIN') ? 'https://' . getenv('RAILWAY_PUBLIC_DOMAIN') : 'http://localhost/refugio');

// Headers CORS para desarrollo
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=UTF-8');

// Manejar preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

/**
 * Conexión a la base de datos usando PDO
 */
function getDBConnection() {
    try {
        $dsn = "mysql:host=" . DB_HOST . ";port=" . DB_PORT . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ];
        
        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
        return $pdo;
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Error de conexión a la base de datos',
            'error' => $e->getMessage()
        ]);
        exit();
    }
}

/**
 * Función para enviar respuestas JSON
 */
function jsonResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit();
}

/**
 * Función para obtener datos del cuerpo de la petición
 */
function getRequestData() {
    $contentType = isset($_SERVER["CONTENT_TYPE"]) ? trim($_SERVER["CONTENT_TYPE"]) : '';
    
    if (strpos($contentType, 'application/json') !== false) {
        $content = file_get_contents('php://input');
        return json_decode($content, true) ?? [];
    }
    
    return array_merge($_GET, $_POST);
}

/**
 * Función para sanitizar entrada
 */
function sanitize($data) {
    if (is_array($data)) {
        return array_map('sanitize', $data);
    }
    return htmlspecialchars(strip_tags(trim($data)), ENT_QUOTES, 'UTF-8');
}
?>

