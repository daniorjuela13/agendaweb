-- =========================================================
-- AgendaWeb - Base de datos MySQL
-- Sistema web de agendamiento de citas - Centro Estético Armonía
-- Ejecutar en MySQL Workbench, phpMyAdmin o en consola:
--   mysql -u root -p < database/agendaweb.sql
-- =========================================================

DROP DATABASE IF EXISTS agendaweb;
CREATE DATABASE agendaweb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE agendaweb;

-- Usuarios del sistema: solo dos roles (admin y recepcionista)
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(120) NOT NULL UNIQUE,
  contrasena VARCHAR(255) NOT NULL,          -- guardada cifrada con bcrypt
  rol ENUM('admin', 'recepcionista') NOT NULL DEFAULT 'recepcionista',
  activo TINYINT(1) NOT NULL DEFAULT 1,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pacientes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  documento VARCHAR(20) NOT NULL UNIQUE,
  nombres VARCHAR(100) NOT NULL,
  apellidos VARCHAR(100) NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  correo VARCHAR(120),
  fecha_nacimiento DATE,
  autoriza_datos TINYINT(1) NOT NULL DEFAULT 0, -- autorización Ley 1581 de 2012
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE profesionales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  especialidad VARCHAR(80) NOT NULL,
  telefono VARCHAR(20),
  activo TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE servicios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  duracion_min INT NOT NULL,                 -- duración en minutos
  precio DECIMAL(10, 2) NOT NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE citas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  paciente_id INT NOT NULL,
  profesional_id INT NOT NULL,
  servicio_id INT NOT NULL,
  fecha DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  estado ENUM('programada', 'atendida', 'cancelada', 'inasistencia') NOT NULL DEFAULT 'programada',
  notas VARCHAR(255),
  creado_por INT,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (profesional_id) REFERENCES profesionales(id),
  FOREIGN KEY (servicio_id) REFERENCES servicios(id),
  FOREIGN KEY (creado_por) REFERENCES usuarios(id),
  INDEX idx_agenda (profesional_id, fecha)
);

-- ---------------------------------------------------------
-- Datos de ejemplo
-- (los usuarios se crean con: npm run seed, para cifrar la contraseña)
-- ---------------------------------------------------------
INSERT INTO profesionales (nombre, especialidad, telefono) VALUES
  ('Laura Gómez', 'Esteticista', '3001112233'),
  ('Andrés Rojas', 'Fisioterapeuta', '3002223344'),
  ('Camila Torres', 'Esteticista', '3003334455');

INSERT INTO servicios (nombre, duracion_min, precio) VALUES
  ('Limpieza facial profunda', 60, 120000),
  ('Masaje relajante', 45, 90000),
  ('Drenaje linfático', 60, 110000),
  ('Valoración inicial', 30, 0);

INSERT INTO pacientes (documento, nombres, apellidos, telefono, correo, autoriza_datos) VALUES
  ('1010101010', 'María', 'Pérez', '3104445566', 'maria.perez@correo.com', 1),
  ('1020202020', 'Juliana', 'Martínez', '3115556677', 'juliana.m@correo.com', 1),
  ('1030303030', 'Carlos', 'Ramírez', '3126667788', NULL, 1);
