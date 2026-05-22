import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { exportarExcel } from '../utils/exportExcel';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [editandoId, setEditandoId] = useState(null);

  const [form, setForm] = useState({
    username: '',
    password: '',
    rol: 'RRHH'
  });

  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const cargarUsuarios = async () => {
    try {
      setError('');
      const res = await api.get('/admin/usuarios');
      setUsuarios(res.data);
    } catch (err) {
      setError(err.response?.data?.detalle || err.response?.data?.error || 'Error al cargar usuarios');
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const limpiarFormulario = () => {
    setForm({
      username: '',
      password: '',
      rol: 'RRHH'
    });
    setEditandoId(null);
  };

  const cargarUsuarioParaEditar = async (id) => {
    try {
      setMensaje('');
      setError('');

      const res = await api.get(`/admin/usuarios/${id}`);
      setForm({
        username: res.data.username,
        password: '',
        rol: res.data.rol
      });
      setEditandoId(id);
    } catch (err) {
      setError(err.response?.data?.detalle || err.response?.data?.error || 'Error al cargar usuario');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');

    if (!form.username || !form.rol) {
      setError('Usuario y rol son obligatorios');
      return;
    }

    try {
      setCargando(true);

      if (editandoId) {
        await api.put(`/admin/usuarios/${editandoId}`, {
          username: form.username,
          rol: form.rol
        });

        if (form.password) {
          await api.put(`/admin/usuarios/${editandoId}/password`, {
            password: form.password
          });
        }

        setMensaje('Usuario actualizado con éxito');
      } else {
        if (!form.password) {
          setError('La contraseña es obligatoria para crear usuario');
          setCargando(false);
          return;
        }

        await api.post('/admin/usuarios', form);
        setMensaje('Usuario creado con éxito');
      }

      limpiarFormulario();
      cargarUsuarios();
    } catch (err) {
      setError(err.response?.data?.detalle || err.response?.data?.error || 'Error al guardar usuario');
    } finally {
      setCargando(false);
    }
  };

  const eliminarUsuario = async (id) => {
    const confirmar = window.confirm('¿Deseas eliminar este usuario?');
    if (!confirmar) return;

    try {
      setMensaje('');
      setError('');

      await api.delete(`/admin/usuarios/${id}`);
      setMensaje('Usuario eliminado con éxito');

      if (editandoId === id) {
        limpiarFormulario();
      }

      cargarUsuarios();
    } catch (err) {
      setError(err.response?.data?.detalle || err.response?.data?.error || 'Error al eliminar usuario');
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Gestión de Usuarios</h2>
          <p className="text-muted mb-0">Administración de usuarios del sistema</p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/dashboard" className="btn btn-outline-secondary">
            Volver
          </Link>
          <button
            className="btn btn-success"
            onClick={() => exportarExcel(
              usuarios.map(u => ({ id: u.id, usuario: u.username, rol: u.rol })),
              'usuarios',
              'Reporte de Usuarios del Sistema'
            )}
          >
            Exportar Excel
          </button>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-3">
                {editandoId ? 'Editar usuario' : 'Crear usuario'}
              </h5>

              {mensaje && <div className="alert alert-success py-2">{mensaje}</div>}
              {error && <div className="alert alert-danger py-2">{error}</div>}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Usuario</label>
                  <input
                    type="text"
                    className="form-control"
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    {editandoId ? 'Nueva contraseña (opcional)' : 'Contraseña'}
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Rol</label>
                  <select
                    className="form-select"
                    name="rol"
                    value={form.rol}
                    onChange={handleChange}
                  >
                    <option value="RRHH">RRHH</option>
                    <option value="Administrador">Administrador</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-primary w-100 mb-2" disabled={cargando}>
                  {cargando ? 'Guardando...' : editandoId ? 'Actualizar usuario' : 'Crear usuario'}
                </button>

                {editandoId && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary w-100"
                    onClick={limpiarFormulario}
                  >
                    Cancelar edición
                  </button>
                )}
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="card-title mb-0">Listado de usuarios</h5>
                <button className="btn btn-sm btn-outline-primary" onClick={cargarUsuarios}>
                  Recargar
                </button>
              </div>

              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Usuario</th>
                      <th>Rol</th>
                      <th className="text-end">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuarios.length > 0 ? (
                      usuarios.map((usuario) => (
                        <tr key={usuario.id}>
                          <td>{usuario.id}</td>
                          <td>{usuario.username}</td>
                          <td>
                            <span className="badge bg-secondary">{usuario.rol}</span>
                          </td>
                          <td className="text-end">
                            <button
                              className="btn btn-sm btn-warning me-2"
                              onClick={() => cargarUsuarioParaEditar(usuario.id)}
                            >
                              Editar
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => eliminarUsuario(usuario.id)}
                            >
                              Eliminar
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="text-center text-muted py-4">
                          No hay usuarios registrados
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <p className="text-muted small mb-0">
                Solo el administrador puede gestionar este módulo.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}