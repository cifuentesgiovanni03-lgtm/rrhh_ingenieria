import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { exportarExcel } from '../utils/exportExcel';
import { exportarPDFVacacionesPermisos } from '../utils/exportPdf';

export default function VacacionesPermisos() {
  const hoy = new Date().toISOString().slice(0, 10);

  const [colaboradores, setColaboradores] = useState([]);
  const [saldos, setSaldos] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [permisos, setPermisos] = useState([]);

  const [fechaCorteGlobal, setFechaCorteGlobal] = useState(hoy);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const [formUso, setFormUso] = useState({
    id_colaborador: '',
    dias: '',
    fecha_movimiento: hoy
  });

  const [formPermiso, setFormPermiso] = useState({
    id_colaborador: '',
    tipo_permiso: 'Con goce',
    fecha_inicio: hoy,
    fecha_fin: hoy
  });

  useEffect(() => {
    cargarTodo();
  }, []);

  const cargarTodo = async () => {
    try {
      const [c, s, m, p] = await Promise.all([
        api.get('/nomina/colaboradores'),
        api.get(`/nomina/vacaciones/saldos?fecha_corte=${hoy}`),
        api.get('/nomina/vacaciones/movimientos'),
        api.get('/nomina/permisos')
      ]);

      setColaboradores(c.data.filter(x => x.estado === 'Activo'));
      setSaldos(s.data);
      setMovimientos(m.data);
      setPermisos(p.data);
    } catch {
      setError('Error cargando datos');
    }
  };

  const calcularDias = (i, f) => {
    if (!i || !f) return 0;
    return Math.floor((new Date(f) - new Date(i)) / 86400000) + 1;
  };

  const submitUso = async (e) => {
    e.preventDefault();

    try {
      setCargando(true);

      await api.post('/nomina/vacaciones/uso', {
        id_colaborador: Number(formUso.id_colaborador),
        dias: Number(formUso.dias),
        fecha_movimiento: formUso.fecha_movimiento
      });

      setMensaje('Vacaciones registradas');
      setFormUso({ id_colaborador: '', dias: '', fecha_movimiento: hoy });
      cargarTodo();
    } catch {
      setError('Error registrando vacaciones');
    } finally {
      setCargando(false);
    }
  };

  const submitPermiso = async (e) => {
    e.preventDefault();

    try {
      setCargando(true);

      await api.post('/nomina/permisos', {
        ...formPermiso,
        id_colaborador: Number(formPermiso.id_colaborador)
      });

      setMensaje('Permiso registrado');
      cargarTodo();
    } catch {
      setError('Error registrando permiso');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="container-fluid">

      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Vacaciones y Permisos</h2>
          <p className="text-muted mb-0">Gestión de ausencias</p>
        </div>

        <div className="d-flex gap-2">
          <Link to="/dashboard" className="btn btn-outline-secondary">
            Volver
          </Link>
          <button className="btn btn-success" onClick={() => exportarExcel(saldos, 'vacaciones_saldos', 'Saldos de Vacaciones')}>
            Excel Saldos
          </button>
          <button className="btn btn-danger" onClick={() => exportarPDFVacacionesPermisos(saldos, movimientos, permisos)}>
            Exportar PDF
          </button>
          <button className="btn btn-outline-primary" onClick={cargarTodo}>
            Recargar
          </button>
        </div>
      </div>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {/* FORMULARIOS */}
      <div className="row g-4 mb-4">

        {/* USO VACACIONES */}
        <div className="col-md-6">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>Registrar Vacaciones</h5>

              <form onSubmit={submitUso}>
                <select
                  className="form-select mb-2"
                  value={formUso.id_colaborador}
                  onChange={(e) => setFormUso({ ...formUso, id_colaborador: e.target.value })}
                >
                  <option value="">Colaborador</option>
                  {colaboradores.map(c => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>

                <input
                  type="number"
                  className="form-control mb-2"
                  placeholder="Días"
                  value={formUso.dias}
                  onChange={(e) => setFormUso({ ...formUso, dias: e.target.value })}
                />

                <input
                  type="date"
                  className="form-control mb-2"
                  value={formUso.fecha_movimiento}
                  onChange={(e) => setFormUso({ ...formUso, fecha_movimiento: e.target.value })}
                />

                <button className="btn btn-primary w-100">
                  Guardar
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* PERMISOS */}
        <div className="col-md-6">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5>Registrar Permiso</h5>

              <form onSubmit={submitPermiso}>
                <select
                  className="form-select mb-2"
                  value={formPermiso.id_colaborador}
                  onChange={(e) => setFormPermiso({ ...formPermiso, id_colaborador: e.target.value })}
                >
                  <option value="">Colaborador</option>
                  {colaboradores.map(c => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>

                <select
                  className="form-select mb-2"
                  value={formPermiso.tipo_permiso}
                  onChange={(e) => setFormPermiso({ ...formPermiso, tipo_permiso: e.target.value })}
                >
                  <option>Con goce</option>
                  <option>Sin goce</option>
                </select>

                <div className="row">
                  <div className="col">
                    <input
                      type="date"
                      className="form-control"
                      value={formPermiso.fecha_inicio}
                      onChange={(e) => setFormPermiso({ ...formPermiso, fecha_inicio: e.target.value })}
                    />
                  </div>
                  <div className="col">
                    <input
                      type="date"
                      className="form-control"
                      value={formPermiso.fecha_fin}
                      onChange={(e) => setFormPermiso({ ...formPermiso, fecha_fin: e.target.value })}
                    />
                  </div>
                </div>

                <small className="text-muted">
                  Días: {calcularDias(formPermiso.fecha_inicio, formPermiso.fecha_fin)}
                </small>

                <button className="btn btn-primary w-100 mt-2">
                  Guardar
                </button>
              </form>
            </div>
          </div>
        </div>

      </div>

      {/* TABLAS */}

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5>Saldos</h5>

          <table className="table table-hover">
            <thead>
              <tr>
                <th>Colaborador</th>
                <th>Ganados</th>
                <th>Usados</th>
                <th>Disponible</th>
              </tr>
            </thead>
            <tbody>
              {saldos.map(s => (
                <tr key={s.id_colaborador}>
                  <td>{s.nombre}</td>
                  <td>{s.dias_ganados}</td>
                  <td>{s.dias_usados}</td>
                  <td><strong>{s.dias_disponibles}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5>Movimientos</h5>

          <table className="table table-hover">
            <thead>
              <tr>
                <th>Colaborador</th>
                <th>Tipo</th>
                <th>Días</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {movimientos.map(m => (
                <tr key={m.id}>
                  <td>{m.nombre}</td>
                  <td>{m.tipo_movimiento}</td>
                  <td>{m.dias}</td>
                  <td>{m.fecha_movimiento?.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <h5>Permisos</h5>

          <table className="table table-hover">
            <thead>
              <tr>
                <th>Colaborador</th>
                <th>Tipo</th>
                <th>Inicio</th>
                <th>Fin</th>
                <th>Días</th>
              </tr>
            </thead>
            <tbody>
              {permisos.map(p => (
                <tr key={p.id}>
                  <td>{p.nombre}</td>
                  <td>{p.tipo_permiso}</td>
                  <td>{p.fecha_inicio?.slice(0, 10)}</td>
                  <td>{p.fecha_fin?.slice(0, 10)}</td>
                  <td>{calcularDias(p.fecha_inicio, p.fecha_fin)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}