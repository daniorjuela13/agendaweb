// Reportes para el administrador
const express = require('express');
const pool = require('../db');

const router = express.Router();

// GET /api/reportes/resumen?desde=2026-12-01&hasta=2026-12-31
// Devuelve el conteo de citas por estado, por profesional y por servicio
router.get('/resumen', async (req, res) => {
  const hoy = new Date().toLocaleDateString('en-CA'); // fecha local YYYY-MM-DD
  const desde = req.query.desde || `${hoy.slice(0, 7)}-01`; // primer día del mes actual
  const hasta = req.query.hasta || hoy;
  const rango = [desde, hasta];

  const [porEstado] = await pool.query(
    `SELECT estado, COUNT(*) AS total FROM citas
     WHERE fecha BETWEEN ? AND ? GROUP BY estado`,
    rango
  );

  const [porProfesional] = await pool.query(
    `SELECT p.nombre AS profesional,
            COUNT(c.id) AS total,
            SUM(c.estado = 'atendida') AS atendidas,
            SUM(c.estado = 'cancelada') AS canceladas,
            SUM(c.estado = 'inasistencia') AS inasistencias
     FROM profesionales p
     LEFT JOIN citas c ON c.profesional_id = p.id AND c.fecha BETWEEN ? AND ?
     GROUP BY p.id ORDER BY total DESC`,
    rango
  );

  const [porServicio] = await pool.query(
    `SELECT s.nombre AS servicio, COUNT(c.id) AS total
     FROM servicios s
     LEFT JOIN citas c ON c.servicio_id = s.id AND c.fecha BETWEEN ? AND ?
     GROUP BY s.id ORDER BY total DESC`,
    rango
  );

  res.json({ desde, hasta, porEstado, porProfesional, porServicio });
});

module.exports = router;
