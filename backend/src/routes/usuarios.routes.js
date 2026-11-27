// Gestión de usuarios del sistema (solo administrador)
const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db');

const router = express.Router();

// GET /api/usuarios -> lista los usuarios (sin la contraseña)
router.get('/', async (req, res) => {
  const [usuarios] = await pool.query(
    'SELECT id, nombre, correo, rol, activo FROM usuarios ORDER BY nombre'
  );
  res.json(usuarios);
});

// POST /api/usuarios -> crea un usuario con contraseña cifrada
router.post('/', async (req, res) => {
  const { nombre, correo, contrasena, rol } = req.body;
  if (!nombre || !correo || !contrasena || !['admin', 'recepcionista'].includes(rol)) {
    return res.status(400).json({ mensaje: 'Nombre, correo, contraseña y rol (admin o recepcionista) son obligatorios' });
  }
  const hash = await bcrypt.hash(contrasena, 10);
  try {
    const [resultado] = await pool.query(
      'INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)',
      [nombre, correo, hash, rol]
    );
    res.status(201).json({ id: resultado.insertId, mensaje: 'Usuario creado' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'Ya existe un usuario con ese correo' });
    }
    throw error;
  }
});

// PATCH /api/usuarios/:id/activo -> activa o desactiva un usuario
router.patch('/:id/activo', async (req, res) => {
  await pool.query('UPDATE usuarios SET activo = ? WHERE id = ?', [req.body.activo ? 1 : 0, req.params.id]);
  res.json({ mensaje: 'Usuario actualizado' });
});

module.exports = router;
