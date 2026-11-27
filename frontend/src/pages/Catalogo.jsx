// Profesionales y servicios (solo administrador).
// Un mismo componente reutilizable sirve para las dos tablas.
import { useEffect, useState } from 'react';
import api, { mensajeError } from '../api/axios';

function TablaCatalogo({ titulo, recurso, campos }) {
  const vacio = Object.fromEntries(campos.map((c) => [c.nombre, '']));
  const [registros, setRegistros] = useState([]);
  const [nuevo, setNuevo] = useState(vacio);
  const [mensaje, setMensaje] = useState(null);

  async function cargar() {
    const { data } = await api.get(`/${recurso}`);
    setRegistros(data);
  }

  useEffect(() => {
    cargar().catch((err) => setMensaje({ tipo: 'error', texto: mensajeError(err) }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function guardar(e) {
    e.preventDefault();
    try {
      await api.post(`/${recurso}`, nuevo);
      setNuevo(vacio);
      setMensaje({ tipo: 'exito', texto: 'Guardado' });
      cargar();
    } catch (err) {
      setMensaje({ tipo: 'error', texto: mensajeError(err) });
    }
  }

  async function desactivar(id) {
    await api.delete(`/${recurso}/${id}`);
    cargar();
  }

  return (
    <div className="tarjeta">
      <h3>{titulo}</h3>
      {mensaje && <p className={mensaje.tipo}>{mensaje.texto}</p>}
      <table>
        <thead>
          <tr>{campos.map((c) => <th key={c.nombre}>{c.etiqueta}</th>)}<th></th></tr>
        </thead>
        <tbody>
          {registros.map((r) => (
            <tr key={r.id}>
              {campos.map((c) => <td key={c.nombre}>{r[c.nombre]}</td>)}
              <td><button className="peligro" onClick={() => desactivar(r.id)}>Desactivar</button></td>
            </tr>
          ))}
        </tbody>
      </table>

      <form className="fila-form" onSubmit={guardar}>
        {campos.map((c) => (
          <input
            key={c.nombre}
            type={c.tipo || 'text'}
            placeholder={c.etiqueta}
            value={nuevo[c.nombre]}
            onChange={(e) => setNuevo({ ...nuevo, [c.nombre]: e.target.value })}
            required={c.nombre !== 'telefono'}
          />
        ))}
        <button>Agregar</button>
      </form>
    </div>
  );
}

export default function Catalogo() {
  return (
    <section>
      <h2>Profesionales y servicios</h2>
      <TablaCatalogo
        titulo="Profesionales"
        recurso="profesionales"
        campos={[
          { nombre: 'nombre', etiqueta: 'Nombre' },
          { nombre: 'especialidad', etiqueta: 'Especialidad' },
          { nombre: 'telefono', etiqueta: 'Teléfono' },
        ]}
      />
      <TablaCatalogo
        titulo="Servicios"
        recurso="servicios"
        campos={[
          { nombre: 'nombre', etiqueta: 'Servicio' },
          { nombre: 'duracion_min', etiqueta: 'Duración (min)', tipo: 'number' },
          { nombre: 'precio', etiqueta: 'Precio (COP)', tipo: 'number' },
        ]}
      />
    </section>
  );
}
