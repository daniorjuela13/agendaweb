// Rutas y navegación de la aplicación con React Router
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import RutaProtegida from './components/RutaProtegida';
import Login from './pages/Login';
import Agenda from './pages/Agenda';
import Pacientes from './pages/Pacientes';
import DetallePaciente from './pages/DetallePaciente';
import Catalogo from './pages/Catalogo';
import Reportes from './pages/Reportes';
import NoEncontrada from './pages/NoEncontrada';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Rutas para cualquier usuario con sesión */}
      <Route element={<RutaProtegida />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/agenda" replace />} />
          <Route path="/agenda" element={<Agenda />} />
          <Route path="/pacientes" element={<Pacientes />} />
          <Route path="/pacientes/:id" element={<DetallePaciente />} />

          {/* Rutas solo para el administrador */}
          <Route element={<RutaProtegida soloAdmin />}>
            <Route path="/catalogo" element={<Catalogo />} />
            <Route path="/reportes" element={<Reportes />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NoEncontrada />} />
    </Routes>
  );
}
