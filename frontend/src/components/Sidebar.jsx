import { Link, useLocation } from 'react-router-dom';

export default function Sidebar() {
  const location = useLocation();

  const menu = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/usuarios', label: 'Usuarios' },
    { path: '/colaboradores', label: 'Colaboradores' },
    { path: '/planillas', label: 'Planillas' },
    { path: '/productividad', label: 'Productividad' },
    { path: '/prestaciones', label: 'Prestaciones' },
    { path: '/vacaciones-permisos', label: 'Vacaciones y Permisos' }
  ];

  return (
    <div className="bg-dark text-white p-3 vh-100" style={{ width: '250px' }}>
      <h4 className="mb-4">Sistema Nómina</h4>

      <div className="nav flex-column">
        {menu.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-link rounded mb-2 ${
              location.pathname === item.path
                ? 'bg-primary text-white'
                : 'text-light'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}