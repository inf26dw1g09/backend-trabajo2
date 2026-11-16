DROP DATABASE IF EXISTS biblioteca_db;
CREATE DATABASE IF NOT EXISTS biblioteca_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE biblioteca_db;

-- 1. Tabla de Usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellidos VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    telefono VARCHAR(20),
    fecha_alta TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de Autores
CREATE TABLE IF NOT EXISTS autores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    nacionalidad VARCHAR(100),
    fecha_nacimiento DATE
);

-- 3. Tabla de Libros
CREATE TABLE IF NOT EXISTS libros (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    isbn VARCHAR(20) NOT NULL UNIQUE,
    genero VARCHAR(100),
    anio_publicacion INT,
    disponible BOOLEAN DEFAULT TRUE,
    id_autor INT NOT NULL,
    CONSTRAINT fk_libro_autor FOREIGN KEY (id_autor) REFERENCES autores(id) ON DELETE CASCADE
);

-- 4. Tabla de Préstamos
CREATE TABLE IF NOT EXISTS prestamos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_libro INT NOT NULL,
    fecha_prestamo DATE NOT NULL,
    fecha_devolucion_prevista DATE NOT NULL,
    devuelto BOOLEAN DEFAULT FALSE,
    CONSTRAINT fk_prestamo_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE,
    CONSTRAINT fk_prestamo_libro FOREIGN KEY (id_libro) REFERENCES libros(id) ON DELETE CASCADE
);

-- ==========================================
-- DATOS DE PRUEBA (SEED)
-- ==========================================

INSERT INTO usuarios (nombre, apellidos, email, telefono) VALUES
('Jaime', 'Martínez', 'jaime@ejemplo.com', '600111222'),
('Adrián', 'Gómez', 'adrian@ejemplo.com', '600333444'),
('Laura', 'Sánchez', 'laura@ejemplo.com', '600555666');

INSERT INTO autores (nombre, nacionalidad, fecha_nacimiento) VALUES
('Gabriel García Márquez', 'Colombiana', '1927-03-06'),
('Carlos Ruiz Zafón', 'Española', '1964-09-25'),
('George Orwell', 'Británica', '1903-06-25');

INSERT INTO libros (titulo, isbn, genero, anio_publicacion, disponible, id_autor) VALUES
('Cien años de soledad', '978-0307474728', 'Realismo mágico', 1967, TRUE, 1),
('La sombra del viento', '978-8408163381', 'Misterio', 2001, FALSE, 2),
('1984', '978-0451524935', 'Ciencia ficción', 1949, TRUE, 3);

INSERT INTO prestamos (id_usuario, id_libro, fecha_prestamo, fecha_devolucion_prevista, devuelto) VALUES
(1, 2, '2026-11-10', '2026-11-24', FALSE),
(2, 1, '2026-10-01', '2026-10-15', TRUE);
