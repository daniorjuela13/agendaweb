import { Link } from 'react-router-dom';

export default function NoEncontrada() {
  return (
    <div className="login">
      <div className="tarjeta">
        <h2>Página no encontrada</h2>
        <p className="suave">La dirección que buscó no existe.</p>
        <Link to="/agenda">Ir a la agenda</Link>
      </div>
    </div>
  );
}
