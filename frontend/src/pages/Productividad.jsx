import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import { exportarExcel } from '../utils/exportExcel';
import { exportarPDFProductividad } from '../utils/exportPdf';
import { Link } from 'react-router-dom';

export default function Productividad() {
  const [productividad, setProductividad] = useState([]);
  const [colaboradores, setColaboradores] = useState([]);

  const [form, setForm] = useState({
    id_colaborador: '',
    mes_anio: '',
    horas_extras: '',
    dias_ausencia: ''
  });

  const [filtros, setFiltros] = useState({
    colaborador: '',
    mes_anio: ''
  });

  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const cargarProductividad = async () => {
    try {
      setError('');
      const res = await api.get('/nomina/productividad');
      setProductividad(res.data);
    } catch (err) {
      setError(
        err.response?.data?.detalle ||
          err.response?.data?.error ||
          'Error al cargar productividad'
      );
    }
  };

  const cargarColaboradores = async () => {
    try {
      const res = await api.get('/nomina/colaboradores');
      const activos = res.data.filter((c) => c.estado === 'Activo');
      setColaboradores(activos);
    } catch (err) {
      setError(
        err.response?.data?.detalle ||
          err.response?.data?.error ||
          'Error al cargar colaboradores'
      );
    }
  };

  useEffect(() => {
    cargarProductividad();
    cargarColaboradores();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleFiltroChange = (e) => {
    setFiltros({
      ...filtros,
      [e.target.name]: e.target.value
    });
  };

  const limpiarFormulario = () => {
    setForm({
      id_colaborador: '',
      mes_anio: '',
      horas_extras: '',
      dias_ausencia: ''
    });
  };

  const limpiarFiltros = () => {
    setFiltros({
      colaborador: '',
      mes_anio: ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');

    if (!form.id_colaborador || !form.mes_anio) {
      setError('Debe seleccionar colaborador e ingresar mes/año');
      return;
    }

    try {
      setCargando(true);

      await api.post('/nomina/productividad', {
        id_colaborador: Number(form.id_colaborador),
        mes_anio: form.mes_anio,
        horas_extras: Number(form.horas_extras || 0),
        dias_ausencia: Number(form.dias_ausencia || 0)
      });

      setMensaje('Productividad registrada con éxito');
      limpiarFormulario();
      cargarProductividad();
    } catch (err) {
      setError(
        err.response?.data?.detalle ||
          err.response?.data?.error ||
          'Error al registrar productividad'
      );
    } finally {
      setCargando(false);
    }
  };

  const productividadFiltrada = useMemo(() => {
    return productividad.filter((item) => {
      const coincideColaborador = filtros.colaborador
        ? item.nombre
            .toLowerCase()
            .includes(filtros.colaborador.toLowerCase())
        : true;

      const coincideMes = filtros.mes_anio
        ? item.mes_anio
            .toLowerCase()
            .includes(filtros.mes_anio.toLowerCase())
        : true;

      return coincideColaborador && coincideMes;
    });
  }, [productividad, filtros]);

  const datosExcel = productividadFiltrada.map((item) => ({
    id: item.id,
    colaborador: item.nombre,
    mes_anio: item.mes_anio,
    horas_extras: item.horas_extras,
    dias_ausencia: item.dias_ausencia
  }));

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Productividad</h2>
          <p className="text-muted mb-0">
            Registro de horas extra y ausencias por colaborador
          </p>
        </div>

        <div className="d-flex gap-2">
           <Link to="/dashboard" className="btn btn-outline-secondary">
      Volver
    </Link>

          <button
            className="btn btn-success"
            onClick={() => exportarExcel(datosExcel, 'productividad', 'Reporte de Productividad')}
          >
            Exportar Excel
          </button>

          <button
            className="btn btn-danger"
            onClick={() => exportarPDFProductividad(productividadFiltrada)}
          >
            Exportar PDF
          </button>

          <button
            className="btn btn-outline-primary"
            onClick={cargarProductividad}
          >
            Recargar
          </button>

          <button
            className="btn btn-outline-primary"
            onClick={cargarProductividad}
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
              <h5 className="card-title mb-3">Registrar productividad</h5>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Colaborador</label>
                  <select
                    className="form-select"
                    name="id_colaborador"
                    value={form.id_colaborador}
                    onChange={handleChange}
                  >
                    <option value="">Seleccione un colaborador</option>
                    {colaboradores.map((col) => (
                      <option key={col.id} value={col.id}>
                        {col.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Mes / Año</label>
                  <input
                    type="text"
                    className="form-control"
                    name="mes_anio"
                    value={form.mes_anio}
                    onChange={handleChange}
                    placeholder="Ej. 04-2026"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Horas extra</label>
                  <input
                    type="number"
                    className="form-control"
                    name="horas_extras"
                    value={form.horas_extras}
                    onChange={handleChange}
                    placeholder="Ej. 5"
                    min="0"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Días de ausencia</label>
                  <input
                    type="number"
                    className="form-control"
                    name="dias_ausencia"
                    value={form.dias_ausencia}
                    onChange={handleChange}
                    placeholder="Ej. 1"
                    min="0"
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={cargando}
                >
                  {cargando ? 'Guardando...' : 'Guardar registro'}
                </button>
              </form>
            </div>
          </div>

          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-3">Filtros</h5>

              <div className="mb-3">
                <label className="form-label">Colaborador</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Buscar por colaborador"
                  name="colaborador"
                  value={filtros.colaborador}
                  onChange={handleFiltroChange}
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Mes / Año</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Ej. 04-2026"
                  name="mes_anio"
                  value={filtros.mes_anio}
                  onChange={handleFiltroChange}
                />
              </div>

              <button
                className="btn btn-outline-secondary w-100"
                onClick={limpiarFiltros}
              >
                Limpiar filtros
              </button>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-3">Listado de productividad</h5>

              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Colaborador</th>
                      <th>Mes/Año</th>
                      <th>Horas extra</th>
                      <th>Días ausencia</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productividadFiltrada.length > 0 ? (
                      productividadFiltrada.map((item) => (
                        <tr key={item.id}>
                          <td>{item.id}</td>
                          <td>{item.nombre}</td>
                          <td>{item.mes_anio}</td>
                          <td>{item.horas_extras}</td>
                          <td>{item.dias_ausencia}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="text-center text-muted py-4">
                          No hay registros de productividad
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