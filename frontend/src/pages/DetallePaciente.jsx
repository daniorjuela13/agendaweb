// Ruta dinámica /pacientes/:id -> useParams lee el id de la URL
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { mensajeError } from '../api/axios';

export default function DetallePaciente() {
  const { id } = useParams();
  const [paciente, setPaciente] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/pacientes/${id}`)
      .then(({ data }) => setPaciente(data))
      .catch((err) => setError(mensajeError(err)));
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!paciente) return <p className="suave">Cargando…</p>;

  return (
    <section>
      <Link to="/pacientes">← Volver a pacientes</Link>
      <h2>{paciente.nombres} {paciente.apellidos}</h2>
      <p className="suave">
        Documento {paciente.documento} · Tel. {paciente.telefono} {paciente.correo && `· ${paciente.correo}`}
      </p>

      <div className="tarjeta">
        <h3>Historial de citas</h3>
        {paciente.historial.length === 0 ? (
          <p className="suave">Este paciente aún no tiene citas.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Fecha</th><th>Hora</th><th>Servicio</th><th>Profesional</th><th>Estado</th></tr>
            </thead>
            <tbody>
              {paciente.historial.map((c) => (
                <tr key={c.id}>
                  <td>{c.fecha}</td>
                  <td>{c.hora_inicio.slice(0, 5)}</td>
                  <td>{c.servicio}</td>
                  <td>{c.profesional}</td>
                  <td><span className={`estado ${c.estado}`}>{c.estado}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
