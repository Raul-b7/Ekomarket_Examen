/**
 * Lista de productos del panel.
 * ADMIN ve los botones Nuevo, Editar y Eliminar; VENDEDOR solo puede ver el detalle.
 */
import { useState } from 'react';
import { Link, useLocation, useOutletContext } from 'react-router-dom';
import EstadoCarga from '../../components/EstadoCarga';
import useCarga from '../../utils/useCarga';
import { eliminarProducto, mensajeDeError, obtenerProductos } from '../../services/api';
import { formatearPrecio } from '../../utils/tienda';

export default function AdminProductos() {
  const { esAdmin } = useOutletContext();
  const { datos: productos, cargando, error, recargar } = useCarga(obtenerProductos);
  // Mensaje que deja el formulario al guardar (llega en el "state" de la navegación).
  const [aviso, setAviso] = useState(useLocation().state?.aviso || null);

  function eliminar(producto) {
    if (
      !window.confirm(`¿Eliminar "${producto.nombre}"? Esta acción no se puede deshacer.`)
    ) {
      return;
    }
    eliminarProducto(producto.id)
      .then(() => {
        setAviso({ tipo: 'success', texto: `Producto "${producto.nombre}" eliminado.` });
        recargar();
      })
      .catch((causa) => setAviso({ tipo: 'danger', texto: mensajeDeError(causa) }));
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h4 mb-0">Productos</h2>
        {esAdmin && (
          <Link to="/admin/productos/nuevo" className="btn btn-success btn-sm">
            Nuevo producto
          </Link>
        )}
      </div>

      {aviso && (
        <output className={`d-block alert alert-${aviso.tipo} py-2`}>
          {aviso.texto}
        </output>
      )}

      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />

      {!cargando && !error && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                <th scope="col">Código</th>
                <th scope="col">Categoría</th>
                <th scope="col" className="text-end">
                  Precio
                </th>
                <th scope="col" className="text-end">
                  Stock
                </th>
                <th scope="col" className="text-end">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {productos.map((producto) => (
                <tr key={producto.id}>
                  <td>{producto.nombre}</td>
                  <td>{producto.codigo}</td>
                  <td>{producto.categoriaNombre || '—'}</td>
                  <td className="text-end">{formatearPrecio(producto.precio)}</td>
                  <td className="text-end">
                    <span className={producto.stock === 0 ? 'badge text-bg-danger' : ''}>
                      {producto.stock}
                    </span>
                    {Number.isInteger(producto.stockCritico) &&
                      producto.stock <= producto.stockCritico && (
                        <output
                          className="badge text-bg-warning ms-1"
                          aria-label="Alerta de stock crítico"
                        >
                          Stock crítico
                        </output>
                      )}
                  </td>
                  <td className="text-end text-nowrap">
                    <Link
                      to={`/admin/productos/${producto.id}`}
                      className="btn btn-outline-secondary btn-sm"
                    >
                      Ver
                    </Link>
                    {esAdmin && (
                      <>
                        <Link
                          to={`/admin/productos/${producto.id}/editar`}
                          className="btn btn-outline-success btn-sm ms-1"
                        >
                          Editar
                        </Link>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm ms-1"
                          onClick={() => eliminar(producto)}
                        >
                          Eliminar
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {productos.length === 0 && <p className="text-muted">No hay productos.</p>}
        </div>
      )}
    </>
  );
}
