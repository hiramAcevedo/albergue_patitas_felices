# Tutorial: Configuracion de Base de Datos MySQL

Este tutorial explica como configurar la base de datos MySQL necesaria para ejecutar el sistema "Patitas Felices - Sistema de Gestion para Refugio Animal".

## Requisitos Previos

- MySQL Server instalado (version 5.7 o superior)
- Cliente MySQL (terminal, phpMyAdmin, MySQL Workbench, etc.)
- Servidor web con PHP 7.4+ (XAMPP, MAMP, WAMP, o similar)

---

## Paso 1: Crear la Base de Datos

Abre tu cliente MySQL y ejecuta el siguiente comando para crear la base de datos:

```sql
CREATE DATABASE refugio_animal_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Usando Terminal

```bash
mysql -u root -p -e "CREATE DATABASE refugio_animal_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### Usando phpMyAdmin

1. Abre phpMyAdmin en tu navegador (generalmente `http://localhost/phpmyadmin`)
2. Haz clic en "Nueva" en el panel izquierdo
3. Escribe `refugio_animal_db` como nombre
4. Selecciona `utf8mb4_unicode_ci` como cotejamiento
5. Haz clic en "Crear"

---

## Paso 2: Crear las Tablas

El proyecto cuenta con tres tablas que deben crearse en orden debido a las relaciones entre ellas.

### 2.1 Tabla de Administradores

Importa el archivo `datos/schema_administradores.sql`:

```sql
CREATE TABLE administradores (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100),
    activo BOOLEAN DEFAULT TRUE,
    ultimo_acceso TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 2.2 Tabla de Animales

Importa el archivo `datos/schema_animales.sql`:

```sql
CREATE TABLE animales (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    especie ENUM('Perro', 'Gato', 'Conejo', 'Ave', 'Otro') NOT NULL,
    raza VARCHAR(50) DEFAULT 'Mestizo',
    edad_estimada VARCHAR(20) NOT NULL,
    sexo ENUM('Macho', 'Hembra') NOT NULL,
    tamanio ENUM('Pequeño', 'Mediano', 'Grande') NOT NULL,
    peso DECIMAL(4,1),
    color VARCHAR(30),
    descripcion TEXT,
    personalidad VARCHAR(255),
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
```

### 2.3 Tabla de Solicitudes

Importa el archivo `datos/schema_solicitudes.sql`:

```sql
CREATE TABLE solicitudes (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    tipo ENUM('Adopcion', 'Reporte') NOT NULL,
    animal_id INT DEFAULT NULL,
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
```

### Usando Terminal (Todos los esquemas)

```bash
mysql -u root -p refugio_animal_db < datos/schema_administradores.sql
mysql -u root -p refugio_animal_db < datos/schema_animales.sql
mysql -u root -p refugio_animal_db < datos/schema_solicitudes.sql
```

### Usando phpMyAdmin

1. Selecciona la base de datos `refugio_animal_db`
2. Ve a la pestana "Importar"
3. Importa cada archivo en este orden:
   - `datos/schema_administradores.sql`
   - `datos/schema_animales.sql`
   - `datos/schema_solicitudes.sql`

---

## Paso 3: Importar los Datos de Prueba

El archivo `datos/data_seed.sql` contiene:
- 1 administrador de prueba
- 50 animales con diferentes especies y estados
- 5 solicitudes de ejemplo

### Usando Terminal

```bash
mysql -u root -p refugio_animal_db < datos/data_seed.sql
```

### Usando phpMyAdmin

1. Selecciona la base de datos `refugio_animal_db`
2. Ve a la pestana "Importar"
3. Selecciona el archivo `datos/data_seed.sql`
4. Haz clic en "Importar"

---

## Paso 4: Verificar la Importacion

Ejecuta las siguientes consultas para verificar que todo se importo correctamente:

```sql
-- Verificar administradores
SELECT COUNT(*) AS total_admins FROM administradores;
-- Esperado: 1

-- Verificar animales
SELECT COUNT(*) AS total_animales FROM animales;
-- Esperado: 50

-- Verificar solicitudes
SELECT COUNT(*) AS total_solicitudes FROM solicitudes;
-- Esperado: 5

-- Ver animales disponibles
SELECT COUNT(*) AS disponibles FROM animales WHERE estatus = 'Disponible';

-- Ver resumen por especie
SELECT especie, COUNT(*) as total FROM animales GROUP BY especie;
```

---

## Paso 5: Configurar la Conexion en PHP

El archivo de configuracion se encuentra en `php/config.php`. Modifica las credenciales segun tu entorno:

```php
define('DB_HOST', 'localhost');          // Host de MySQL
define('DB_NAME', 'refugio_animal_db');  // Nombre de la base de datos
define('DB_USER', 'root');               // Usuario de MySQL
define('DB_PASS', getenv('DB_PASS'));    // Contrasena (desde variable de entorno)
define('DB_CHARSET', 'utf8mb4');         // Codificacion de caracteres
```

### Opcion A: Variable de Entorno (Recomendado para seguridad)

Establece la variable de entorno `DB_PASS` con tu contrasena de MySQL:

**En Terminal (macOS/Linux):**
```bash
export DB_PASS="tu_contrasena_mysql"
```

**En PowerShell (Windows):**
```powershell
$env:DB_PASS = "tu_contrasena_mysql"
```

**En archivo `.htaccess` (Apache):**
```apache
SetEnv DB_PASS "tu_contrasena_mysql"
```

### Opcion B: Contrasena Directa (Solo para desarrollo local)

Si prefieres no usar variables de entorno, modifica el archivo `php/config.php`:

```php
define('DB_PASS', 'tu_contrasena_mysql');
```

> **Nota:** Si tu MySQL no tiene contrasena (configuracion por defecto de XAMPP/MAMP), usa:
> ```php
> define('DB_PASS', '');
> ```

---

## Paso 6: Probar la Aplicacion

1. Inicia tu servidor web (Apache + MySQL)
2. Copia el proyecto a la carpeta de tu servidor web:
   - XAMPP: `C:\xampp\htdocs\patitas-felices\`
   - MAMP: `/Applications/MAMP/htdocs/patitas-felices/`
3. Abre el navegador y navega a:
   - Sitio publico: `http://localhost/patitas-felices/`
   - Panel admin: `http://localhost/patitas-felices/admin/login.html`

### Credenciales de Administrador

- **Usuario:** `admin`
- **Contrasena:** `refugio2024`

---

## Resumen de Comandos (Terminal)

Ejecuta estos comandos en orden desde la raiz del proyecto:

```bash
# 1. Crear base de datos
mysql -u root -p -e "CREATE DATABASE refugio_animal_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 2. Crear tablas (en orden)
mysql -u root -p refugio_animal_db < datos/schema_administradores.sql
mysql -u root -p refugio_animal_db < datos/schema_animales.sql
mysql -u root -p refugio_animal_db < datos/schema_solicitudes.sql

# 3. Importar datos de prueba
mysql -u root -p refugio_animal_db < datos/data_seed.sql

# 4. Verificar (opcional)
mysql -u root -p refugio_animal_db -e "SELECT COUNT(*) FROM animales;"
```

### Comando Unico (Importar todo de una vez)

Si prefieres ejecutar todo en un solo paso, puedes concatenar los archivos:

```bash
# Crear BD y luego importar todo
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS refugio_animal_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

cat datos/schema_administradores.sql datos/schema_animales.sql datos/schema_solicitudes.sql datos/data_seed.sql | mysql -u root -p refugio_animal_db
```

---

## Solucion de Problemas

### Error: "Access denied for user 'root'@'localhost'"
- Verifica que la contrasena en `php/config.php` sea correcta
- Si usas variable de entorno, asegurate de que este definida
- En XAMPP/MAMP la contrasena por defecto suele estar vacia

### Error: "Unknown database 'refugio_animal_db'"
- Ejecuta el Paso 1 para crear la base de datos

### Error: "Table 'animales' doesn't exist"
- Ejecuta el Paso 2 para crear las tablas
- Asegurate de importar los esquemas en el orden correcto

### Error: "Cannot add foreign key constraint"
- La tabla `animales` debe existir antes de crear `solicitudes`
- Importa los esquemas en el orden indicado

### La galeria no muestra animales
- Verifica que los datos se importaron (Paso 4)
- Revisa la consola del navegador (F12) para errores de JavaScript
- Revisa el Network tab para ver si las peticiones AJAX son exitosas
- Verifica que la ruta al API sea correcta (`php/api.php`)

### Error de login: "Credenciales invalidas"
- Verifica que el administrador existe en la BD
- El usuario es `admin` y la contrasena `refugio2024`
- La contrasena esta hasheada con `password_hash()` de PHP

---

## Estructura de las Tablas

### Tabla `administradores`

| Campo | Tipo | Descripcion |
|-------|------|-------------|
| `id` | INT | Identificador unico (auto-increment) |
| `usuario` | VARCHAR(50) | Nombre de usuario unico |
| `password_hash` | VARCHAR(255) | Contrasena hasheada con bcrypt |
| `nombre` | VARCHAR(100) | Nombre completo |
| `email` | VARCHAR(100) | Correo electronico |
| `activo` | BOOLEAN | Estado de la cuenta |
| `ultimo_acceso` | TIMESTAMP | Fecha del ultimo login |

### Tabla `animales`

| Campo | Tipo | Descripcion |
|-------|------|-------------|
| `id` | INT | Identificador unico (auto-increment) |
| `nombre` | VARCHAR(50) | Nombre del animal |
| `especie` | ENUM | Perro, Gato, Conejo, Ave, Otro |
| `raza` | VARCHAR(50) | Raza del animal |
| `edad_estimada` | VARCHAR(20) | Edad en texto ("2 meses", "3 anos") |
| `sexo` | ENUM | Macho o Hembra |
| `tamanio` | ENUM | Pequeno, Mediano, Grande |
| `peso` | DECIMAL(4,1) | Peso en kilogramos |
| `color` | VARCHAR(30) | Color principal |
| `descripcion` | TEXT | Descripcion detallada |
| `personalidad` | VARCHAR(255) | Rasgos de personalidad |
| `vacunado` | BOOLEAN | Estado de vacunacion |
| `esterilizado` | BOOLEAN | Estado de esterilizacion |
| `desparasitado` | BOOLEAN | Estado de desparasitacion |
| `fecha_ingreso` | DATE | Fecha de ingreso al refugio |
| `fecha_salida` | DATE | Fecha de adopcion (si aplica) |
| `estatus` | ENUM | Disponible, En proceso, Adoptado, etc. |
| `foto_url` | VARCHAR(255) | Nombre del archivo de foto |
| `notas_medicas` | TEXT | Notas veterinarias |

### Tabla `solicitudes`

| Campo | Tipo | Descripcion |
|-------|------|-------------|
| `id` | INT | Identificador unico (auto-increment) |
| `tipo` | ENUM | Adopcion o Reporte |
| `animal_id` | INT | Referencia al animal (NULL si es reporte) |
| `nombre_solicitante` | VARCHAR(100) | Nombre de quien solicita |
| `telefono` | VARCHAR(20) | Telefono de contacto |
| `email` | VARCHAR(100) | Correo electronico |
| `direccion` | TEXT | Direccion (ubicacion del reporte o del adoptante) |
| `mensaje` | TEXT | Mensaje o descripcion |
| `estatus` | ENUM | Pendiente, En revision, Aprobada, Rechazada |
| `fecha_solicitud` | TIMESTAMP | Fecha y hora de la solicitud |
| `notas_admin` | TEXT | Notas del administrador |

---

## Diagrama de Relaciones

```
+------------------+       +------------------+       +------------------+
|  administradores |       |     animales     |       |   solicitudes    |
+------------------+       +------------------+       +------------------+
| id (PK)          |       | id (PK)          |<------| animal_id (FK)   |
| usuario          |       | nombre           |       | id (PK)          |
| password_hash    |       | especie          |       | tipo             |
| nombre           |       | raza             |       | nombre_solicitante|
| email            |       | edad_estimada    |       | telefono         |
| activo           |       | sexo             |       | email            |
| ultimo_acceso    |       | tamanio          |       | direccion        |
+------------------+       | peso             |       | mensaje          |
                           | estatus          |       | estatus          |
                           | ...              |       | notas_admin      |
                           +------------------+       +------------------+
```

---

## Notas Adicionales

### Imagenes de Animales

Las imagenes de los animales se almacenan en la carpeta `img/animales/`. El campo `foto_url` en la base de datos contiene solo el nombre del archivo (ej: `toby-13.jpg`).

Si no existe una imagen para un animal, el sistema utiliza imagenes de Unsplash como placeholder basandose en la especie.

### Seguridad

- Las contrasenas se almacenan hasheadas con `password_hash()` de PHP (bcrypt)
- El sistema usa tokens JWT para la autenticacion del panel admin
- Los endpoints del admin requieren autorizacion Bearer token
- Se recomienda usar HTTPS en produccion

### API Endpoints

**Publicos (`php/api.php`):**
- `GET ?action=animales-disponibles` - Lista animales disponibles
- `GET ?action=animal&id=X` - Detalle de un animal
- `GET ?action=estadisticas` - Estadisticas del refugio
- `POST ?action=solicitud-adopcion` - Crear solicitud de adopcion
- `POST ?action=reporte-animal` - Reportar animal en calle

**Protegidos (`php/admin-api.php`):**
- `POST ?action=login` - Autenticar administrador
- `GET ?action=list` - Listar animales (DataTables)
- `POST ?action=create` - Crear animal
- `POST ?action=update` - Actualizar animal
- `POST ?action=delete` - Eliminar animal
- `GET ?action=solicitudes` - Listar solicitudes
