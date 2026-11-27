// CRUD de pacientes (lo usan el administrador y la recepcionista)
const express = require('express');
const pool = require('../db');

const router = express.Router();

// GET /api/pacientes?buscar=texto  -> lista o busca pacientes
router.get('/', async (req, res) => {
  const buscar = `%${req.query.buscar || ''}%`;
  const [pacientes] = await pool.query(
    `SELECT * FROM pacientes
     WHERE documento LIKE ? OR nombres LIKE ? OR apellidos LIKE ?
     ORDER BY apellidos, nombres`,
    [buscar, buscar, buscar]
  );
  res.json(pacientes);
});

// GET /api/pacientes/:id -> un paciente con su historial de citas
router.get('/:id', async (req, res) => {
  const [filas] = await pool.query('SELECT * FROM pacientes WHERE id = ?', [req.params.id]);
  if (!filas.length) return res.status(404).json({ mensaje: 'Paciente no encontrado' });

  const [historial] = await pool.query(
    `SELECT c.id, c.fecha, c.hora_inicio, c.estado, s.nombre AS servicio, p.nombre AS profesional
     FROM citas c
     JOIN servicios s ON s.id = c.servicio_id
     JOIN profesionales p ON p.id = c.profesional_id
     WHERE c.paciente_id = ?
     ORDER BY c.fecha DESC, c.hora_inicio DESC`,
    [req.params.id]
  );
  res.json({ ...filas[0], historial });
});

// POST /api/pacientes -> registra un paciente
router.post('/', async (req, res) => {
  const { documento, nombres, apellidos, telefono, correo, fecha_nacimiento, autoriza_datos } = req.body;
  if (!documento || !nombres || !apellidos || !telefono) {
    return res.status(400).json({ mensaje: 'Documento, nombres, apellidos y teléfono son obligatorios' });
  }
  if (!autoriza_datos) {
    return res.status(400).json({ mensaje: 'El paciente debe autorizar el tratamiento de datos (Ley 1581 de 2012)' });
  }

  try {
    const [resultado] = await pool.query(
      `INSERT INTO pacientes (documento, nombres, apellidos, telefono, correo, fecha_nacimiento, autoriza_datos)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [documento, nombres, apellidos, telefono, correo || null, fecha_nacimiento || null, 1]
    );
    res.status(201).json({ id: resultado.insertId, mensaje: 'Paciente registrado' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'Ya existe un paciente con ese documento' });
    }
    throw error;
  }
});

// PUT /api/pacientes/:id -> actualiza los datos de un paciente
router.put('/:id', async (req, res) => {
  const { nombres, apellidos, telefono, correo, fecha_nacimiento } = req.body;
  const [resultado] = await pool.query(
    `UPDATE pacientes SET nombres = ?, apellidos = ?, telefono = ?, correo = ?, fecha_nacimiento = ?
     WHERE id = ?`,
    [nombres, apellidos, telefono, correo || null, fecha_nacimiento || null, req.params.id]
  );
  if (!resultado.affectedRows) return res.status(404).json({ mensaje: 'Paciente no encontrado' });
  res.json({ mensaje: 'Paciente actualizado' });
});

module.exports = router;
