import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import { exportarExcel } from '../utils/exportExcel';
import { exportarPDFPlanillas } from '../utils/exportPdf';
import { Link } from 'react-router-dom';

export default function Planillas() {
  const [planillas, setPlanillas] = useState([]);
  const [form, setForm] = useState({
    fecha: '',
    tipo: 'Quincenal',
    mes_anio: '',
    aplica_isr: false,
    aplica_irtra: false,
    aplica_intecap: false
  });

  const [filtros, setFiltros] = useState({
    tipo: '',
    nombre: '',
    fecha: ''
  });

  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const cargarPlanillas = async () => {
    try {
      setError('');
      const res = await api.get('/nomina/planillas');
      setPlanillas(res.data);
    } catch (err) {
      setError(
        err.response?.data?.detalle ||
          err.response?.data?.error ||
          'Error al cargar planillas'
      );
    }
  };

  useEffect(() => {
    cargarPlanillas();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value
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
      fecha: '',
      tipo: 'Quincenal',
      mes_anio: '',
      aplica_isr: false,
      aplica_irtra: false,
      aplica_intecap: false
    });
  };

  const limpiarFiltros = () => {
    setFiltros({
      tipo: '',
      nombre: '',
      fecha: ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');

    if (!form.fecha || !form.tipo || !form.mes_anio) {
      setError('Debe ingresar fecha, tipo y mes/año');
      return;
    }

    try {
      setCargando(true);

      await api.post('/nomina/generar-nomina', {
        fecha: form.fecha,
        tipo: form.tipo,
        mes_anio: form.mes_anio,
        aplica_isr: form.aplica_isr ? 1 : 0,
        aplica_irtra: form.aplica_irtra ? 1 : 0,
        aplica_intecap: form.aplica_intecap ? 1 : 0
      });

      setMensaje('Planilla generada con éxito');
      limpiarFormulario();
      cargarPlanillas();
    } catch (err) {
      setError(
        err.response?.data?.detalle ||
          err.response?.data?.error ||
          'Error al generar planilla'
      );
    } finally {
      setCargando(false);
    }
  };

  const planillasFiltradas = useMemo(() => {
    return planillas.filter((p) => {
      const coincideTipo = filtros.tipo ? p.tipo_nomina === filtros.tipo : true;
      const coincideNombre = filtros.nombre
        ? p.nombre.toLowerCase().includes(filtros.nombre.toLowerCase())
        : true;
      const coincideFecha = filtros.fecha
        ? p.fecha_pago?.slice(0, 10) === filtros.fecha
        : true;

      return coincideTipo && coincideNombre && coincideFecha;
    });
  }, [planillas, filtros]);

  const datosExcel = planillasFiltradas.map((p) => ({
  id_planilla: p.id_planilla,
  fecha_pago: p.fecha_pago?.slice(0, 10),
  tipo_nomina: p.tipo_nomina,
  colaborador: p.nombre,
  salario_devengado: Number(p.salario_devengado || 0).toFixed(2),
  horas_extras_monto: Number(p.horas_extras_monto || 0).toFixed(2),
  bonificacion_incentivo: Number(p.bonificacion_incentivo || 0).toFixed(2),
  descuento_igss: Number(p.descuento_igss || 0).toFixed(2),
  descuento_isr: Number(p.descuento_isr || 0).toFixed(2),
  descuento_permiso_sin_goce: Number(p.descuento_permiso_sin_goce || 0).toFixed(2),
  descuento_ausencia: Number(p.otras_deducciones || 0).toFixed(2),
  total_deducciones: (
    Number(p.descuento_permiso_sin_goce || 0) +
    Number(p.otras_deducciones || 0) +
    Number(p.descuento_igss || 0) +
    Number(p.descuento_isr || 0)
  ).toFixed(2),
  salario_neto: Number(p.salario_neto || 0).toFixed(2)
}));

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Gestión de Planillas</h2>
          <p className="text-muted mb-0">
            Generación y consulta de nómina semanal, quincenal y mensual
          </p>
        </div>

        <div className="d-flex gap-2">
          <Link to="/dashboard" className="btn btn-outline-secondary">
      Volver
    </Link>
          <button
            className="btn btn-success"
            onClick={() => exportarExcel(datosExcel, 'planillas', 'Reporte de Planillas')}
          >
            Exportar Excel
          </button>

          <button
            className="btn btn-danger"
            onClick={() => exportarPDFPlanillas(planillasFiltradas)}
          >
            Exportar PDF
          </button>

          <button
            className="btn btn-outline-primary"
            onClick={cargarPlanillas}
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
              <h5 className="card-title mb-3">Generar planilla</h5>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Fecha de pago</label>
                  <input
                    type="date"
                    className="form-control"
                    name="fecha"
                    value={form.fecha}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Tipo de nómina</label>
                  <select
                    className="form-select"
                    name="tipo"
                    value={form.tipo}
                    onChange={handleChange}
                  >
                    <option value="Semanal">Semanal</option>
                    <option value="Quincenal">Quincenal</option>
                    <option value="Mensual">Mensual</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Mes / Año de productividad</label>
                  <input
                    type="text"
                    className="form-control"
                    name="mes_anio"
                    value={form.mes_anio}
                    onChange={handleChange}
                    placeholder="Ej. 04-2026"
                  />
                </div>

                <div className="form-check mb-2">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    name="aplica_isr"
                    checked={form.aplica_isr}
                    onChange={handleChange}
                    id="aplica_isr"
                  />
                  <label className="form-check-label" htmlFor="aplica_isr">
                    Aplicar ISR
                  </label>
                </div>

                <div className="form-check mb-2">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    name="aplica_irtra"
                    checked={form.aplica_irtra}
                    onChange={handleChange}
                    id="aplica_irtra"
                  />
                  <label className="form-check-label" htmlFor="aplica_irtra">
                    Aplicar IRTRA
                  </label>
                </div>

                <div className="form-check mb-3">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    name="aplica_intecap"
                    checked={form.aplica_intecap}
                    onChange={handleChange}
                    id="aplica_intecap"
                  />
                  <label className="form-check-label" htmlFor="aplica_intecap">
                    Aplicar INTECAP
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={cargando}
                >
                  {cargando ? 'Generando...' : 'Generar planilla'}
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
                  placeholder="Buscar por nombre"
                  name="nombre"
                  value={filtros.nombre}
                  onChange={handleFiltroChange}
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Tipo</label>
                <select
                  className="form-select"
                  name="tipo"
                  value={filtros.tipo}
                  onChange={handleFiltroChange}
                >
                  <option value="">Todos</option>
                  <option value="Semanal">Semanal</option>
                  <option value="Quincenal">Quincenal</option>
                  <option value="Mensual">Mensual</option>
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Fecha</label>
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
              <h5 className="card-title mb-3">Listado de planillas</h5>

              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
  <th>ID</th>
  <th>Fecha</th>
  <th>Tipo</th>
  <th>Colaborador</th>
  <th>Devengado</th>
  <th>Horas extra</th>
  <th>Bonificación</th>
  <th>IGSS</th>
  <th>ISR</th>
  <th>Perm. sin goce</th>
  <th>Ausencias</th>
  <th>Total deducciones</th>
  <th>Neto</th>
</tr>
                  </thead>
                  <tbody>
                    {planillasFiltradas.length > 0 ? (
                      planillasFiltradas.map((p, index) => (
                        <tr key={`${p.id_planilla}-${p.id_colaborador}-${index}`}>
                          <td>{p.id_planilla}</td>
                          <td>{p.fecha_pago?.slice(0, 10)}</td>
                          <td>
                            <span className="badge bg-primary">
                              {p.tipo_nomina}
                            </span>
                          </td>
                          <td>{p.nombre}</td>
                          <td>Q {Number(p.salario_devengado || 0).toFixed(2)}</td>
<td>Q {Number(p.horas_extras_monto || 0).toFixed(2)}</td>
<td>Q {Number(p.bonificacion_incentivo || 0).toFixed(2)}</td>
<td>Q {Number(p.descuento_igss || 0).toFixed(2)}</td>
<td>Q {Number(p.descuento_isr || 0).toFixed(2)}</td>
<td>Q {Number(p.descuento_permiso_sin_goce || 0).toFixed(2)}</td>
<td>Q {Number(p.otras_deducciones || 0).toFixed(2)}</td>
<td>
  <strong>
    Q {(
      Number(p.descuento_permiso_sin_goce || 0) +
      Number(p.otras_deducciones || 0) +
      Number(p.descuento_igss || 0) +
      Number(p.descuento_isr || 0)
    ).toFixed(2)}
  </strong>
</td>
<td>
  <strong>
    Q {Number(p.salario_neto || 0).toFixed(2)}
  </strong>
</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="13" className="text-center text-muted py-4">
                          No hay planillas registradas
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <p className="text-muted small mb-0">
  La planilla muestra por separado ausencias, permisos sin goce y el total de deducciones.
</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}