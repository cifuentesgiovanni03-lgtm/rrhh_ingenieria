import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import {
  Users,
  UserCheck,
  FileText,
  Briefcase,
  Activity,
  Clock,
  Calendar,
  DollarSign,
  LogOut,
  RefreshCw
} from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

  const [resumen, setResumen] = useState({
    usuarios: 0,
    colaboradoresActivos: 0,
    planillas: 0,
    prestaciones: 0,
    productividad: 0,
    permisosSinGoce: 0,
    vacacionesUsadas: 0,
    descuentosMes: '0.00'
  });

  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const cerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    navigate('/');
  };

  const cargarResumen = async () => {
    try {
      setCargando(true);
      setError('');
      setMensaje('');

      const [
        usuariosRes,
        colaboradoresRes,
        planillasRes,
        prestacionesRes,
        productividadRes,
        permisosRes,
        movimientosVacRes
      ] = await Promise.all([
        api.get('/admin/usuarios'),
        api.get('/nomina/colaboradores'),
        api.get('/nomina/planillas'),
        api.get('/nomina/prestaciones'),
        api.get('/nomina/productividad'),
        api.get('/nomina/permisos'),
        api.get('/nomina/vacaciones/movimientos')
      ]);

      const colaboradores = colaboradoresRes.data || [];
      const activos = colaboradores.filter((c) => c.estado === 'Activo');

      const permisos = permisosRes.data || [];
      const permisosSinGoce = permisos.filter(
        (p) => p.tipo_permiso === 'Sin goce'
      );

      const movimientosVacaciones = movimientosVacRes.data || [];
      const vacacionesUsadas = movimientosVacaciones.filter(
        (m) => m.tipo_movimiento === 'USO'
      );

      const planillas = planillasRes.data || [];
      const hoy = new Date();
      const mesActual = String(hoy.getMonth() + 1).padStart(2, '0');
      const anioActual = String(hoy.getFullYear());

      const planillasMesActual = planillas.filter((p) => {
        const fecha = p.fecha_pago?.slice(0, 10);
        if (!fecha) return false;
        return fecha.startsWith(`${anioActual}-${mesActual}`);
      });

      const descuentosMes = planillasMesActual.reduce((acc, p) => {
        return (
          acc +
          Number(p.descuento_igss || 0) +
          Number(p.descuento_isr || 0) +
          Number(p.descuento_permiso_sin_goce || 0) +
          Number(p.otras_deducciones || 0)
        );
      }, 0);

      setResumen({
        usuarios: (usuariosRes.data || []).length,
        colaboradoresActivos: activos.length,
        planillas: planillas.length,
        prestaciones: (prestacionesRes.data || []).length,
        productividad: (productividadRes.data || []).length,
        permisosSinGoce: permisosSinGoce.length,
        vacacionesUsadas: vacacionesUsadas.length,
        descuentosMes: descuentosMes.toFixed(2)
      });

      setMensaje('Dashboard actualizado correctamente');
    } catch (err) {
      setError(
        err.response?.data?.detalle ||
          err.response?.data?.error ||
          'Error al cargar el dashboard'
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarResumen();
  }, []);

  const chartData = useMemo(
    () => [
      { name: 'Usuarios', valor: resumen.usuarios },
      { name: 'Activos', valor: resumen.colaboradoresActivos },
      { name: 'Planillas', valor: resumen.planillas },
      { name: 'Prestaciones', valor: resumen.prestaciones },
      { name: 'Productividad', valor: resumen.productividad }
    ],
    [resumen]
  );

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Dashboard</h2>
          <p className="text-muted mb-0">
            Resumen general del sistema
            {usuario?.username ? (
              <>
                {' '}
                - Bienvenido, <strong>{usuario.username}</strong>
              </>
            ) : null}
          </p>
        </div>

        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-primary d-flex align-items-center gap-2"
            onClick={cargarResumen}
            disabled={cargando}
          >
            <RefreshCw size={18} />
            {cargando ? 'Recargando...' : 'Recargar'}
          </button>

          <button
            className="btn btn-outline-danger d-flex align-items-center gap-2"
            onClick={cerrarSesion}
          >
            <LogOut size={18} />
            Cerrar sesión
          </button>
        </div>
      </div>

      {mensaje && <div className="alert alert-success py-2">{mensaje}</div>}
      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="row g-4 mb-4">
        <ResumenCard
          titulo="Usuarios"
          valor={resumen.usuarios}
          icono={<Users size={22} />}
        />
        <ResumenCard
          titulo="Colaboradores activos"
          valor={resumen.colaboradoresActivos}
          icono={<UserCheck size={22} />}
        />
        <ResumenCard
          titulo="Planillas"
          valor={resumen.planillas}
          icono={<FileText size={22} />}
        />
        <ResumenCard
          titulo="Prestaciones"
          valor={resumen.prestaciones}
          icono={<Briefcase size={22} />}
        />
        <ResumenCard
          titulo="Productividad"
          valor={resumen.productividad}
          icono={<Activity size={22} />}
        />
        <ResumenCard
          titulo="Permisos sin goce"
          valor={resumen.permisosSinGoce}
          icono={<Clock size={22} />}
        />
        <ResumenCard
          titulo="Vacaciones usadas"
          valor={resumen.vacacionesUsadas}
          icono={<Calendar size={22} />}
        />
        <ResumenCard
          titulo="Descuentos del mes"
          valor={`Q ${resumen.descuentosMes}`}
          icono={<DollarSign size={22} />}
        />
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-8">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h5 className="card-title mb-3">Resumen general</h5>

              <div style={{ width: '100%', height: '320px' }}>
                <ResponsiveContainer>
                  <BarChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="valor" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <p className="text-muted small mb-0">
                Visualización rápida de los principales registros del sistema.
              </p>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h5 className="card-title mb-3">Acceso rápido</h5>

              <div className="d-grid gap-2">
                <Link to="/usuarios" className="btn btn-outline-primary text-start">
                  Usuarios
                </Link>
                <Link
                  to="/colaboradores"
                  className="btn btn-outline-primary text-start"
                >
                  Colaboradores
                </Link>
                <Link to="/planillas" className="btn btn-outline-primary text-start">
                  Planillas
                </Link>
                <Link
                  to="/productividad"
                  className="btn btn-outline-primary text-start"
                >
                  Productividad
                </Link>
                <Link
                  to="/prestaciones"
                  className="btn btn-outline-primary text-start"
                >
                  Prestaciones
                </Link>
                <Link
                  to="/vacaciones-permisos"
                  className="btn btn-outline-primary text-start"
                >
                  Vacaciones y permisos
                </Link>
              </div>

              <p className="text-muted small mt-3 mb-0">
                Accesos directos a los módulos principales.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="card-title mb-3">Módulos administrativos</h5>

          <div className="row g-3">
            <ModuloCard
              to="/usuarios"
              titulo="Usuarios"
              descripcion="Administración de accesos al sistema"
              icono={<Users size={20} />}
            />
            <ModuloCard
              to="/colaboradores"
              titulo="Colaboradores"
              descripcion="Gestión de empleados y personal"
              icono={<UserCheck size={20} />}
            />
            <ModuloCard
              to="/planillas"
              titulo="Planillas"
              descripcion="Generación y consulta de planillas"
              icono={<FileText size={20} />}
            />
            <ModuloCard
              to="/productividad"
              titulo="Productividad"
              descripcion="Horas extra y ausencias"
              icono={<Activity size={20} />}
            />
            <ModuloCard
              to="/prestaciones"
              titulo="Prestaciones"
              descripcion="Cálculos y registros laborales"
              icono={<Briefcase size={20} />}
            />
            <ModuloCard
              to="/vacaciones-permisos"
              titulo="Vacaciones y permisos"
              descripcion="Saldos, uso y permisos"
              icono={<Calendar size={20} />}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function ResumenCard({ titulo, valor, icono }) {
  return (
    <div className="col-md-6 col-xl-3">
      <div className="card shadow-sm h-100">
        <div className="card-body d-flex justify-content-between align-items-center">
          <div>
            <h6 className="text-muted mb-1">{titulo}</h6>
            <h3 className="mb-0">{valor}</h3>
          </div>
          <div className="text-primary">{icono}</div>
        </div>
      </div>
    </div>
  );
}

function ModuloCard({ to, titulo, descripcion, icono }) {
  return (
    <div className="col-md-6 col-lg-4">
      <Link to={to} className="text-decoration-none">
        <div className="card shadow-sm h-100">
          <div className="card-body d-flex align-items-start gap-3">
            <div className="text-primary mt-1">{icono}</div>
            <div>
              <h5 className="text-dark mb-1">{titulo}</h5>
              <p className="text-muted mb-0 small">{descripcion}</p>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}