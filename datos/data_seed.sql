SET FOREIGN_KEY_CHECKS = 0;


-- fabricate-flush

DELETE FROM `administradores`;

-- fabricate-flush

DELETE FROM `animales`;

-- fabricate-flush

DELETE FROM `solicitudes`;

-- fabricate-flush


INSERT INTO `administradores` (`id`, `usuario`, `password_hash`, `nombre`, `email`, `activo`, `ultimo_acceso`, `created_at`) VALUES
(1, 'admin', '$2y$12$VCxW4YcZcmtuHYkZrgCEpeWCCkGyqMJJN9XHWUZREPxejFBqscD4O', 'Administrador', 'admin@patitasfelices.org', 1, NULL, '2025-11-29 09:43:42');


-- fabricate-flush


INSERT INTO `animales` (`id`, `nombre`, `especie`, `raza`, `edad_estimada`, `sexo`, `tamanio`, `peso`, `color`, `descripcion`, `personalidad`, `vacunado`, `esterilizado`, `desparasitado`, `fecha_ingreso`, `fecha_salida`, `estatus`, `foto_url`, `notas_medicas`, `created_at`, `updated_at`) VALUES
(1, 'Toby', 'Perro', 'Mestizo', '2 meses', 'Hembra', 'Mediano', 19.4, 'Blanco', 'Toby es un perro muy dulce de raza Mestizo. Tímido pero amigable. Busca un hogar lleno de amor.', 'Tímido pero amigable', 1, 1, 1, '2024-02-10', NULL, 'Disponible', '1.png', 'Salud óptima, listo para adopción', '2024-02-10', '2024-02-10'),
(2, 'Bolita', 'Conejo', 'Común', '7 años', 'Hembra', 'Pequeño', 1.5, 'Blanco', 'Bolita es un conejo adorable de color blanco. Independiente. Ideal como mascota para niños.', 'Independiente', 0, 1, 0, '2024-02-26', NULL, 'En proceso', '2.png', 'Requiere completar vacunas', '2024-02-26', '2024-02-26'),
(3, 'Milo', 'Perro', 'Labrador', '4 años', 'Macho', 'Grande', 33.7, 'Dorado', 'Milo es un perro muy leal de raza Labrador. Independiente. Busca un hogar lleno de amor.', 'Independiente', 0, 1, 1, '2024-03-03', '2024-09-25', 'Adoptado', '3.png', 'Requiere completar vacunas', '2024-03-03', '2024-03-03'),
(4, 'Bigotes', 'Gato', 'Mestizo', '2 años', 'Hembra', 'Mediano', 6.1, 'Blanco', 'Bigotes es un gato cariñosa de color blanco. Curioso y explorador. Perfecto para cualquier familia.', 'Curioso y explorador', 1, 1, 1, '2024-03-09', NULL, 'Disponible', '4.png', 'Salud óptima, listo para adopción', '2024-03-09', '2024-03-09'),
(5, 'Copito', 'Conejo', 'Común', '2 años', 'Hembra', 'Mediano', 2.3, 'Café', 'Copito es un conejo adorable de color café. Sociable con otros animales. Ideal como mascota para niños.', 'Sociable con otros animales', 0, 1, 1, '2024-03-13', NULL, 'Disponible', '5.png', 'Requiere completar vacunas', '2024-03-13', '2024-03-13'),
(6, 'Rex', 'Perro', 'Mestizo', '4 meses', 'Hembra', 'Grande', 43.4, 'Café', 'Rex es un perro muy dulce de raza Mestizo. Muy cariñoso y leal. Busca un hogar lleno de amor.', 'Muy cariñoso y leal', 1, 1, 1, '2024-03-20', NULL, 'Disponible', '6.png', 'Salud óptima, listo para adopción', '2024-03-20', '2024-03-20'),
(7, 'Sombra', 'Gato', 'Angora', '4 años', 'Hembra', 'Mediano', 5.1, 'Carey', 'Sombra es un gato cariñosa de color carey. Bueno con niños. Perfecto para cualquier familia.', 'Bueno con niños', 0, 0, 1, '2024-04-05', NULL, 'Disponible', '7.png', 'Requiere completar vacunas', '2024-04-05', '2024-04-05'),
(8, 'Pelusa', 'Gato', 'Común Europeo', '5 años', 'Hembra', 'Pequeño', 4.3, 'Carey', 'Pelusa es un gato cariñosa de color carey. Independiente. Perfecto para cualquier familia.', 'Independiente', 1, 1, 1, '2024-04-06', '2024-10-11', 'Adoptado', '8.png', 'Salud óptima, listo para adopción', '2024-04-06', '2024-04-06'),
(9, 'Duke', 'Perro', 'Labrador', '4 meses', 'Macho', 'Grande', 27.3, 'Negro', 'Duke es un perro muy leal de raza Labrador. Muy cariñoso y leal. Busca un hogar lleno de amor.', 'Muy cariñoso y leal', 1, 1, 0, '2024-04-08', NULL, 'Disponible', '9.png', 'Requiere completar vacunas', '2024-04-08', '2024-04-08'),
(10, 'Miau', 'Gato', 'Angora', '4 meses', 'Macho', 'Pequeño', 7.1, 'Naranja', 'Miau es un gato independiente de color naranja. Tímido pero amigable. Perfecto para cualquier familia.', 'Tímido pero amigable', 1, 0, 1, '2024-04-17', NULL, 'Disponible', '10.png', 'Requiere completar vacunas', '2024-04-17', '2024-04-17'),
(11, 'Nina', 'Perro', 'Pastor Alemán', '7 años', 'Hembra', 'Pequeño', 5.5, 'Gris', 'Nina es un perro muy dulce de raza Pastor Alemán. Juguetón y cariñoso. Busca un hogar lleno de amor.', 'Juguetón y cariñoso', 1, 0, 1, '2024-04-29', '2024-10-06', 'Adoptado', '11.jpeg', 'Requiere completar vacunas', '2024-04-29', '2024-04-29'),
(12, 'Nieve', 'Gato', 'Persa', '4 años', 'Macho', 'Pequeño', 6.1, 'Carey', 'Nieve es un gato independiente de color carey. Tranquilo y dócil. Perfecto para cualquier familia.', 'Tranquilo y dócil', 1, 1, 1, '2024-05-07', '2025-07-25', 'Adoptado', '1.png', 'Salud óptima, listo para adopción', '2024-05-07', '2024-05-07'),
(13, 'Loro', 'Ave', 'Periquito', '6 meses', 'Macho', 'Pequeño', 0.2, 'Azul', 'Loro es un ave azul muy vocal y alegre. Necesita una jaula espaciosa.', 'Bueno con niños', 1, 0, 1, '2024-05-14', '2025-02-04', 'Adoptado', '2.png', 'Requiere completar vacunas', '2024-05-14', '2024-05-14'),
(14, 'Orejitas', 'Conejo', 'Común', 'Senior (10+ años)', 'Hembra', 'Mediano', 2.4, 'Negro con blanco', 'Orejitas es un conejo adorable de color negro con blanco. Tímido pero amigable. Ideal como mascota para niños.', 'Tímido pero amigable', 1, 1, 1, '2024-06-04', NULL, 'Disponible', '3.png', 'Salud óptima, listo para adopción', '2024-06-04', '2024-06-04'),
(15, 'Hammy', 'Otro', 'Hámster', 'Senior (10+ años)', 'Macho', 'Pequeño', 0.3, 'Gris', 'Hammy es un hámster de bajo mantenimiento. Perfecto para principiantes.', 'Protector y valiente', 1, 0, 1, '2024-07-03', NULL, 'En proceso', '4.png', 'Requiere completar vacunas', '2024-07-03', '2024-07-03'),
(16, 'Coco', 'Perro', 'Poodle', '1 año', 'Hembra', 'Mediano', 11.9, 'Dorado', 'Coco es un perro muy dulce de raza Poodle. Protector y valiente. Busca un hogar lleno de amor.', 'Protector y valiente', 0, 0, 1, '2024-07-06', NULL, 'Disponible', '5.png', 'Requiere completar vacunas', '2024-07-06', '2024-07-06'),
(17, 'Tambor', 'Conejo', 'Común', '3 años', 'Hembra', 'Pequeño', 1.2, 'Gris', 'Tambor es un conejo adorable de color gris. Curioso y explorador. Ideal como mascota para niños.', 'Curioso y explorador', 1, 0, 1, '2024-07-25', NULL, 'Disponible', '6.png', 'Requiere completar vacunas', '2024-07-25', '2024-07-25'),
(18, 'Copito', 'Gato', 'Mestizo', '3 años', 'Hembra', 'Pequeño', 4.2, 'Carey', 'Copito es un gato cariñosa de color carey. Tranquilo y dócil. Perfecto para cualquier familia.', 'Tranquilo y dócil', 1, 1, 1, '2024-07-26', NULL, 'En tratamiento', '7.png', 'En tratamiento por infección respiratoria leve', '2024-07-26', '2024-07-26'),
(19, 'Negrito', 'Gato', 'Persa', '6 meses', 'Macho', 'Mediano', 3.5, 'Naranja', 'Negrito es un gato independiente de color naranja. Curioso y explorador. Perfecto para cualquier familia.', 'Curioso y explorador', 1, 1, 1, '2024-08-15', NULL, 'Disponible', '8.png', 'Salud óptima, listo para adopción', '2024-08-15', '2024-08-15');


-- fabricate-flush


INSERT INTO `solicitudes` (`id`, `tipo`, `animal_id`, `nombre_solicitante`, `telefono`, `email`, `direccion`, `mensaje`, `estatus`, `fecha_solicitud`, `notas_admin`) VALUES
(1, 'Adopcion', 6, 'Maria Elena Rodriguez', '+52 55 1234 5678', 'maria.rodriguez@gmail.com', 'Calle Reforma 123, Colonia Centro, Ciudad de Mexico, CP 06000', 'Hola, estoy muy interesada en adoptar a Rex. Tengo una casa con jardin grande y experiencia previa con perros de raza grande. Me encantaria darle un hogar lleno de amor y cuidados.', 'Aprobada', '2025-02-15 10:30:00', 'Aprobada. Familia con experiencia en perros grandes. Visita domiciliaria realizada con resultados positivos.'),
(2, 'Adopcion', 7, 'Carlos Mendoza Garcia', '+52 81 9876 5432', 'carlos.mendoza@outlook.com', 'Avenida Juarez 456, Colonia Mitras, Monterrey, NL, CP 64460', 'Buenos dias, me gustaria adoptar a Sombra. Tengo dos hijos pequeños y busco un gato que sea bueno con niños. Tengo un departamento amplio y todos estamos muy emocionados por tener una mascota.', 'En revision', '2025-03-10 14:20:00', 'En proceso de verificacion de referencias. Llamar para agendar visita domiciliaria.'),
(3, 'Reporte', NULL, 'Ana Patricia Flores', '+52 33 2345 6789', 'ana.flores@yahoo.com', 'Calle Libertad 789, Colonia Americana, Guadalajara, JAL, CP 44160', 'Reporte de perro callejero en mi colonia. Es un perro mediano, color cafe, parece tener hambre y esta asustado. Se encuentra cerca del parque de la colonia Americana. Necesita ayuda urgente.', 'Pendiente', '2025-01-20 09:15:00', NULL),
(4, 'Reporte', NULL, 'Roberto Jimenez Santos', '+52 222 345 6789', 'roberto.jimenez@hotmail.com', 'Boulevard Atlixco 234, Colonia La Paz, Puebla, PUE, CP 72160', 'He visto una gata con varios gatitos recien nacidos en un terreno baldio cerca de mi casa. Estan en condiciones precarias y necesitan rescate. La madre parece desnutrida.', 'En revision', '2025-02-05 16:45:00', 'Equipo de rescate programado para el dia siguiente.'),
(5, 'Reporte', NULL, 'Laura Sanchez Morales', '+52 998 765 4321', 'laura.sanchez@gmail.com', 'Avenida Tulum 567, Supermanzana 15, Cancun, QROO, CP 77505', 'Reporte de perro abandonado en la playa. Parece un labrador joven, muy amigable pero esta solo desde hace dias. Algunas personas le dan comida pero necesita atencion veterinaria.', 'Aprobada', '2025-01-12 11:30:00', 'Rescatado exitosamente. Perro ingresado al refugio con ID temporal.');


-- fabricate-flush


SET FOREIGN_KEY_CHECKS = 1;
