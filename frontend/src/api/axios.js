// Cliente HTTP con Axios: todas las peticiones al backend pasan por aquí
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor de petición: agrega el token guardado a cada solicitud
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor de respuesta: si la sesión venció (401), vuelve al login
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname !== '/login') {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Extrae el mensaje de error que envía el backend
export function mensajeError(error) {
  return error.response?.data?.mensaje || 'No fue posible conectar con el servidor';
}

export default api;
