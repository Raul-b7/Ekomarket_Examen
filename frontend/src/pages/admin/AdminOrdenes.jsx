/** Lista de órdenes (boletas) del panel: ADMIN y VENDEDOR. */
import { Link } from 'react-router-dom';
import EstadoCarga from '../../components/EstadoCarga';
import useCarga from '../../utils/useCarga';
import { obtenerBoletas } from '../../services/api';
import { formatearFecha, formatearPrecio } from '../../utils/tienda';

export default function AdminOrdenes() {
  const { datos: boletas, cargando, error, recargar } = useCarga(obtenerBoletas);

  return (
    <>
      <h2 className="h4 mb-3">Órdenes</h2>

      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />

      {!cargando && !error && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th scope="col">N°</th>
                <th scope="col">Fecha</th>
                <th scope="col">Cliente</th>
                <th scope="col" className="text-end">
                  Total
                </th>
                <th scope="col">Estado</th>
                <th scope="col" className="text-end">
                  Detalle
                </th>
              </tr>
            </thead>
            <tbody>
              {boletas.map((boleta) => (
                <tr key={boleta.id}>
                  <td>{boleta.numero}</td>
                  <td>{formatearFecha(boleta.fecha)}</td>
                  <td>{boleta.usuarioNombre || 'Usuario eliminado'}</td>
                  <td className="text-end">{formatearPrecio(boleta.total)}</td>
                  <td>
                    <span
                      className={`badge ${boleta.estado === 'PAGADA' ? 'text-bg-success' : 'text-bg-secondary'}`}
                    >
                      {boleta.estado === 'PAGADA' ? 'Pagada' : 'Anulada'}
                    </span>
                  </td>
                  <td className="text-end">
                    <Link
                      to={`/admin/ordenes/${boleta.id}`}
                      className="btn btn-outline-secondary btn-sm"
                    >
                      Ver
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {boletas.length === 0 && <p className="text-muted">Todavía no hay órdenes.</p>}
        </div>
      )}
    </>
  );
}
