// Profesionales y servicios: cualquiera con sesión puede consultarlos,
// pero solo el administrador puede crearlos, editarlos o desactivarlos.
const express = require('express');
const pool = require('../db');
const { soloRoles } = require('../middleware/auth');

// Crea un router CRUD para una tabla sencilla.
// "campos" son las columnas que se pueden escribir desde el formulario.
function crearRouterCatalogo(tabla, campos, nombreSingular) {
  const router = express.Router();

  // GET /  -> lista los registros activos (o todos con ?todos=1)
  router.get('/', async (req, res) => {
    const filtro = req.query.todos ? '' : 'WHERE activo = 1';
    const [filas] = await pool.query(`SELECT * FROM ${tabla} ${filtro} ORDER BY nombre`);
    res.json(filas);
  });

  // POST / -> crea un registro (solo admin)
  router.post('/', soloRoles('admin'), async (req, res) => {
    const faltantes = campos.filter((c) => req.body[c] === undefined || req.body[c] === '');
    if (faltantes.length) {
      return res.status(400).json({ mensaje: `Faltan campos: ${faltantes.join(', ')}` });
    }
    const valores = campos.map((c) => req.body[c]);
    const [resultado] = await pool.query(
      `INSERT INTO ${tabla} (${campos.join(', ')}) VALUES (${campos.map(() => '?').join(', ')})`,
      valores
    );
    res.status(201).json({ id: resultado.insertId, mensaje: `${nombreSingular} creado` });
  });

  // PUT /:id -> actualiza un registro (solo admin)
  router.put('/:id', soloRoles('admin'), async (req, res) => {
    const columnas = [...campos, 'activo'].filter((c) => req.body[c] !== undefined);
    if (!columnas.length) return res.status(400).json({ mensaje: 'No hay datos para actualizar' });

    const [resultado] = await pool.query(
      `UPDATE ${tabla} SET ${columnas.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`,
      [...columnas.map((c) => req.body[c]), req.params.id]
    );
    if (!resultado.affectedRows) return res.status(404).json({ mensaje: `${nombreSingular} no encontrado` });
    res.json({ mensaje: `${nombreSingular} actualizado` });
  });

  // DELETE /:id -> no borra: desactiva, para no perder el historial de citas
  router.delete('/:id', soloRoles('admin'), async (req, res) => {
    await pool.query(`UPDATE ${tabla} SET activo = 0 WHERE id = ?`, [req.params.id]);
    res.json({ mensaje: `${nombreSingular} desactivado` });
  });

  return router;
}

module.exports = {
  profesionalesRouter: crearRouterCatalogo('profesionales', ['nombre', 'especialidad', 'telefono'], 'Profesional'),
  serviciosRouter: crearRouterCatalogo('servicios', ['nombre', 'duracion_min', 'precio'], 'Servicio'),
};
