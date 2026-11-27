// Estructura común: barra de navegación + contenido de la página actual
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { usuario, esAdmin, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  function salir() {
    cerrarSesion();
    navigate('/login');
  }

  return (
    <>
      <header className="barra">
        <span className="marca">AgendaWeb</span>
        <nav>
          <NavLink to="/agenda">Agenda</NavLink>
          <NavLink to="/pacientes">Pacientes</NavLink>
          {esAdmin && <NavLink to="/catalogo">Profesionales y servicios</NavLink>}
          {esAdmin && <NavLink to="/reportes">Reportes</NavLink>}
        </nav>
        <div className="usuario">
          <span>
            {usuario.nombre} · {esAdmin ? 'Administrador' : 'Recepcionista'}
          </span>
          <button className="secundario" onClick={salir}>Salir</button>
        </div>
      </header>
      <main className="contenido">
        <Outlet />
      </main>
    </>
  );
}
