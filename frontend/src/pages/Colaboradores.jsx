import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import { exportarExcel } from '../utils/exportExcel';
import { exportarPDFColaboradores } from '../utils/exportPdf';
import { Link } from 'react-router-dom';

export default function Colaboradores() {
  const [colaboradores, setColaboradores] = useState([]);
  const [editandoId, setEditandoId] = useState(null);

  const [form, setForm] = useState({
    nombre: '',
    dpi: '',
    salario_base: '',
    fecha_ingreso: '',
    cargo: '',
    departamento: ''
  });

  const [filtros, setFiltros] = useState({
    nombre: '',
    estado: '',
    departamento: ''
  });

  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const cargarColaboradores = async () => {
    try {
      setError('');
      const res = await api.get('/nomina/colaboradores');
      setColaboradores(res.data);
    } catch (err) {
      setError(
        err.response?.data?.detalle ||
          err.response?.data?.error ||
          'Error al cargar colaboradores'
      );
    }
  };

  useEffect(() => {
    cargarColaboradores();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const limpiarFormulario = () => {
    setForm({
      nombre: '',
      dpi: '',
      salario_base: '',
      fecha_ingreso: '',
      cargo: '',
      departamento: ''
    });
    setEditandoId(null);
  };

  const cargarColaboradorParaEditar = (col) => {
    setMensaje('');
    setError('');
    setEditandoId(col.id);

    setForm({
      nombre: col.nombre || '',
      dpi: col.dpi || '',
      salario_base: col.salario_base || '',
      fecha_ingreso: col.fecha_ingreso ? col.fecha_ingreso.slice(0, 10) : '',
      cargo: col.cargo || '',
      departamento: col.departamento || ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');

    if (
      !form.nombre ||
      !form.dpi ||
      !form.salario_base ||
      !form.fecha_ingreso ||
      !form.cargo ||
      !form.departamento
    ) {
      setError('Todos los campos son obligatorios');
      return;
    }

    try {
      setCargando(true);

      const payload = {
        ...form,
        salario_base: Number(form.salario_base)
      };

      if (editandoId) {
        await api.put(`/nomina/colaboradores/${editandoId}`, payload);
        setMensaje('Colaborador actualizado con éxito');
      } else {
        await api.post('/nomina/colaboradores', payload);
        setMensaje('Colaborador agregado con éxito');
      }

      limpiarFormulario();
      cargarColaboradores();
    } catch (err) {
      setError(
        err.response?.data?.detalle ||
          err.response?.data?.error ||
          'Error al guardar colaborador'
      );
    } finally {
      setCargando(false);
    }
  };

  const darDeBaja = async (id, nombre) => {
    const confirmar = window.confirm(`¿Deseas dar de baja a ${nombre}?`);
    if (!confirmar) return;

    try {
      setMensaje('');
      setError('');

      await api.put(`/nomina/colaboradores/${id}/baja`);
      setMensaje('Colaborador dado de baja correctamente');

      if (editandoId === id) {
        limpiarFormulario();
      }

      cargarColaboradores();
    } catch (err) {
      setError(
        err.response?.data?.detalle ||
          err.response?.data?.error ||
          'Error al dar de baja'
      );
    }
  };

  const reactivarColaborador = async (id, nombre) => {
    const confirmar = window.confirm(`¿Deseas reactivar a ${nombre}?`);
    if (!confirmar) return;

    try {
      setMensaje('');
      setError('');

      await api.put(`/nomina/colaboradores/${id}/reactivar`);
      setMensaje('Colaborador reactivado correctamente');
      cargarColaboradores();
    } catch (err) {
      setError(
        err.response?.data?.detalle ||
          err.response?.data?.error ||
          'Error al reactivar'
      );
    }
  };

  const colaboradoresFiltrados = useMemo(() => {
    return colaboradores.filter((col) => {
      const coincideNombre = filtros.nombre
        ? col.nombre.toLowerCase().includes(filtros.nombre.toLowerCase())
        : true;

      const coincideEstado = filtros.estado
        ? col.estado === filtros.estado
        : true;

      const coincideDepartamento = filtros.departamento
        ? (col.departamento || '')
            .toLowerCase()
            .includes(filtros.departamento.toLowerCase())
        : true;

      return coincideNombre && coincideEstado && coincideDepartamento;
    });
  }, [colaboradores, filtros]);

  const datosExcel = colaboradoresFiltrados.map((col) => ({
    id: col.id,
    nombre: col.nombre,
    dpi: col.dpi,
    cargo: col.cargo,
    departamento: col.departamento,
    salario_base: Number(col.salario_base || 0).toFixed(2),
    fecha_ingreso: col.fecha_ingreso?.slice(0, 10),
    estado: col.estado
  }));

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Gestión de Colaboradores</h2>
          <p className="text-muted mb-0">
            Altas, edición, bajas y reactivación de personal
          </p>
        </div>

        <div className="d-flex gap-2">
          <Link to="/dashboard" className="btn btn-outline-secondary">
      Volver
    </Link>
          <button
            className="btn btn-success"
            onClick={() => exportarExcel(datosExcel, 'colaboradores', 'Reporte de Colaboradores')}
          >
            Exportar Excel
          </button>

          <button
            className="btn btn-danger"
            onClick={() => exportarPDFColaboradores(colaboradoresFiltrados)}
          >
            Exportar PDF
          </button>

          <button
            className="btn btn-outline-primary"
            onClick={cargarColaboradores}
          >
            Recargar
          </button>

          <button
            className="btn btn-outline-primary"
            onClick={cargarColaboradores}
          >
            Recargar
          </button>
        </div>
      </div>

      {mensaje && <div className="alert alert-success py-2">{mensaje}</div>}
      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <h5 className="card-title mb-3">
                {editandoId ? 'Editar colaborador' : 'Nuevo colaborador'}
              </h5>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Nombre completo</label>
                  <input
                    type="text"
                    className="form-control"
                    name="nombre"
                    value={form.nombre}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">DPI</label>
                  <input
                    type="text"
                    className="form-control"
                    name="dpi"
                    value={form.dpi}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Salario base</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    name="salario_base"
                    value={form.salario_base}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Fecha de ingreso</label>
                  <input
                    type="date"
                    className="form-control"
                    name="fecha_ingreso"
                    value={form.fecha_ingreso}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Cargo</label>
                  <input
                    type="text"
                    className="form-control"
                    name="cargo"
                    value={form.cargo}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Departamento</label>
                  <input
                    type="text"
                    className="form-control"
                    name="departamento"
                    value={form.departamento}
                    onChange={handleChange}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 mb-2"
                  disabled={cargando}
                >
                  {cargando
                    ? 'Guardando...'
                    : editandoId
                    ? 'Actualizar colaborador'
                    : 'Guardar colaborador'}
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

          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-3">Filtros</h5>

              <div className="mb-3">
                <label className="form-label">Buscar por nombre</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Nombre del colaborador"
                  value={filtros.nombre}
                  onChange={(e) =>
                    setFiltros({ ...filtros, nombre: e.target.value })
                  }
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Estado</label>
                <select
                  className="form-select"
                  value={filtros.estado}
                  onChange={(e) =>
                    setFiltros({ ...filtros, estado: e.target.value })
                  }
                >
                  <option value="">Todos los estados</option>
                  <option value="Activo">Activo</option>
                  <option value="Inactivo">Inactivo</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Departamento</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Departamento"
                  value={filtros.departamento}
                  onChange={(e) =>
                    setFiltros({ ...filtros, departamento: e.target.value })
                  }
                />
              </div>

              <button
                className="btn btn-outline-secondary w-100"
                onClick={() =>
                  setFiltros({ nombre: '', estado: '', departamento: '' })
                }
              >
                Limpiar filtros
              </button>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-3">Listado de colaboradores</h5>

              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>DPI</th>
                      <th>Cargo</th>
                      <th>Departamento</th>
                      <th>Salario base</th>
                      <th>Fecha ingreso</th>
                      <th>Estado</th>
                      <th className="text-end">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {colaboradoresFiltrados.length > 0 ? (
                      colaboradoresFiltrados.map((col) => (
                        <tr key={col.id}>
                          <td>{col.id}</td>
                          <td>{col.nombre}</td>
                          <td>{col.dpi}</td>
                          <td>{col.cargo}</td>
                          <td>{col.departamento}</td>
                          <td>Q {Number(col.salario_base).toFixed(2)}</td>
                          <td>{col.fecha_ingreso?.slice(0, 10)}</td>
                          <td>
                            <span
                              className={`badge ${
                                col.estado === 'Activo'
                                  ? 'bg-success'
                                  : 'bg-secondary'
                              }`}
                            >
                              {col.estado}
                            </span>
                          </td>
                          <td className="text-end">
                            <button
                              className="btn btn-sm btn-warning me-2"
                              onClick={() => cargarColaboradorParaEditar(col)}
                            >
                              Editar
                            </button>

                            {col.estado === 'Activo' ? (
                              <button
                                className="btn btn-sm btn-danger"
                                onClick={() => darDeBaja(col.id, col.nombre)}
                              >
                                Baja
                              </button>
                            ) : (
                              <button
                                className="btn btn-sm btn-success"
                                onClick={() =>
                                  reactivarColaborador(col.id, col.nombre)
                                }
                              >
                                Reactivar
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="9" className="text-center text-muted py-4">
                          No hay colaboradores registrados
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <p className="text-muted small mb-0">
                Puedes filtrar y exportar el resultado actual a Excel.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}