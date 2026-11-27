// Context API: comparte el usuario con sesión con toda la aplicación,
// sin tener que pasarlo de componente en componente (props).
import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // useState: guarda el usuario (se recupera de localStorage al recargar)
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('usuario');
    return guardado ? JSON.parse(guardado) : null;
  });

  // useEffect: cada vez que cambia el usuario, se sincroniza con localStorage
  useEffect(() => {
    if (usuario) localStorage.setItem('usuario', JSON.stringify(usuario));
    else localStorage.removeItem('usuario');
  }, [usuario]);

  async function iniciarSesion(correo, contrasena) {
    const { data } = await api.post('/auth/login', { correo, contrasena });
    localStorage.setItem('token', data.token);
    setUsuario(data.usuario);
  }

  function cerrarSesion() {
    localStorage.removeItem('token');
    setUsuario(null);
  }

  const valor = {
    usuario,
    esAdmin: usuario?.rol === 'admin',
    iniciarSesion,
    cerrarSesion,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

// Hook personalizado que usa useContext para leer la sesión desde cualquier componente
export function useAuth() {
  return useContext(AuthContext);
}
