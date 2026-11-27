// Agenda de citas: crear, consultar, reprogramar y cambiar de estado.
// Aquí está la regla principal del negocio: un profesional no puede
// tener dos citas que se crucen en el mismo horario.
const express = require('express');
const pool = require('../db');

const router = express.Router();

const ESTADOS = ['programada', 'atendida', 'cancelada', 'inasistencia'];

// Suma minutos a una hora "HH:MM" y devuelve "HH:MM"
function sumarMinutos(hora, minutos) {
  const [h, m] = hora.split(':').map(Number);
  const total = h * 60 + m + Number(minutos);
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

// Devuelve true si el profesional ya tiene una cita que se cruza.
// Dos citas se cruzan cuando una empieza antes de que la otra termine
// y termina después de que la otra empieza.
async function hayCruce({ profesional_id, fecha, hora_inicio, hora_fin, excluirId = 0 }) {
  const [filas] = await pool.query(
    `SELECT id FROM citas
     WHERE profesional_id = ? AND fecha = ? AND estado <> 'cancelada'
       AND hora_inicio < ? AND hora_fin > ? AND id <> ?
     LIMIT 1`,
    [profesional_id, fecha, hora_fin, hora_inicio, excluirId]
  );
  return filas.length > 0;
}

// Calcula la hora de fin según la duración del servicio
async function calcularHoraFin(servicio_id, hora_inicio) {
  const [servicios] = await pool.query('SELECT duracion_min FROM servicios WHERE id = ?', [servicio_id]);
  if (!servicios.length) return null;
  return sumarMinutos(hora_inicio, servicios[0].duracion_min);
}

// GET /api/citas?fecha=2026-12-01&profesional_id=1 -> agenda filtrada
router.get('/', async (req, res) => {
  const condiciones = [];
  const valores = [];
  if (req.query.fecha) { condiciones.push('c.fecha = ?'); valores.push(req.query.fecha); }
  if (req.query.profesional_id) { condiciones.push('c.profesional_id = ?'); valores.push(req.query.profesional_id); }
  if (req.query.estado) { condiciones.push('c.estado = ?'); valores.push(req.query.estado); }
  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

  const [citas] = await pool.query(
    `SELECT c.*,
            CONCAT(pa.nombres, ' ', pa.apellidos) AS paciente,
            pa.telefono AS telefono_paciente,
            pr.nombre AS profesional,
            s.nombre AS servicio
     FROM citas c
     JOIN pacientes pa ON pa.id = c.paciente_id
     JOIN profesionales pr ON pr.id = c.profesional_id
     JOIN servicios s ON s.id = c.servicio_id
     ${where}
     ORDER BY c.fecha, c.hora_inicio`,
    valores
  );
  res.json(citas);
});

// POST /api/citas -> agenda una cita nueva validando disponibilidad
router.post('/', async (req, res) => {
  const { paciente_id, profesional_id, servicio_id, fecha, hora_inicio, notas } = req.body;
  if (!paciente_id || !profesional_id || !servicio_id || !fecha || !hora_inicio) {
    return res.status(400).json({ mensaje: 'Paciente, profesional, servicio, fecha y hora son obligatorios' });
  }

  const hora_fin = await calcularHoraFin(servicio_id, hora_inicio);
  if (!hora_fin) return res.status(400).json({ mensaje: 'El servicio no existe' });

  if (await hayCruce({ profesional_id, fecha, hora_inicio, hora_fin })) {
    return res.status(409).json({ mensaje: 'El profesional ya tiene una cita en ese horario' });
  }

  const [resultado] = await pool.query(
    `INSERT INTO citas (paciente_id, profesional_id, servicio_id, fecha, hora_inicio, hora_fin, notas, creado_por)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [paciente_id, profesional_id, servicio_id, fecha, hora_inicio, hora_fin, notas || null, req.usuario.id]
  );
  res.status(201).json({ id: resultado.insertId, hora_fin, mensaje: 'Cita agendada' });
});

// PUT /api/citas/:id -> reprograma una cita (cambia fecha, hora, profesional o servicio)
router.put('/:id', async (req, res) => {
  const [actuales] = await pool.query('SELECT * FROM citas WHERE id = ?', [req.params.id]);
  if (!actuales.length) return res.status(404).json({ mensaje: 'Cita no encontrada' });

  const cita = { ...actuales[0], ...req.body };
  cita.hora_inicio = String(cita.hora_inicio).slice(0, 5);
  cita.hora_fin = await calcularHoraFin(cita.servicio_id, cita.hora_inicio);

  if (await hayCruce({ ...cita, excluirId: cita.id })) {
    return res.status(409).json({ mensaje: 'El profesional ya tiene una cita en ese horario' });
  }

  await pool.query(
    `UPDATE citas SET profesional_id = ?, servicio_id = ?, fecha = ?, hora_inicio = ?, hora_fin = ?, notas = ?
     WHERE id = ?`,
    [cita.profesional_id, cita.servicio_id, cita.fecha, cita.hora_inicio, cita.hora_fin, cita.notas, cita.id]
  );
  res.json({ mensaje: 'Cita reprogramada' });
});

// PATCH /api/citas/:id/estado -> marca la cita como atendida, cancelada o inasistencia
router.patch('/:id/estado', async (req, res) => {
  const { estado } = req.body;
  if (!ESTADOS.includes(estado)) {
    return res.status(400).json({ mensaje: `Estado inválido. Use: ${ESTADOS.join(', ')}` });
  }
  const [resultado] = await pool.query('UPDATE citas SET estado = ? WHERE id = ?', [estado, req.params.id]);
  if (!resultado.affectedRows) return res.status(404).json({ mensaje: 'Cita no encontrada' });
  res.json({ mensaje: `Cita marcada como ${estado}` });
});

module.exports = router;
