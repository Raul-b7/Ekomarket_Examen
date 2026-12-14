import { Navigate, useLocation } from 'react-router-dom';

export default function RutaProtegida({ sesion, roles, children, redirigirA = '/' }) {
  const { pathname } = useLocation();

  if (!sesion) {
    return <Navigate to="/login" replace state={{ desde: pathname }} />;
  }
  if (roles && !roles.includes(sesion.rol)) {
    return <Navigate to={redirigirA} replace />;
  }
  return children;
}
