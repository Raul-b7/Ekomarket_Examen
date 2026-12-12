/** Detalle de una orden (boleta): cliente, productos y montos. ADMIN y VENDEDOR. */
import { Link, useParams } from 'react-router-dom';
import EstadoCarga from '../../components/EstadoCarga';
import useCarga from '../../utils/useCarga';
import { obtenerBoleta } from '../../services/api';
import { formatearFecha, formatearPrecio } from '../../utils/tienda';

export default function AdminOrdenDetalle() {
  const { id } = useParams();
  const { datos: boleta, cargando, error, recargar } = useCarga(obtenerBoleta, id);

  return (
    <>
      <Link to="/admin/ordenes" className="btn btn-link px-0 mb-3">
        ← Volver a órdenes
      </Link>

      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />

      {!cargando && !error && (
        <div className="card shadow-sm">
          <div className="card-body">
            <h2 className="card-title h4">Boleta N° {boleta.numero}</h2>
            <dl className="row">
              <dt className="col-sm-3">Fecha</dt>
              <dd className="col-sm-9">{formatearFecha(boleta.fecha)}</dd>
              <dt className="col-sm-3">Cliente</dt>
              <dd className="col-sm-9">
                {boleta.usuarioNombre
                  ? `${boleta.usuarioNombre} (${boleta.usuarioEmail})`
                  : 'Usuario eliminado'}
              </dd>
              {boleta.direccionEnvio && (
                <>
                  <dt className="col-sm-3">Dirección de envío</dt>
                  <dd className="col-sm-9">{boleta.direccionEnvio}</dd>
                </>
              )}
              <dt className="col-sm-3">Estado</dt>
              <dd className="col-sm-9">
                {boleta.estado === 'PAGADA' ? 'Pagada' : 'Anulada'}
              </dd>
            </dl>

            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th scope="col">Producto</th>
                    <th scope="col" className="text-end">
                      Precio unitario
                    </th>
                    <th scope="col" className="text-end">
                      Cantidad
                    </th>
                    <th scope="col" className="text-end">
                      Subtotal
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {boleta.detalles.map((detalle) => (
                    <tr key={detalle.productoId}>
                      <td>{detalle.nombreProducto}</td>
                      <td className="text-end">
                        {formatearPrecio(detalle.precioUnitario)}
                      </td>
                      <td className="text-end">{detalle.cantidad}</td>
                      <td className="text-end">{formatearPrecio(detalle.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={3} className="text-end">
                      Subtotal
                    </td>
                    <td className="text-end">{formatearPrecio(boleta.subtotal)}</td>
                  </tr>
                  {boleta.descuento > 0 && (
                    <tr className="text-success">
                      <td colSpan={3} className="text-end">
                        Descuento ({boleta.cupon})
                      </td>
                      <td className="text-end">-{formatearPrecio(boleta.descuento)}</td>
                    </tr>
                  )}
                  <tr>
                    <td colSpan={3} className="text-end">
                      Envío
                    </td>
                    <td className="text-end">{formatearPrecio(boleta.envio)}</td>
                  </tr>
                  <tr className="fw-bold">
                    <td colSpan={3} className="text-end">
                      Total
                    </td>
                    <td className="text-end">{formatearPrecio(boleta.total)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
