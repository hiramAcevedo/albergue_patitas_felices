<?php
/**
 * Sistema de autenticación con tokens JWT simples
 * Patitas Felices - Sistema de Gestión para Refugio Animal
 */

require_once 'config.php';

/**
 * Genera un token de autenticación
 */
function generateToken($userId, $username) {
    $header = base64_encode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
    
    $payload = base64_encode(json_encode([
        'user_id' => $userId,
        'username' => $username,
        'exp' => time() + TOKEN_EXPIRY,
        'iat' => time()
    ]));
    
    $signature = base64_encode(hash_hmac('sha256', "$header.$payload", JWT_SECRET, true));
    
    return "$header.$payload.$signature";
}

/**
 * Valida un token de autenticación
 */
function validateToken($token) {
    if (empty($token)) {
        return false;
    }
    
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return false;
    }
    
    list($header, $payload, $signature) = $parts;
    
    // Verificar firma
    $validSignature = base64_encode(hash_hmac('sha256', "$header.$payload", JWT_SECRET, true));
    if ($signature !== $validSignature) {
        return false;
    }
    
    // Decodificar payload
    $payloadData = json_decode(base64_decode($payload), true);
    if (!$payloadData) {
        return false;
    }
    
    // Verificar expiración
    if (isset($payloadData['exp']) && $payloadData['exp'] < time()) {
        return false;
    }
    
    return $payloadData;
}

/**
 * Obtiene el token del header Authorization
 */
function getAuthToken() {
    $headers = getallheaders();
    
    if (isset($headers['Authorization'])) {
        if (preg_match('/Bearer\s+(.*)$/i', $headers['Authorization'], $matches)) {
            return $matches[1];
        }
    }
    
    // También buscar en parámetros GET/POST para compatibilidad
    if (isset($_GET['token'])) {
        return $_GET['token'];
    }
    
    if (isset($_POST['token'])) {
        return $_POST['token'];
    }
    
    return null;
}

/**
 * Middleware para proteger rutas
 */
function requireAuth() {
    $token = getAuthToken();
    
    if (!$token) {
        jsonResponse([
            'success' => false,
            'message' => 'Token de autenticación requerido'
        ], 401);
    }
    
    $userData = validateToken($token);
    
    if (!$userData) {
        jsonResponse([
            'success' => false,
            'message' => 'Token inválido o expirado'
        ], 401);
    }
    
    return $userData;
}

/**
 * Autenticar usuario administrador
 */
function authenticateAdmin($username, $password) {
    $pdo = getDBConnection();
    
    $stmt = $pdo->prepare("SELECT id, usuario, password_hash, nombre, email, activo FROM administradores WHERE usuario = ? AND activo = 1");
    $stmt->execute([$username]);
    $admin = $stmt->fetch();
    
    if (!$admin) {
        return false;
    }
    
    if (!password_verify($password, $admin['password_hash'])) {
        return false;
    }
    
    // Actualizar último acceso
    $updateStmt = $pdo->prepare("UPDATE administradores SET ultimo_acceso = CURRENT_TIMESTAMP WHERE id = ?");
    $updateStmt->execute([$admin['id']]);
    
    return [
        'id' => $admin['id'],
        'usuario' => $admin['usuario'],
        'nombre' => $admin['nombre'],
        'email' => $admin['email']
    ];
}
?>

