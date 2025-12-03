CREATE TABLE solicitudes (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    tipo ENUM('Adopcion', 'Reporte') NOT NULL,
    animal_id INT DEFAULT NULL,  -- NULL si es reporte de animal en calle
    nombre_solicitante VARCHAR(100) NOT NULL,
    telefono VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL,
    direccion TEXT,
    mensaje TEXT NOT NULL,
    estatus ENUM('Pendiente', 'En revision', 'Aprobada', 'Rechazada') DEFAULT 'Pendiente',
    fecha_solicitud TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notas_admin TEXT,
    FOREIGN KEY (animal_id) REFERENCES animales(id) ON DELETE SET NULL
);