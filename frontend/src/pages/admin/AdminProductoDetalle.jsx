/** Detalle de un producto en el panel (ADMIN y VENDEDOR). Solo ADMIN ve "Editar". */
import { Link, useOutletContext, useParams } from 'react-router-dom';
import EstadoCarga from '../../components/EstadoCarga';
import useCarga from '../../utils/useCarga';
import { obtenerProducto } from '../../services/api';
import { formatearPrecio } from '../../utils/tienda';

export default function AdminProductoDetalle() {
  const { id } = useParams();
  const { esAdmin } = useOutletContext();
  const { datos: producto, cargando, error, recargar } = useCarga(obtenerProducto, id);

  return (
    <>
      <Link to="/admin/productos" className="btn btn-link px-0 mb-3">
        ← Volver a productos
      </Link>

      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />

      {!cargando && !error && (
        <div className="card shadow-sm">
          <div className="row g-0">
            <div className="col-md-4">
              <img
                src={producto.imagen}
                alt={producto.alt || producto.nombre}
                className="img-fluid p-4"
              />
            </div>
            <div className="col-md-8">
              <div className="card-body">
                <h2 className="card-title h4">{producto.nombre}</h2>
                <p className="card-text">{producto.descripcion}</p>
                <dl className="row mb-0">
                  <dt className="col-sm-4">Categoría</dt>
                  <dd className="col-sm-8">{producto.categoriaNombre || '—'}</dd>
                  <dt className="col-sm-4">Precio</dt>
                  <dd className="col-sm-8">{formatearPrecio(producto.precio)}</dd>
                  <dt className="col-sm-4">Stock</dt>
                  <dd className="col-sm-8">{producto.stock} unidades</dd>
                  <dt className="col-sm-4">Slug</dt>
                  <dd className="col-sm-8">
                    <code>{producto.slug}</code>
                  </dd>
                  <dt className="col-sm-4">Imagen</dt>
                  <dd className="col-sm-8 text-break">
                    <code>{producto.imagen || '—'}</code>
                  </dd>
                </dl>
                {esAdmin && (
                  <Link
                    to={`/admin/productos/${producto.id}/editar`}
                    className="btn btn-success btn-sm mt-3"
                  >
                    Editar producto
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
