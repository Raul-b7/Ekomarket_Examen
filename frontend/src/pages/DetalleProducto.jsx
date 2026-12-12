import { Link, useParams } from 'react-router-dom';
import EstadoCarga from '../components/EstadoCarga';
import useCarga from '../utils/useCarga';
import { obtenerProducto } from '../services/api';
import { formatearPrecio } from '../utils/tienda';

export default function DetalleProducto({ onAgregar }) {
  const { id } = useParams();
  const { datos: producto, cargando, error, recargar } = useCarga(obtenerProducto, id);

  return (
    <main className="container py-4">
      <Link to="/productos" className="btn btn-link px-0 mb-3">
        ← Volver a productos
      </Link>
      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />

      {!cargando && !error && (
        <article className="card shadow-sm">
          <div className="row g-0">
            <div className="col-12 col-md-5">
              <img
                src={producto.imagen}
                alt={producto.alt || producto.nombre}
                className="img-fluid w-100 h-100 object-fit-contain p-4"
              />
            </div>
            <div className="col-12 col-md-7">
              <div className="card-body p-4">
                <p className="text-success mb-2">{producto.categoriaNombre}</p>
                <h1 className="h2">{producto.nombre}</h1>
                <p>{producto.descripcion}</p>
                <p className="h4 fw-bold">{formatearPrecio(producto.precio)}</p>
                <p className={producto.stock > 0 ? 'text-success' : 'text-danger'}>
                  {producto.stock > 0
                    ? `${producto.stock} unidades disponibles`
                    : 'Producto sin stock'}
                </p>
                <button
                  type="button"
                  className="btn btn-success"
                  disabled={producto.stock === 0}
                  onClick={() => onAgregar(producto)}
                >
                  Agregar al carrito
                </button>
              </div>
            </div>
          </div>
        </article>
      )}
    </main>
  );
}
