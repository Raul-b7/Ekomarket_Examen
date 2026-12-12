/**
 * App: el "cerebro" del sitio.
 *
 * 1. Define las rutas: cada antiguo archivo .html ahora es una página en src/pages,
 *    más el registro y el panel /admin (protegido por rol con RutaProtegida).
 * 2. Guarda el carrito y la sesión con useState, porque los usan varias páginas
 *    (el menú muestra el contador y el saludo; Productos agrega; Carrito modifica).
 * 3. Pasa esos datos y funciones a las páginas mediante props.
 */
import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import RutaProtegida from './components/RutaProtegida';
import Inicio from './pages/Inicio';
import Productos from './pages/Productos';
import DetalleProducto from './pages/DetalleProducto';
import Categorias from './pages/Categorias';
import Ofertas from './pages/Ofertas';
import Nosotros from './pages/Nosotros';
import Blog from './pages/Blog';
import DetalleBlog from './pages/DetalleBlog';
import Contacto from './pages/Contacto';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Carrito from './pages/Carrito';
import Checkout from './pages/Checkout';
import CompraExitosa from './pages/CompraExitosa';
import CompraFallida from './pages/CompraFallida';
import PanelAdmin from './pages/admin/PanelAdmin';
import AdminProductos from './pages/admin/AdminProductos';
import AdminProductoDetalle from './pages/admin/AdminProductoDetalle';
import AdminProductoForm from './pages/admin/AdminProductoForm';
import AdminCategorias from './pages/admin/AdminCategorias';
import AdminUsuarios from './pages/admin/AdminUsuarios';
import AdminOrdenes from './pages/admin/AdminOrdenes';
import AdminOrdenDetalle from './pages/admin/AdminOrdenDetalle';
import { registrarSesionInvalida, renovarSesion } from './services/api';
import {
  CLAVE_CARRITO,
  CLAVE_SESION,
  CLAVE_TEMA,
  ROLES_PANEL,
  esIdDeProducto,
  esSesionValida,
  guardar,
  leerGuardado,
} from './utils/tienda';
import { demoraHastaRenovacion } from './utils/jwt';

export default function App() {
  // El valor inicial se lee de localStorage, así el carrito sobrevive a una recarga.
  // Se descartan los productos del antiguo JSON (su id no es un id del backend).
  const [carrito, setCarrito] = useState(() => {
    const guardado = leerGuardado(CLAVE_CARRITO, []);
    return Array.isArray(guardado)
      ? guardado.filter((item) => esIdDeProducto(item.id))
      : [];
  });
  // Solo sirve una sesión con token del backend (se descartan las del login falso).
  const [sesion, setSesion] = useState(() => {
    const guardado = leerGuardado(CLAVE_SESION, null);
    return esSesionValida(guardado) ? guardado : null;
  });

  // useEffect: cada vez que cambia el carrito o la sesión, se guarda en localStorage.
  useEffect(() => guardar(CLAVE_CARRITO, carrito), [carrito]);
  useEffect(() => guardar(CLAVE_SESION, sesion), [sesion]);

  // Si el backend rechaza el token (vencido o inválido), se cierra la sesión.
  useEffect(() => {
    registrarSesionInvalida(() => setSesion(null));
    return () => registrarSesionInvalida(() => {});
  }, []);

  useEffect(() => {
    if (!sesion?.token) return;
    const demora = demoraHastaRenovacion(sesion.token);
    if (demora === null) return;

    let temporizador;
    function renovar() {
      renovarSesion()
        .then(setSesion)
        .catch((error) => {
          if (error.response?.status !== 401) {
            temporizador = setTimeout(renovar, 30_000);
          }
        });
    }

    temporizador = setTimeout(renovar, demora);
    return () => clearTimeout(temporizador);
  }, [sesion]);

  // Modo oscuro: Bootstrap 5.3 cambia todos sus colores con data-bs-theme="dark" en <html>.
  const [oscuro, setOscuro] = useState(
    () => leerGuardado(CLAVE_TEMA, 'claro') === 'oscuro',
  );
  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', oscuro ? 'dark' : 'light');
    guardar(CLAVE_TEMA, oscuro ? 'oscuro' : 'claro');
  }, [oscuro]);

  // Al cambiar de página: si la dirección trae #ancla, baja hasta esa sección;
  // si no, vuelve arriba (como pasaba al abrir un .html nuevo).
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const irAlAncla = () =>
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    irAlAncla();

    // Las fotos pesan bastante: mientras cargan, empujan el contenido hacia abajo.
    // Por eso se vuelve a bajar a la sección cada vez que termina de cargar una.
    const pendientes = [...document.images].filter((imagen) => !imagen.complete);
    pendientes.forEach((imagen) => imagen.addEventListener('load', irAlAncla));
    // Limpieza: al cambiar de página se quitan esos "escuchadores".
    return () =>
      pendientes.forEach((imagen) => imagen.removeEventListener('load', irAlAncla));
    // pathname no se usa adentro, pero va a propósito: así el efecto también corre
    // al cambiar de página sin #ancla y la vista vuelve arriba.
    // oxlint-disable-next-line react/exhaustive-effect-dependencies
  }, [pathname, hash]);

  // ---- Funciones del carrito (antes: objeto Carrito de js/tienda.js) ----

  // Agrega un producto o suma 1 a su cantidad si ya estaba.
  function agregarAlCarrito(producto) {
    setCarrito((anterior) => {
      const existe = anterior.some((item) => item.id === producto.id);
      if (existe) {
        return anterior.map((item) =>
          item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item,
        );
      }
      const { id, nombre, precio, imagen } = producto;
      return [...anterior, { id, nombre, precio, imagen, cantidad: 1 }];
    });
  }

  // Suma o resta cantidad. Al llegar a 0 el producto sale del carrito.
  function cambiarCantidad(id, paso) {
    setCarrito((anterior) =>
      anterior
        .map((item) =>
          item.id === id ? { ...item, cantidad: item.cantidad + paso } : item,
        )
        .filter((item) => item.cantidad > 0),
    );
  }

  function eliminarDelCarrito(id) {
    setCarrito((anterior) => anterior.filter((item) => item.id !== id));
  }

  function vaciarCarrito() {
    setCarrito([]);
  }

  // Cantidad total de unidades: es lo que muestra el botón "Carrito (n)".
  const unidades = carrito.reduce((total, item) => total + item.cantidad, 0);

  // Pestañas del panel que solo puede abrir ADMIN; a un VENDEDOR lo devuelve al panel.
  const soloAdmin = (pagina) => (
    <RutaProtegida sesion={sesion} roles={['ADMIN']} redirigirA="/admin">
      {pagina}
    </RutaProtegida>
  );

  return (
    <>
      <Header
        unidades={unidades}
        sesion={sesion}
        onCerrarSesion={() => setSesion(null)}
        oscuro={oscuro}
        onAlternarTema={() => setOscuro(!oscuro)}
      />
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/productos" element={<Productos onAgregar={agregarAlCarrito} />} />
        <Route
          path="/productos/:id"
          element={<DetalleProducto onAgregar={agregarAlCarrito} />}
        />
        <Route path="/categorias" element={<Categorias />} />
        <Route path="/ofertas" element={<Ofertas onAgregar={agregarAlCarrito} />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:id" element={<DetalleBlog />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route
          path="/login"
          element={<Login sesion={sesion} onIniciarSesion={setSesion} />}
        />
        <Route path="/registro" element={<Registro onIniciarSesion={setSesion} />} />
        <Route
          path="/carrito"
          element={
            <Carrito
              carrito={carrito}
              onCambiarCantidad={cambiarCantidad}
              onEliminar={eliminarDelCarrito}
              sesion={sesion}
            />
          }
        />
        <Route
          path="/checkout"
          element={
            <RutaProtegida sesion={sesion} roles={['CLIENTE']} redirigirA="/carrito">
              <Checkout carrito={carrito} sesion={sesion} onVaciar={vaciarCarrito} />
            </RutaProtegida>
          }
        />
        <Route path="/compra-exitosa" element={<CompraExitosa />} />
        <Route path="/compra-fallida" element={<CompraFallida />} />

        {/* Panel: ADMIN y VENDEDOR. Las pestañas solo de ADMIN tienen su propia protección. */}
        <Route
          path="/admin"
          element={
            <RutaProtegida sesion={sesion} roles={ROLES_PANEL}>
              <PanelAdmin sesion={sesion} />
            </RutaProtegida>
          }
        >
          <Route index element={<Navigate to="productos" replace />} />
          <Route path="productos" element={<AdminProductos />} />
          <Route path="productos/nuevo" element={soloAdmin(<AdminProductoForm />)} />
          <Route path="productos/:id" element={<AdminProductoDetalle />} />
          <Route path="productos/:id/editar" element={soloAdmin(<AdminProductoForm />)} />
          <Route path="categorias" element={soloAdmin(<AdminCategorias />)} />
          <Route path="usuarios" element={soloAdmin(<AdminUsuarios />)} />
          <Route path="ordenes" element={<AdminOrdenes />} />
          <Route path="ordenes/:id" element={<AdminOrdenDetalle />} />
        </Route>
        {/* Cualquier dirección desconocida muestra el inicio. */}
        <Route path="*" element={<Inicio />} />
      </Routes>
      <Footer />
    </>
  );
}
