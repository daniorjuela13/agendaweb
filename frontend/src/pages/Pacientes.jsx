import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { mensajeError } from '../api/axios';

const vacio = {
  documento: '', nombres: '', apellidos: '', telefono: '', correo: '', fecha_nacimiento: '', autoriza_datos: false,
};

export default function Pacientes() {
  const [pacientes, setPacientes] = useState([]);
  const [buscar, setBuscar] = useState('');
  const [nuevo, setNuevo] = useState(vacio);
  const [mensaje, setMensaje] = useState(null);

  // Busca de nuevo cada vez que cambia el texto (espera 300 ms para no saturar la API)
  useEffect(() => {
    const temporizador = setTimeout(() => {
      api.get('/pacientes', { params: { buscar } })
        .then(({ data }) => setPacientes(data))
        .catch((err) => setMensaje({ tipo: 'error', texto: mensajeError(err) }));
    }, 300);
    return () => clearTimeout(temporizador); // limpieza del efecto
  }, [buscar]);

  async function guardar(e) {
    e.preventDefault();
    try {
      await api.post('/pacientes', nuevo);
      setMensaje({ tipo: 'exito', texto: 'Paciente registrado' });
      setNuevo(vacio);
      const { data } = await api.get('/pacientes', { params: { buscar } });
      setPacientes(data);
    } catch (err) {
      setMensaje({ tipo: 'error', texto: mensajeError(err) });
    }
  }

  const campo = (nombre) => ({
    value: nuevo[nombre],
    onChange: (e) => setNuevo({ ...nuevo, [nombre]: e.target.value }),
  });

  return (
    <section>
      <h2>Pacientes</h2>
      {mensaje && <p className={mensaje.tipo}>{mensaje.texto}</p>}

      <div className="dos-columnas">
        <div className="tarjeta">
          <input
            placeholder="Buscar por documento, nombre o apellido"
            value={buscar}
            onChange={(e) => setBuscar(e.target.value)}
          />
          <table>
            <thead>
              <tr><th>Documento</th><th>Nombre</th><th>Teléfono</th><th></th></tr>
            </thead>
            <tbody>
              {pacientes.map((p) => (
                <tr key={p.id}>
                  <td>{p.documento}</td>
                  <td>{p.nombres} {p.apellidos}</td>
                  <td>{p.telefono}</td>
                  <td><Link to={`/pacientes/${p.id}`}>Ver historial</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form className="tarjeta" onSubmit={guardar}>
          <h3>Registrar paciente</h3>
          <label>Documento<input {...campo('documento')} required /></label>
          <label>Nombres<input {...campo('nombres')} required /></label>
          <label>Apellidos<input {...campo('apellidos')} required /></label>
          <label>Teléfono<input {...campo('telefono')} required /></label>
          <label>Correo<input type="email" {...campo('correo')} /></label>
          <label>Fecha de nacimiento<input type="date" {...campo('fecha_nacimiento')} /></label>
          <label className="check">
            <input
              type="checkbox"
              checked={nuevo.autoriza_datos}
              onChange={(e) => setNuevo({ ...nuevo, autoriza_datos: e.target.checked })}
            />
            El paciente autoriza el tratamiento de sus datos (Ley 1581 de 2012)
          </label>
          <button>Guardar</button>
        </form>
      </div>
    </section>
  );
}
