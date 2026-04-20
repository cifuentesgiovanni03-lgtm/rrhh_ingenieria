import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Usuarios from './pages/Usuarios';
import Colaboradores from './pages/Colaboradores';
import Planillas from './pages/Planillas';
import Productividad from './pages/Productividad';
import Prestaciones from './pages/Prestaciones';
import VacacionesPermisos from './pages/VacacionesPermisos';
import PrivateRoute from './components/PrivateRoute';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/usuarios"
          element={
            <PrivateRoute>
              <Usuarios />
            </PrivateRoute>
          }
        />

        <Route
          path="/colaboradores"
          element={
            <PrivateRoute>
              <Colaboradores />
            </PrivateRoute>
          }
        />

        <Route
          path="/planillas"
          element={
            <PrivateRoute>
              <Planillas />
            </PrivateRoute>
          }
        />

        <Route
          path="/productividad"
          element={
            <PrivateRoute>
              <Productividad />
            </PrivateRoute>
          }
        />

        <Route
          path="/prestaciones"
          element={
            <PrivateRoute>
              <Prestaciones />
            </PrivateRoute>
          }
        />

        <Route
          path="/vacaciones-permisos"
          element={
            <PrivateRoute>
              <VacacionesPermisos />
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}