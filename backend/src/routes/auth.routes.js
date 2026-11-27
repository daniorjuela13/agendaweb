// Rutas de autenticación: inicio de sesión
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { verificarToken } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login  -> recibe correo y contraseña, devuelve un token
router.post('/login', async (req, res) => {
  const { correo, contrasena } = req.body;
  if (!correo || !contrasena) {
    return res.status(400).json({ mensaje: 'Correo y contraseña son obligatorios' });
  }

  const [filas] = await pool.query(
    'SELECT * FROM usuarios WHERE correo = ? AND activo = 1',
    [correo]
  );
  const usuario = filas[0];

  if (!usuario || !(await bcrypt.compare(contrasena, usuario.contrasena))) {
    return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
  }

  const datos = { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol };
  const token = jwt.sign(datos, process.env.JWT_SECRET, { expiresIn: '8h' });

  res.json({ token, usuario: datos });
});

// GET /api/auth/perfil -> devuelve los datos del usuario que tiene la sesión
router.get('/perfil', verificarToken, (req, res) => {
  res.json(req.usuario);
});

module.exports = router;
