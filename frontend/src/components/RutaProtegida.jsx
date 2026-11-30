/**
 * Protege una página según la sesión y el rol, como el guardia de una zona VIP.
 *
 * Props:
 *   sesion    -> { token, nombre, email, rol } o null
 *   roles     -> lista de roles que pueden entrar (ej: ['ADMIN', 'VENDEDOR'])
 *   children  -> la página protegida
 *   redirigirA -> a dónde mandar a quien no tiene el rol (por defecto, la tienda "/")
 *
 * Sin sesión: lleva al login (y recuerda a dónde quería ir).
 * Con sesión pero sin el rol: lo saca de ahí.
 */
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
