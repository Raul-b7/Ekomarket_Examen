/**
 * Panel de administración (/admin). Muestra pestañas según el rol:
 *   ADMIN    -> Productos, Categorías, Usuarios y Órdenes (todo).
 *   VENDEDOR -> solo Productos y Órdenes, en modo lectura.
 * El contenido de cada pestaña se dibuja en <Outlet>, que recibe la sesión por contexto.
 *
 * Props: sesion -> { token, nombre, email, rol }
 */
import { NavLink, Outlet } from 'react-router-dom';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import { NOMBRES_ROL } from '../../utils/tienda';

const PESTANAS = [
  { ruta: 'productos', texto: 'Productos', roles: ['ADMIN', 'VENDEDOR'] },
  { ruta: 'categorias', texto: 'Categorías', roles: ['ADMIN'] },
  { ruta: 'usuarios', texto: 'Usuarios', roles: ['ADMIN'] },
  { ruta: 'ordenes', texto: 'Órdenes', roles: ['ADMIN', 'VENDEDOR'] },
];

export default function PanelAdmin({ sesion }) {
  const esAdmin = sesion.rol === 'ADMIN';

  return (
    <main>
      <EncabezadoPagina
        titulo="Panel de administración"
        descripcion={`Conectado como ${sesion.nombre} (${NOMBRES_ROL[sesion.rol]}).`}
      />

      <section className="container pb-5">
        <ul className="nav nav-tabs mb-4">
          {PESTANAS.filter((pestana) => pestana.roles.includes(sesion.rol)).map(
            (pestana) => (
              <li className="nav-item" key={pestana.ruta}>
                <NavLink className="nav-link" to={pestana.ruta}>
                  {pestana.texto}
                </NavLink>
              </li>
            ),
          )}
        </ul>

        <Outlet context={{ sesion, esAdmin }} />
      </section>
    </main>
  );
}
