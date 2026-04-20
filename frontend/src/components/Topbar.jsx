import { useNavigate } from 'react-router-dom';

export default function Topbar() {
  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

  const cerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    navigate('/');
  };

  return (
    <div className="d-flex justify-content-between align-items-center bg-white border-bottom px-4 py-3">
      <div>
        <h5 className="mb-0">Panel Administrativo</h5>
        <small className="text-muted">Usuario: {usuario.username}</small>
      </div>

      <button className="btn btn-outline-danger btn-sm" onClick={cerrarSesion}>
        Cerrar sesión
      </button>
    </div>
  );
}