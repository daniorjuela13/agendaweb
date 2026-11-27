// Punto de entrada del backend de AgendaWeb
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');

const documentacion = require('./swagger');
const { verificarToken, soloRoles } = require('./middleware/auth');
const authRoutes = require('./routes/auth.routes');
const pacientesRoutes = require('./routes/pacientes.routes');
const { profesionalesRouter, serviciosRouter } = require('./routes/catalogo.routes');
const citasRoutes = require('./routes/citas.routes');
const reportesRoutes = require('./routes/reportes.routes');
const usuariosRoutes = require('./routes/usuarios.routes');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

// Documentación interactiva de la API (Swagger UI)
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(documentacion));

// Ruta pública
app.use('/api/auth', authRoutes);

// Rutas que requieren sesión (cualquier rol)
app.use('/api/pacientes', verificarToken, pacientesRoutes);
app.use('/api/profesionales', verificarToken, profesionalesRouter);
app.use('/api/servicios', verificarToken, serviciosRouter);
app.use('/api/citas', verificarToken, citasRoutes);

// Rutas solo para el administrador
app.use('/api/reportes', verificarToken, soloRoles('admin'), reportesRoutes);
app.use('/api/usuarios', verificarToken, soloRoles('admin'), usuariosRoutes);

app.get('/', (req, res) => res.json({ api: 'AgendaWeb', documentacion: '/api/docs' }));

// Manejo de errores no controlados (Express 5 envía aquí los errores de funciones async)
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ mensaje: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`API de AgendaWeb en http://localhost:${PORT}`);
  console.log(`Documentación Swagger en http://localhost:${PORT}/api/docs`);
});
