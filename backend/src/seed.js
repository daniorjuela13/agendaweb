// Crea los dos usuarios iniciales con contraseñas cifradas.
// Ejecutar una sola vez después de cargar database/agendaweb.sql:
//   npm run seed
const bcrypt = require('bcryptjs');
const pool = require('./db');

async function main() {
  const usuarios = [
    { nombre: 'Administradora', correo: 'admin@armonia.com', contrasena: 'Admin123*', rol: 'admin' },
    { nombre: 'Recepción', correo: 'recepcion@armonia.com', contrasena: 'Recep123*', rol: 'recepcionista' },
  ];

  for (const u of usuarios) {
    const hash = await bcrypt.hash(u.contrasena, 10);
    await pool.query(
      `INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE contrasena = VALUES(contrasena), rol = VALUES(rol)`,
      [u.nombre, u.correo, hash, u.rol]
    );
    console.log(`Usuario listo: ${u.correo} / ${u.contrasena} (${u.rol})`);
  }
  await pool.end();
}

main().catch((error) => {
  console.error('No se pudieron crear los usuarios:', error.message);
  process.exit(1);
});
