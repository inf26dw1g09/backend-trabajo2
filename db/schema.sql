SET NAMES utf8mb4;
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
-- DATOS DE PRUEBA (SEED) - 30 registros por tabla
-- ==========================================

INSERT INTO usuarios (nombre, apellidos, email, telefono) VALUES
('Jaime', 'Martínez', 'jaime@ejemplo.com', '600111222'),
('Adrián', 'Gómez', 'adrian@ejemplo.com', '600333444'),
('Laura', 'Sánchez', 'laura@ejemplo.com', '600555666'),
('Marta', 'López García', 'marta.lopez@ejemplo.com', '611000101'),
('Carlos', 'Fernández Ruiz', 'carlos.fernandez@ejemplo.com', '611000102'),
('Lucía', 'Pérez Díaz', 'lucia.perez@ejemplo.com', '611000103'),
('Javier', 'Rodríguez Vega', 'javier.rodriguez@ejemplo.com', '611000104'),
('Sofía', 'Hernández Mora', 'sofia.hernandez@ejemplo.com', '611000105'),
('Pablo', 'Jiménez Castro', 'pablo.jimenez@ejemplo.com', '611000106'),
('Elena', 'Moreno Ortiz', 'elena.moreno@ejemplo.com', '611000107'),
('Diego', 'Álvarez Romero', 'diego.alvarez@ejemplo.com', '611000108'),
('Carmen', 'Navarro Gil', 'carmen.navarro@ejemplo.com', '611000109'),
('Hugo', 'Torres Ramos', 'hugo.torres@ejemplo.com', '611000110'),
('Paula', 'Domínguez Serrano', 'paula.dominguez@ejemplo.com', '611000111'),
('Álvaro', 'Vázquez Molina', 'alvaro.vazquez@ejemplo.com', '611000112'),
('Irene', 'Blanco Suárez', 'irene.blanco@ejemplo.com', '611000113'),
('Daniel', 'Castillo Ortega', 'daniel.castillo@ejemplo.com', '611000114'),
('Nerea', 'Rubio Delgado', 'nerea.rubio@ejemplo.com', '611000115'),
('Sergio', 'Marín Sanz', 'sergio.marin@ejemplo.com', '611000116'),
('Claudia', 'Iglesias Medina', 'claudia.iglesias@ejemplo.com', '611000117'),
('Tomás', 'Santos Garrido', 'tomas.santos@ejemplo.com', '611000118'),
('Alba', 'Cortés Lozano', 'alba.cortes@ejemplo.com', '611000119'),
('Miguel', 'Guerrero Cano', 'miguel.guerrero@ejemplo.com', '611000120'),
('Inês', 'Ferreira Silva', 'ines.ferreira@ejemplo.com', '912000121'),
('João', 'Costa Pereira', 'joao.costa@ejemplo.com', '912000122'),
('Beatriz', 'Oliveira Santos', 'beatriz.oliveira@ejemplo.com', '912000123'),
('Rui', 'Almeida Sousa', 'rui.almeida@ejemplo.com', '912000124'),
('Mariana', 'Rodrigues Lopes', 'mariana.rodrigues@ejemplo.com', '912000125'),
('Tiago', 'Martins Gomes', 'tiago.martins@ejemplo.com', NULL),
('Ana', 'Carvalho Ribeiro', 'ana.carvalho@ejemplo.com', NULL);

INSERT INTO autores (nombre, nacionalidad, fecha_nacimiento) VALUES
('Gabriel García Márquez', 'Colombiana', '1927-03-06'),
('Carlos Ruiz Zafón', 'Española', '1964-09-25'),
('George Orwell', 'Británica', '1903-06-25'),
('José Saramago', 'Portuguesa', '1922-11-16'),
('Fernando Pessoa', 'Portuguesa', '1888-06-13'),
('Miguel de Cervantes', 'Española', '1547-09-29'),
('Jane Austen', 'Británica', '1775-12-16'),
('Franz Kafka', 'Checa', '1883-07-03'),
('Isabel Allende', 'Chilena', '1942-08-02'),
('Julio Cortázar', 'Argentina', '1914-08-26'),
('Jorge Luis Borges', 'Argentina', '1899-08-24'),
('Mario Vargas Llosa', 'Peruana', '1936-03-28'),
('Agatha Christie', 'Británica', '1890-09-15'),
('J. R. R. Tolkien', 'Británica', '1892-01-03'),
('Haruki Murakami', 'Japonesa', '1949-01-12'),
('Albert Camus', 'Francesa', '1913-11-07'),
('Fiódor Dostoievski', 'Rusa', '1821-11-11'),
('León Tolstói', 'Rusa', '1828-09-09'),
('Ernest Hemingway', 'Estadounidense', '1899-07-21'),
('Virginia Woolf', 'Británica', '1882-01-25'),
('Federico García Lorca', 'Española', '1898-06-05'),
('Eça de Queirós', 'Portuguesa', '1845-11-25'),
('Umberto Eco', 'Italiana', '1932-01-05'),
('Mary Shelley', 'Británica', '1797-08-30'),
('Herman Melville', 'Estadounidense', '1819-08-01'),
('Victor Hugo', 'Francesa', '1802-02-26'),
('Arturo Pérez-Reverte', 'Española', '1951-11-25'),
('Almudena Grandes', 'Española', '1960-05-07'),
('Paulo Coelho', 'Brasileña', '1947-08-24'),
('Antoine de Saint-Exupéry', 'Francesa', '1900-06-29');

-- disponible = FALSE en los libros que tienen un préstamo sin devolver

INSERT INTO libros (titulo, isbn, genero, anio_publicacion, disponible, id_autor) VALUES
('Cien años de soledad', '978-0307474728', 'Realismo mágico', 1967, TRUE, 1),
('La sombra del viento', '978-8408163381', 'Misterio', 2001, FALSE, 2),
('1984', '978-0451524935', 'Ciencia ficción', 1949, TRUE, 3),
('Rebelión en la granja', '978-84-0100-000-9', 'Sátira', 1945, TRUE, 3),
('Crónica de una muerte anunciada', '978-84-0100-000-8', 'Novela', 1981, TRUE, 1),
('Ensayo sobre la ceguera', '978-84-0100-000-7', 'Novela', 1995, TRUE, 4),
('El libro del desasosiego', '978-84-0100-000-6', 'Prosa poética', 1982, TRUE, 5),
('Don Quijote de la Mancha', '978-84-0100-000-5', 'Novela', 1605, FALSE, 6),
('Orgullo y prejuicio', '978-84-0100-000-4', 'Romance', 1813, TRUE, 7),
('La metamorfosis', '978-84-0100-001-0', 'Novela corta', 1915, TRUE, 8),
('La casa de los espíritus', '978-84-0100-001-9', 'Realismo mágico', 1982, TRUE, 9),
('Rayuela', '978-84-0100-001-8', 'Novela', 1963, TRUE, 10),
('Ficciones', '978-84-0100-001-7', 'Cuentos', 1944, TRUE, 11),
('La ciudad y los perros', '978-84-0100-001-6', 'Novela', 1963, TRUE, 12),
('Asesinato en el Orient Express', '978-84-0100-001-5', 'Misterio', 1934, FALSE, 13),
('La Comunidad del Anillo', '978-84-0100-001-4', 'Fantasía', 1954, TRUE, 14),
('Tokio Blues', '978-84-0100-001-3', 'Novela', 1987, TRUE, 15),
('El extranjero', '978-84-0100-001-2', 'Novela', 1942, TRUE, 16),
('Crimen y castigo', '978-84-0100-001-1', 'Novela', 1866, FALSE, 17),
('Guerra y paz', '978-84-0100-002-7', 'Novela histórica', 1869, FALSE, 18),
('El viejo y el mar', '978-84-0100-002-6', 'Novela corta', 1952, FALSE, 19),
('La señora Dalloway', '978-84-0100-002-5', 'Novela', 1925, FALSE, 20),
('La casa de Bernarda Alba', '978-84-0100-002-4', 'Teatro', 1945, FALSE, 21),
('Os Maias', '978-84-0100-002-3', 'Novela', 1888, FALSE, 22),
('El nombre de la rosa', '978-84-0100-002-2', 'Novela histórica', 1980, FALSE, 23),
('Frankenstein', '978-84-0100-002-1', 'Terror', 1818, TRUE, 24),
('Moby Dick', '978-84-0100-002-0', 'Aventura', 1851, TRUE, 25),
('Los miserables', '978-84-0100-002-9', 'Novela histórica', 1862, TRUE, 26),
('El club Dumas', '978-84-0100-002-8', 'Misterio', 1993, TRUE, 27),
('El principito', '978-84-0100-003-4', 'Fábula', 1943, FALSE, 30);

INSERT INTO prestamos (id_usuario, id_libro, fecha_prestamo, fecha_devolucion_prevista, devuelto) VALUES
(1, 2, '2026-11-10', '2026-11-24', FALSE),
(2, 1, '2026-10-01', '2026-10-15', TRUE),
(3, 3, '2026-09-02', '2026-09-16', TRUE),
(4, 4, '2026-09-05', '2026-09-19', TRUE),
(5, 5, '2026-09-08', '2026-09-22', TRUE),
(6, 6, '2026-09-12', '2026-09-26', TRUE),
(7, 7, '2026-09-15', '2026-09-29', TRUE),
(8, 8, '2026-09-20', '2026-10-04', TRUE),
(9, 9, '2026-09-25', '2026-10-09', TRUE),
(10, 10, '2026-10-02', '2026-10-16', TRUE),
(11, 11, '2026-10-05', '2026-10-19', TRUE),
(12, 12, '2026-10-08', '2026-10-22', TRUE),
(13, 13, '2026-10-12', '2026-10-26', TRUE),
(14, 14, '2026-10-15', '2026-10-29', TRUE),
(15, 15, '2026-10-20', '2026-11-03', TRUE),
(1, 3, '2026-10-22', '2026-11-05', TRUE),
(2, 9, '2026-10-25', '2026-11-08', TRUE),
(16, 16, '2026-11-02', '2026-11-16', TRUE),
(17, 17, '2026-11-04', '2026-11-18', TRUE),
(18, 18, '2026-11-06', '2026-11-20', TRUE),
(19, 19, '2026-11-12', '2026-11-26', FALSE),
(20, 20, '2026-11-14', '2026-11-28', FALSE),
(21, 21, '2026-11-16', '2026-11-30', FALSE),
(22, 22, '2026-11-18', '2026-12-02', FALSE),
(23, 23, '2026-11-20', '2026-12-04', FALSE),
(24, 24, '2026-11-23', '2026-12-07', FALSE),
(25, 25, '2026-11-25', '2026-12-09', FALSE),
(1, 15, '2026-11-26', '2026-12-10', FALSE),
(26, 8, '2026-11-28', '2026-12-12', FALSE),
(3, 30, '2026-12-01', '2026-12-15', FALSE);
