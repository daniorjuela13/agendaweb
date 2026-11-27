// Protege rutas: sin sesión envía al login; si la ruta es solo para admin
// y el usuario es recepcionista, lo devuelve a la agenda.
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RutaProtegida({ soloAdmin = false }) {
  const { usuario, esAdmin } = useAuth();

  if (!usuario) return <Navigate to="/login" replace />;
  if (soloAdmin && !esAdmin) return <Navigate to="/agenda" replace />;

  return <Outlet />;
}
