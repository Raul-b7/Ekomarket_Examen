/**
 * Catálogo (antes productos.html).
 * Los productos y las categorías vienen del backend (GET /productos y /categorias)
 * y se agrupan por categoría.
 *
 * Props: onAgregar -> función de App que agrega un producto al carrito.
 */
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import EncabezadoPagina from '../components/EncabezadoPagina';
import ProductoCard from '../components/ProductoCard';
import useCarga from '../utils/useCarga';
import { obtenerCategorias, obtenerProductos } from '../services/api';

// Pide las categorías y los productos al mismo tiempo.
function cargarCatalogo() {
  return Promise.all([obtenerCategorias(), obtenerProductos()]);
}

export default function Productos({ onAgregar }) {
  const { datos, cargando, error, recargar } = useCarga(cargarCatalogo);
  const [categorias, productos] = datos || [[], []];
  const { hash } = useLocation();

  // Los datos llegan después de dibujar la página: cuando ya están, se baja al
  // ancla de la categoría (por ejemplo, /productos#cuidado-personal).
  useEffect(() => {
    if (!cargando && hash) {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    }
  }, [cargando, hash]);

  return (
    <main>
      <EncabezadoPagina
        titulo="Nuestros Productos"
        descripcion="Descubre nuestra selección de productos ecológicos y sostenibles, organizados por categoría."
      />

      {cargando && (
        <output className="d-block container py-5 text-center">
          <div className="spinner-border text-success" aria-hidden="true"></div>
          <p className="mt-3 text-muted">Cargando productos...</p>
        </output>
      )}

      {error && (
        <div className="container py-5">
          <div className="alert alert-danger text-center" role="alert">
            <p className="mb-2">No pudimos cargar los productos. {error}</p>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={recargar}
            >
              Reintentar
            </button>
          </div>
        </div>
      )}

      {!cargando &&
        !error &&
        categorias.map((categoria) => (
          <section
            key={categoria.id}
            id={categoria.slug}
            className="eco productos container py-5"
          >
            <h2 className="text-center mb-4">
              <span>Eco</span>
              {categoria.nombre}
            </h2>

            <div className="row g-4">
              {/* filter deja solo los productos de esta categoría; map dibuja una tarjeta por cada uno. */}
              {productos
                .filter((producto) => producto.categoriaId === categoria.id)
                .map((producto) => (
                  <div className="col-12 col-md-6 col-lg-4" key={producto.id}>
                    <ProductoCard {...producto} onAgregar={() => onAgregar(producto)} />
                  </div>
                ))}
            </div>
          </section>
        ))}
    </main>
  );
}
