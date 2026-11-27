# AgendaWeb · Sistema web de agendamiento de citas

Aplicación web para el **Centro Estético Armonía** (organización de ejemplo) que permite registrar pacientes,
administrar profesionales y servicios, agendar citas sin cruces de horario y consultar reportes.

Proyecto del módulo **Aplicación Web II**.

| Capa | Tecnologías |
| --- | --- |
| Frontend | ReactJS (Vite), React Router, Axios, Hooks y Context API |
| Backend | Node.js, Express, API REST documentada con Swagger (OpenAPI 3) |
| Base de datos | MySQL |
| Seguridad | Contraseñas cifradas con bcrypt, sesiones con JWT, permisos por rol |

Roles: **administrador** (todo) y **recepcionista** (agenda y pacientes).

## Estructura

```
agendaweb/
├── database/agendaweb.sql      # Script de la base de datos con datos de ejemplo
├── backend/                    # API REST (Express)
│   └── src/
│       ├── server.js           # Arranque, rutas y Swagger en /api/docs
│       ├── swagger.js          # Documentación OpenAPI
│       ├── db.js               # Conexión a MySQL
│       ├── seed.js             # Crea los usuarios iniciales
│       ├── middleware/auth.js  # Verificación de token y de rol
│       └── routes/             # auth, pacientes, profesionales/servicios, citas, reportes, usuarios
└── frontend/                   # Interfaz en React
    └── src/
        ├── api/axios.js        # Cliente HTTP con interceptores
        ├── context/AuthContext.jsx
        ├── components/         # Layout (menú) y RutaProtegida
        └── pages/              # Login, Agenda, Pacientes, DetallePaciente, Catalogo, Reportes
```

## Cómo ejecutarlo en su computador

Requisitos: [Node.js 20 o superior](https://nodejs.org) y MySQL 8 (por ejemplo con XAMPP o MySQL Workbench).

### 1. Base de datos

```bash
mysql -u root -p < database/agendaweb.sql
```

(O abra `database/agendaweb.sql` en phpMyAdmin / MySQL Workbench y ejecútelo.)

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env      # en Windows: copy .env.example .env  → luego ajuste usuario y clave de MySQL
npm run seed              # crea los usuarios de prueba
npm run dev
```

- API: http://localhost:4000/api
- Documentación Swagger: **http://localhost:4000/api/docs**

### 3. Frontend

En otra terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Abra http://localhost:5173

### Usuarios de prueba

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@armonia.com | Admin123* |
| Recepcionista | recepcion@armonia.com | Recep123* |

## Probar la API con Swagger

1. Abra http://localhost:4000/api/docs
2. En **POST /auth/login** pulse *Try it out* → *Execute* y copie el `token` de la respuesta.
3. Pulse **Authorize**, pegue el token y confirme.
4. Pruebe, por ejemplo, **POST /citas** dos veces con el mismo profesional, fecha y hora: la segunda vez la API responde **409** porque hay cruce de horario.

## Despliegue

- **Base de datos:** MySQL en la nube (Railway, Aiven u otro). Ejecute allí `database/agendaweb.sql`.
- **Backend:** Render o Railway → carpeta `backend`, comando de inicio `npm start`, y variables de entorno iguales a `.env.example` (con los datos de la base en la nube y `FRONTEND_URL` con la URL pública del frontend).
- **Frontend:** Vercel o Netlify → carpeta `frontend`, comando `npm run build`, carpeta de salida `dist`, variable `VITE_API_URL` = URL pública del backend + `/api`. El archivo `vercel.json` hace que las rutas de React funcionen al recargar la página.
