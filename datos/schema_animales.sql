CREATE TABLE animales (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    especie ENUM('Perro', 'Gato', 'Conejo', 'Ave', 'Otro') NOT NULL,
    raza VARCHAR(50) DEFAULT 'Mestizo',
    edad_estimada VARCHAR(20) NOT NULL,  -- "2 meses", "3 años", "Senior"
    sexo ENUM('Macho', 'Hembra') NOT NULL,
    tamanio ENUM('Pequeño', 'Mediano', 'Grande') NOT NULL,
    peso DECIMAL(4,1),  -- en kg
    color VARCHAR(30),
    descripcion TEXT,
    personalidad VARCHAR(255),  -- "Juguetón, cariñoso, bueno con niños"
    vacunado BOOLEAN DEFAULT FALSE,
    esterilizado BOOLEAN DEFAULT FALSE,
    desparasitado BOOLEAN DEFAULT FALSE,
    fecha_ingreso DATE NOT NULL,
    fecha_salida DATE DEFAULT NULL,
    estatus ENUM('Disponible', 'En proceso', 'Adoptado', 'En tratamiento', 'Fallecido') DEFAULT 'Disponible',
    foto_url VARCHAR(255) DEFAULT 'default-pet.png',
    notas_medicas TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);