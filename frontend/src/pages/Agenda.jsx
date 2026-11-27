// Agenda de citas. Usa useReducer porque la pantalla maneja varios datos
// relacionados (filtros, lista de citas, formulario, mensajes) que cambian juntos.
import { useEffect, useReducer, useState } from 'react';
import api, { mensajeError } from '../api/axios';

const hoy = new Date().toLocaleDateString('en-CA'); // fecha local YYYY-MM-DD

const formularioVacio = { paciente_id: '', profesional_id: '', servicio_id: '', hora_inicio: '', notas: '' };

const estadoInicial = {
  fecha: hoy,
  profesionalId: '',
  citas: [],
  cargando: false,
  formulario: formularioVacio,
  mensaje: null, // { tipo: 'exito' | 'error', texto }
};

// El reducer recibe el estado actual y una acción, y devuelve el nuevo estado
function agendaReducer(estado, accion) {
  switch (accion.type) {
    case 'CAMBIAR_FILTRO':
      return { ...estado, [accion.campo]: accion.valor };
    case 'CARGAR_INICIO':
      return { ...estado, cargando: true };
    case 'CARGAR_EXITO':
      return { ...estado, cargando: false, citas: accion.citas };
    case 'CAMBIAR_CAMPO':
      return { ...estado, formulario: { ...estado.formulario, [accion.campo]: accion.valor } };
    case 'LIMPIAR_FORMULARIO':
      return { ...estado, formulario: formularioVacio };
    case 'MOSTRAR_MENSAJE':
      return { ...estado, cargando: false, mensaje: { tipo: accion.tipo, texto: accion.texto } };
    default:
      return estado;
  }
}

export default function Agenda() {
  const [estado, dispatch] = useReducer(agendaReducer, estadoInicial);
  const [catalogos, setCatalogos] = useState({ pacientes: [], profesionales: [], servicios: [] });
  const { fecha, profesionalId, citas, cargando, formulario, mensaje } = estado;

  // useEffect sin dependencias que cambien: carga las listas una sola vez
  useEffect(() => {
    Promise.all([api.get('/pacientes'), api.get('/profesionales'), api.get('/servicios')])
      .then(([pa, pr, se]) => setCatalogos({ pacientes: pa.data, profesionales: pr.data, servicios: se.data }))
      .catch((err) => dispatch({ type: 'MOSTRAR_MENSAJE', tipo: 'error', texto: mensajeError(err) }));
  }, []);

  // Consulta la agenda del día (con filtro opcional por profesional)
  async function cargarCitas() {
    dispatch({ type: 'CARGAR_INICIO' });
    try {
      const { data } = await api.get('/citas', {
        params: { fecha, profesional_id: profesionalId || undefined },
      });
      dispatch({ type: 'CARGAR_EXITO', citas: data });
    } catch (err) {
      dispatch({ type: 'MOSTRAR_MENSAJE', tipo: 'error', texto: mensajeError(err) });
    }
  }

  // useEffect con dependencias: se vuelve a ejecutar cuando cambia la fecha o el profesional
  useEffect(() => {
    cargarCitas();
  }, [fecha, profesionalId]); // eslint-disable-line react-hooks/exhaustive-deps

  async function agendar(e) {
    e.preventDefault();
    try {
      await api.post('/citas', { ...formulario, fecha });
      dispatch({ type: 'LIMPIAR_FORMULARIO' });
      dispatch({ type: 'MOSTRAR_MENSAJE', tipo: 'exito', texto: 'Cita agendada correctamente' });
      cargarCitas();
    } catch (err) {
      // Si hay cruce de horario, el backend responde 409 con el mensaje
      dispatch({ type: 'MOSTRAR_MENSAJE', tipo: 'error', texto: mensajeError(err) });
    }
  }

  async function cambiarEstado(id, nuevoEstado) {
    try {
      await api.patch(`/citas/${id}/estado`, { estado: nuevoEstado });
      cargarCitas();
    } catch (err) {
      dispatch({ type: 'MOSTRAR_MENSAJE', tipo: 'error', texto: mensajeError(err) });
    }
  }

  const campo = (nombre) => ({
    value: formulario[nombre],
    onChange: (e) => dispatch({ type: 'CAMBIAR_CAMPO', campo: nombre, valor: e.target.value }),
  });

  return (
    <section>
      <h2>Agenda de citas</h2>

      <div className="filtros">
        <label>
          Fecha
          <input
            type="date"
            value={fecha}
            onChange={(e) => dispatch({ type: 'CAMBIAR_FILTRO', campo: 'fecha', valor: e.target.value })}
          />
        </label>
        <label>
          Profesional
          <select
            value={profesionalId}
            onChange={(e) => dispatch({ type: 'CAMBIAR_FILTRO', campo: 'profesionalId', valor: e.target.value })}
          >
            <option value="">Todos</option>
            {catalogos.profesionales.map((p) => (
              <option key={p.id} value={p.id}>{p.nombre}</option>
            ))}
          </select>
        </label>
      </div>

      {mensaje && <p className={mensaje.tipo}>{mensaje.texto}</p>}

      <div className="dos-columnas">
        <div className="tarjeta">
          <h3>Citas del {fecha}</h3>
          {cargando ? (
            <p className="suave">Cargando…</p>
          ) : citas.length === 0 ? (
            <p className="suave">No hay citas para este día.</p>
          ) : (
            <table>
              <thead>
                <tr><th>Hora</th><th>Paciente</th><th>Servicio</th><th>Profesional</th><th>Estado</th><th></th></tr>
              </thead>
              <tbody>
                {citas.map((c) => (
                  <tr key={c.id}>
                    <td>{c.hora_inicio.slice(0, 5)}–{c.hora_fin.slice(0, 5)}</td>
                    <td>{c.paciente}</td>
                    <td>{c.servicio}</td>
                    <td>{c.profesional}</td>
                    <td><span className={`estado ${c.estado}`}>{c.estado}</span></td>
                    <td>
                      {c.estado === 'programada' && (
                        <div className="acciones">
                          <button onClick={() => cambiarEstado(c.id, 'atendida')}>Atendida</button>
                          <button className="secundario" onClick={() => cambiarEstado(c.id, 'inasistencia')}>No asistió</button>
                          <button className="peligro" onClick={() => cambiarEstado(c.id, 'cancelada')}>Cancelar</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <form className="tarjeta" onSubmit={agendar}>
          <h3>Nueva cita</h3>
          <label>
            Paciente
            <select {...campo('paciente_id')} required>
              <option value="">Seleccione…</option>
              {catalogos.pacientes.map((p) => (
                <option key={p.id} value={p.id}>{p.nombres} {p.apellidos} · {p.documento}</option>
              ))}
            </select>
          </label>
          <label>
            Profesional
            <select {...campo('profesional_id')} required>
              <option value="">Seleccione…</option>
              {catalogos.profesionales.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre} ({p.especialidad})</option>
              ))}
            </select>
          </label>
          <label>
            Servicio
            <select {...campo('servicio_id')} required>
              <option value="">Seleccione…</option>
              {catalogos.servicios.map((s) => (
                <option key={s.id} value={s.id}>{s.nombre} · {s.duracion_min} min</option>
              ))}
            </select>
          </label>
          <label>
            Hora de inicio
            <input type="time" {...campo('hora_inicio')} required />
          </label>
          <label>
            Notas
            <input {...campo('notas')} placeholder="Opcional" />
          </label>
          <button>Agendar para el {fecha}</button>
        </form>
      </div>
    </section>
  );
}
