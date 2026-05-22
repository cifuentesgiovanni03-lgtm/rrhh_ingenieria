import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { exportarExcel } from '../utils/exportExcel';
import { exportarPDFPrestaciones } from '../utils/exportPdf';

export default function Prestaciones() {
  const [prestaciones, setPrestaciones] = useState([]);
  const [colaboradores, setColaboradores] = useState([]);

  const [modoRegistro, setModoRegistro] = useState('automatica');

  const [form, setForm] = useState({
    id_colaborador: '',
    tipo_prestacion: 'Bono 14',
    monto: '',
    fecha_pago: '',
    fecha_corte: '',
    observacion: '',
    aplica_indemnizacion: false
  });

  const [filtros, setFiltros] = useState({
    colaborador: '',
    tipo_prestacion: '',
    fecha: ''
  });

  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const formatearFechaISO = (fecha) => {
    return fecha.toISOString().split('T')[0];
  };

  const obtenerFechasSugeridas = (tipoPrestacion) => {
    const hoy = new Date();
    const anio = hoy.getFullYear();

    switch (tipoPrestacion) {
      case 'Bono 14':
        return {
          fecha_corte: `${anio}-06-30`,
          fecha_pago: `${anio}-07-15`
        };

      case 'Aguinaldo':
        return {
          fecha_corte: `${anio}-11-30`,
          fecha_pago: `${anio}-12-15`
        };

      case 'Vacaciones':
        return {
          fecha_corte: formatearFechaISO(hoy),
          fecha_pago: formatearFechaISO(hoy)
        };

      case 'Indemnizacion':
        return {
          fecha_corte: formatearFechaISO(hoy),
          fecha_pago: formatearFechaISO(hoy)
        };

      default:
        return {
          fecha_corte: '',
          fecha_pago: ''
        };
    }
  };

  const cargarPrestaciones = async () => {
    try {
      setError('');
      const res = await api.get('/nomina/prestaciones');
      setPrestaciones(res.data);
    } catch (err) {
      setError(
        err.response?.data?.detalle ||
          err.response?.data?.error ||
          'Error al cargar prestaciones'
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
    cargarPrestaciones();
    cargarColaboradores();

    const sugeridas = obtenerFechasSugeridas('Bono 14');
    setForm((prev) => ({
      ...prev,
      fecha_pago: sugeridas.fecha_pago,
      fecha_corte: sugeridas.fecha_corte
    }));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === 'tipo_prestacion') {
      const sugeridas = obtenerFechasSugeridas(value);

      setForm((prev) => ({
        ...prev,
        tipo_prestacion: value,
        fecha_pago: sugeridas.fecha_pago,
        fecha_corte: sugeridas.fecha_corte,
        aplica_indemnizacion: value === 'Indemnizacion' ? prev.aplica_indemnizacion : false
      }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFiltroChange = (e) => {
    setFiltros({
      ...filtros,
      [e.target.name]: e.target.value
    });
  };

  const limpiarFormulario = () => {
    const sugeridas = obtenerFechasSugeridas('Bono 14');

    setForm({
      id_colaborador: '',
      tipo_prestacion: 'Bono 14',
      monto: '',
      fecha_pago: sugeridas.fecha_pago,
      fecha_corte: sugeridas.fecha_corte,
      observacion: '',
      aplica_indemnizacion: false
    });

    setModoRegistro('automatica');
  };

  const limpiarFiltros = () => {
    setFiltros({
      colaborador: '',
      tipo_prestacion: '',
      fecha: ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');

    if (!form.id_colaborador || !form.tipo_prestacion || !form.fecha_pago || !form.fecha_corte) {
      setError('Debe completar colaborador, tipo de prestación, fecha de pago y fecha de corte');
      return;
    }

    try {
      setCargando(true);

      if (modoRegistro === 'manual') {
        if (form.monto === '' || Number(form.monto) < 0) {
          setError('Debe ingresar un monto válido para el registro manual');
          setCargando(false);
          return;
        }

        await api.post('/nomina/prestaciones', {
          id_colaborador: Number(form.id_colaborador),
          tipo_prestacion: form.tipo_prestacion,
          monto: Number(form.monto),
          fecha_pago: form.fecha_pago,
          fecha_corte: form.fecha_corte,
          observacion: form.observacion || 'Registro manual'
        });

        setMensaje('Prestación registrada manualmente con éxito');
      } else {
        await api.post('/nomina/prestaciones/automatica', {
          id_colaborador: Number(form.id_colaborador),
          tipo_prestacion: form.tipo_prestacion,
          fecha_pago: form.fecha_pago,
          fecha_corte: form.fecha_corte,
          aplica_indemnizacion: form.aplica_indemnizacion ? 1 : 0
        });

        setMensaje('Prestación calculada y registrada automáticamente con éxito');
      }

      limpiarFormulario();
      cargarPrestaciones();
    } catch (err) {
      setError(
        err.response?.data?.detalle ||
          err.response?.data?.error ||
          'Error al registrar prestación'
      );
    } finally {
      setCargando(false);
    }
  };

  const prestacionesFiltradas = useMemo(() => {
    return prestaciones.filter((item) => {
      const coincideColaborador = filtros.colaborador
        ? item.nombre.toLowerCase().includes(filtros.colaborador.toLowerCase())
        : true;

      const coincideTipo = filtros.tipo_prestacion
        ? item.tipo_prestacion === filtros.tipo_prestacion
        : true;

      const coincideFecha = filtros.fecha
        ? item.fecha_pago?.slice(0, 10) === filtros.fecha
        : true;

      return coincideColaborador && coincideTipo && coincideFecha;
    });
  }, [prestaciones, filtros]);

  const datosExcel = prestacionesFiltradas.map((item) => ({
    id: item.id,
    colaborador: item.nombre,
    tipo_prestacion: item.tipo_prestacion,
    monto: Number(item.monto_calculado || 0).toFixed(2),
    fecha_pago: item.fecha_pago?.slice(0, 10),
    fecha_corte: item.fecha_corte?.slice(0, 10),
    observacion: item.observacion || ''
  }));

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Prestaciones</h2>
          <p className="text-muted mb-0">
            Registro manual o cálculo automático de prestaciones laborales
          </p>
        </div>

        <div className="d-flex gap-2">
          <Link to="/dashboard" className="btn btn-outline-secondary">
            Volver
          </Link>

          <button
            className="btn btn-success"
            onClick={() => exportarExcel(datosExcel, 'prestaciones', 'Reporte de Prestaciones Laborales')}
          >
            Exportar Excel
          </button>

          <button
            className="btn btn-danger"
            onClick={() => exportarPDFPrestaciones(prestacionesFiltradas)}
          >
            Exportar PDF
          </button>

          <button
            className="btn btn-outline-primary"
            onClick={cargarPrestaciones}
          >
            Recargar
          </button>

          <button
            className="btn btn-outline-primary"
            onClick={cargarPrestaciones}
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
              <h5 className="card-title mb-3">Registrar prestación</h5>

              <div className="mb-3">
                <label className="form-label">Modo de registro</label>
                <select
                  className="form-select"
                  value={modoRegistro}
                  onChange={(e) => setModoRegistro(e.target.value)}
                >
                  <option value="automatica">Cálculo automático</option>
                  <option value="manual">Registro manual</option>
                </select>
              </div>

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
                  <label className="form-label">Tipo de prestación</label>
                  <select
                    className="form-select"
                    name="tipo_prestacion"
                    value={form.tipo_prestacion}
                    onChange={handleChange}
                  >
                    <option value="Bono 14">Bono 14</option>
                    <option value="Aguinaldo">Aguinaldo</option>
                    <option value="Vacaciones">Vacaciones</option>
                    <option value="Indemnizacion">Indemnización</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Fecha de pago</label>
                  <input
                    type="date"
                    className="form-control"
                    name="fecha_pago"
                    value={form.fecha_pago}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Fecha de corte</label>
                  <input
                    type="date"
                    className="form-control"
                    name="fecha_corte"
                    value={form.fecha_corte}
                    onChange={handleChange}
                  />
                </div>

                {modoRegistro === 'manual' && (
                  <>
                    <div className="mb-3">
                      <label className="form-label">Monto</label>
                      <input
                        type="number"
                        step="0.01"
                        className="form-control"
                        name="monto"
                        value={form.monto}
                        onChange={handleChange}
                        min="0"
                        placeholder="Ej. 1200.00"
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Observación</label>
                      <input
                        type="text"
                        className="form-control"
                        name="observacion"
                        value={form.observacion}
                        onChange={handleChange}
                        placeholder="Ej. Ajuste manual autorizado"
                      />
                    </div>
                  </>
                )}

                {modoRegistro === 'automatica' && form.tipo_prestacion === 'Indemnizacion' && (
                  <div className="form-check mb-3">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      name="aplica_indemnizacion"
                      checked={form.aplica_indemnizacion}
                      onChange={handleChange}
                      id="aplica_indemnizacion"
                    />
                    <label className="form-check-label" htmlFor="aplica_indemnizacion">
                      Aplicar indemnización
                    </label>
                  </div>
                )}

                {modoRegistro === 'automatica' && (
                  <div className="alert alert-info py-2">
                    Las fechas se sugieren automáticamente según el tipo de prestación, pero puedes ajustarlas manualmente.
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={cargando}
                >
                  {cargando
                    ? 'Guardando...'
                    : modoRegistro === 'manual'
                    ? 'Guardar prestación manual'
                    : 'Calcular y guardar prestación'}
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
                <label className="form-label">Tipo de prestación</label>
                <select
                  className="form-select"
                  name="tipo_prestacion"
                  value={filtros.tipo_prestacion}
                  onChange={handleFiltroChange}
                >
                  <option value="">Todos los tipos</option>
                  <option value="Bono 14">Bono 14</option>
                  <option value="Aguinaldo">Aguinaldo</option>
                  <option value="Vacaciones">Vacaciones</option>
                  <option value="Indemnizacion">Indemnización</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Fecha de pago</label>
                <input
                  type="date"
                  className="form-control"
                  name="fecha"
                  value={filtros.fecha}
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
              <h5 className="card-title mb-3">Listado de prestaciones</h5>

              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Colaborador</th>
                      <th>Tipo</th>
                      <th>Monto</th>
                      <th>Fecha pago</th>
                      <th>Fecha corte</th>
                      <th>Observación</th>
                    </tr>
                  </thead>
                  <tbody>
                    {prestacionesFiltradas.length > 0 ? (
                      prestacionesFiltradas.map((item) => (
                        <tr key={item.id}>
                          <td>{item.id}</td>
                          <td>{item.nombre}</td>
                          <td>
                            <span className="badge bg-secondary">
                              {item.tipo_prestacion}
                            </span>
                          </td>
                          <td>Q {Number(item.monto_calculado || 0).toFixed(2)}</td>
                          <td>{item.fecha_pago?.slice(0, 10)}</td>
                          <td>{item.fecha_corte?.slice(0, 10)}</td>
                          <td>{item.observacion || '-'}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="text-center text-muted py-4">
                          No hay prestaciones registradas
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <p className="text-muted small mb-0">
                Puedes registrar prestaciones manualmente o calcularlas automáticamente.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}