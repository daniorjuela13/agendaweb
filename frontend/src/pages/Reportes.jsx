import { useEffect, useState } from 'react';
import api, { mensajeError } from '../api/axios';

const hoy = new Date().toLocaleDateString('en-CA'); // fecha local YYYY-MM-DD

export default function Reportes() {
  const [desde, setDesde] = useState(`${hoy.slice(0, 7)}-01`);
  const [hasta, setHasta] = useState(hoy);
  const [reporte, setReporte] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/reportes/resumen', { params: { desde, hasta } })
      .then(({ data }) => setReporte(data))
      .catch((err) => setError(mensajeError(err)));
  }, [desde, hasta]);

  const total = (estado) => reporte?.porEstado.find((e) => e.estado === estado)?.total || 0;

  return (
    <section>
      <h2>Reportes</h2>
      <div className="filtros">
        <label>Desde<input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} /></label>
        <label>Hasta<input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} /></label>
      </div>
      {error && <p className="error">{error}</p>}

      {reporte && (
        <>
          <div className="indicadores">
            {['programada', 'atendida', 'cancelada', 'inasistencia'].map((e) => (
              <div key={e} className="tarjeta indicador">
                <strong>{total(e)}</strong>
                <span>{e}</span>
              </div>
            ))}
          </div>

          <div className="dos-columnas">
            <div className="tarjeta">
              <h3>Por profesional</h3>
              <table>
                <thead><tr><th>Profesional</th><th>Total</th><th>Atendidas</th><th>Canceladas</th><th>Inasistencias</th></tr></thead>
                <tbody>
                  {reporte.porProfesional.map((p) => (
                    <tr key={p.profesional}>
                      <td>{p.profesional}</td><td>{p.total}</td>
                      <td>{p.atendidas || 0}</td><td>{p.canceladas || 0}</td><td>{p.inasistencias || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="tarjeta">
              <h3>Por servicio</h3>
              <table>
                <thead><tr><th>Servicio</th><th>Citas</th></tr></thead>
                <tbody>
                  {reporte.porServicio.map((s) => (
                    <tr key={s.servicio}><td>{s.servicio}</td><td>{s.total}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
