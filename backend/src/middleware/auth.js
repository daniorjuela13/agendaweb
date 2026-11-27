// Middlewares de seguridad: verifican el token y el rol del usuario
const jwt = require('jsonwebtoken');

// Verifica que la petición traiga un token válido en el encabezado
// Authorization: Bearer <token>
function verificarToken(req, res, next) {
  const encabezado = req.headers.authorization || '';
  const token = encabezado.startsWith('Bearer ') ? encabezado.slice(7) : null;

  if (!token) {
    return res.status(401).json({ mensaje: 'Debe iniciar sesión' });
  }

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({ mensaje: 'Sesión inválida o vencida' });
  }
}

// Permite el paso solo a los roles indicados, por ejemplo soloRoles('admin')
function soloRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.usuario.rol)) {
      return res.status(403).json({ mensaje: 'No tiene permiso para esta acción' });
    }
    next();
  };
}

module.exports = { verificarToken, soloRoles };
