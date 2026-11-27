// Documentación de la API en formato OpenAPI 3.0.
// swagger-ui-express la muestra como página interactiva en /api/docs
const cita = {
  type: 'object',
  properties: {
    paciente_id: { type: 'integer', example: 1 },
    profesional_id: { type: 'integer', example: 1 },
    servicio_id: { type: 'integer', example: 2 },
    fecha: { type: 'string', format: 'date', example: '2026-12-01' },
    hora_inicio: { type: 'string', example: '09:00' },
    notas: { type: 'string', example: 'Primera vez' },
  },
  required: ['paciente_id', 'profesional_id', 'servicio_id', 'fecha', 'hora_inicio'],
};

const paciente = {
  type: 'object',
  properties: {
    documento: { type: 'string', example: '1040404040' },
    nombres: { type: 'string', example: 'Sofía' },
    apellidos: { type: 'string', example: 'López' },
    telefono: { type: 'string', example: '3137778899' },
    correo: { type: 'string', example: 'sofia@correo.com' },
    fecha_nacimiento: { type: 'string', format: 'date', example: '1995-04-20' },
    autoriza_datos: { type: 'boolean', example: true },
  },
  required: ['documento', 'nombres', 'apellidos', 'telefono', 'autoriza_datos'],
};

const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer' } };

// Respuestas comunes
const r = {
  ok: { description: 'Operación exitosa' },
  creado: { description: 'Registro creado' },
  invalido: { description: 'Datos incompletos o inválidos' },
  sinSesion: { description: 'No ha iniciado sesión' },
  sinPermiso: { description: 'El rol no tiene permiso' },
  noExiste: { description: 'No encontrado' },
};

// Genera la documentación de profesionales y servicios (comparten la misma forma)
function catalogo(tag, ejemplo) {
  const esquema = { type: 'object', properties: ejemplo };
  return {
    [`/${tag}`]: {
      get: { tags: [tag], summary: `Listar ${tag} activos`, responses: { 200: r.ok } },
      post: {
        tags: [tag], summary: `Crear (solo admin)`,
        requestBody: { required: true, content: { 'application/json': { schema: esquema } } },
        responses: { 201: r.creado, 400: r.invalido, 403: r.sinPermiso },
      },
    },
    [`/${tag}/{id}`]: {
      put: {
        tags: [tag], summary: 'Actualizar (solo admin)', parameters: [idParam],
        requestBody: { content: { 'application/json': { schema: esquema } } },
        responses: { 200: r.ok, 404: r.noExiste },
      },
      delete: { tags: [tag], summary: 'Desactivar (solo admin)', parameters: [idParam], responses: { 200: r.ok } },
    },
  };
}

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'AgendaWeb API',
    version: '1.0.0',
    description:
      'API REST del sistema de agendamiento de citas del Centro Estético Armonía. ' +
      'Primero use **POST /auth/login**, copie el token y péguelo en el botón **Authorize**.',
  },
  servers: [{ url: '/api' }],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/auth/login': {
      post: {
        tags: ['auth'], summary: 'Iniciar sesión', security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  correo: { type: 'string', example: 'admin@armonia.com' },
                  contrasena: { type: 'string', example: 'Admin123*' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Devuelve el token y los datos del usuario' }, 401: { description: 'Credenciales incorrectas' } },
      },
    },
    '/auth/perfil': {
      get: { tags: ['auth'], summary: 'Datos del usuario con sesión', responses: { 200: r.ok, 401: r.sinSesion } },
    },
    '/pacientes': {
      get: {
        tags: ['pacientes'], summary: 'Listar o buscar pacientes',
        parameters: [{ name: 'buscar', in: 'query', schema: { type: 'string' }, description: 'Documento, nombre o apellido' }],
        responses: { 200: r.ok },
      },
      post: {
        tags: ['pacientes'], summary: 'Registrar paciente',
        requestBody: { required: true, content: { 'application/json': { schema: paciente } } },
        responses: { 201: r.creado, 400: r.invalido, 409: { description: 'Documento repetido' } },
      },
    },
    '/pacientes/{id}': {
      get: { tags: ['pacientes'], summary: 'Paciente con su historial de citas', parameters: [idParam], responses: { 200: r.ok, 404: r.noExiste } },
      put: {
        tags: ['pacientes'], summary: 'Actualizar paciente', parameters: [idParam],
        requestBody: { content: { 'application/json': { schema: paciente } } },
        responses: { 200: r.ok, 404: r.noExiste },
      },
    },
    ...catalogo('profesionales', {
      nombre: { type: 'string', example: 'Diana Castro' },
      especialidad: { type: 'string', example: 'Esteticista' },
      telefono: { type: 'string', example: '3009998877' },
    }),
    ...catalogo('servicios', {
      nombre: { type: 'string', example: 'Peeling químico' },
      duracion_min: { type: 'integer', example: 45 },
      precio: { type: 'number', example: 150000 },
    }),
    '/citas': {
      get: {
        tags: ['citas'], summary: 'Consultar la agenda',
        parameters: [
          { name: 'fecha', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'profesional_id', in: 'query', schema: { type: 'integer' } },
          { name: 'estado', in: 'query', schema: { type: 'string', enum: ['programada', 'atendida', 'cancelada', 'inasistencia'] } },
        ],
        responses: { 200: r.ok },
      },
      post: {
        tags: ['citas'], summary: 'Agendar cita (valida que no haya cruce de horario)',
        requestBody: { required: true, content: { 'application/json': { schema: cita } } },
        responses: { 201: r.creado, 400: r.invalido, 409: { description: 'El profesional ya tiene una cita en ese horario' } },
      },
    },
    '/citas/{id}': {
      put: {
        tags: ['citas'], summary: 'Reprogramar cita', parameters: [idParam],
        requestBody: { content: { 'application/json': { schema: cita } } },
        responses: { 200: r.ok, 404: r.noExiste, 409: { description: 'Cruce de horario' } },
      },
    },
    '/citas/{id}/estado': {
      patch: {
        tags: ['citas'], summary: 'Cambiar estado de la cita', parameters: [idParam],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { estado: { type: 'string', enum: ['programada', 'atendida', 'cancelada', 'inasistencia'] } },
              },
            },
          },
        },
        responses: { 200: r.ok, 400: r.invalido, 404: r.noExiste },
      },
    },
    '/reportes/resumen': {
      get: {
        tags: ['reportes'], summary: 'Resumen de citas (solo admin)',
        parameters: [
          { name: 'desde', in: 'query', schema: { type: 'string', format: 'date' } },
          { name: 'hasta', in: 'query', schema: { type: 'string', format: 'date' } },
        ],
        responses: { 200: r.ok, 403: r.sinPermiso },
      },
    },
    '/usuarios': {
      get: { tags: ['usuarios'], summary: 'Listar usuarios (solo admin)', responses: { 200: r.ok, 403: r.sinPermiso } },
      post: {
        tags: ['usuarios'], summary: 'Crear usuario (solo admin)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  nombre: { type: 'string', example: 'Paula Recepción' },
                  correo: { type: 'string', example: 'paula@armonia.com' },
                  contrasena: { type: 'string', example: 'Clave123*' },
                  rol: { type: 'string', enum: ['admin', 'recepcionista'] },
                },
              },
            },
          },
        },
        responses: { 201: r.creado, 400: r.invalido, 409: { description: 'Correo repetido' } },
      },
    },
    '/usuarios/{id}/activo': {
      patch: {
        tags: ['usuarios'], summary: 'Activar o desactivar usuario (solo admin)', parameters: [idParam],
        requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { activo: { type: 'boolean' } } } } } },
        responses: { 200: r.ok },
      },
    },
  },
};
