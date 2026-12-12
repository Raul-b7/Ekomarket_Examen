import { Link } from 'react-router-dom';
import EncabezadoPagina from '../components/EncabezadoPagina';
import EstadoCarga from '../components/EstadoCarga';
import useCarga from '../utils/useCarga';
import { obtenerCategorias } from '../services/api';

export default function Categorias() {
  const { datos: categorias, cargando, error, recargar } = useCarga(obtenerCategorias);

  return (
    <main>
      <EncabezadoPagina
        titulo="Categorías"
        descripcion="Explora nuestras líneas de productos ecológicos y encuentra la que necesitas."
      />

      <section className="container py-5">
        <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />
        {!cargando && !error && (
          <div className="row g-4">
            {categorias.map((categoria) => (
              <article className="col-12 col-md-6 col-lg-4" key={categoria.id}>
                <div className="card h-100 shadow-sm">
                  <div className="card-body d-flex flex-column">
                    <h2 className="card-title h5">{categoria.nombre}</h2>
                    <p className="card-text text-muted">
                      Revisa los productos disponibles en esta categoría.
                    </p>
                    <Link
                      to={`/productos#${encodeURIComponent(categoria.slug)}`}
                      className="btn btn-outline-success mt-auto"
                    >
                      Ver productos
                    </Link>
                  </div>
                </div>
              </article>
            ))}
            {categorias.length === 0 && (
              <p className="text-muted">Todavía no hay categorías disponibles.</p>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
