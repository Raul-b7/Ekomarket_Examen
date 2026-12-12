import { Link, useLocation } from 'react-router-dom';
import EncabezadoPagina from '../components/EncabezadoPagina';
import { formatearPrecio } from '../utils/tienda';

export default function CompraExitosa() {
  const boleta = useLocation().state?.boleta;

  return (
    <main>
      <EncabezadoPagina
        titulo="¡Compra exitosa!"
        descripcion="Tu pedido fue registrado correctamente. Gracias por elegir EcoMarket."
      />
      <section className="container pb-5">
        <div className="card shadow-sm mx-auto" style={{ maxWidth: '42rem' }}>
          <div className="card-body p-4 text-center">
            {boleta ? (
              <>
                <p>
                  Número de boleta: <strong>{boleta.numero}</strong>
                </p>
                <p>
                  Total: <strong>{formatearPrecio(boleta.total)}</strong>
                </p>
                {boleta.direccionEnvio && (
                  <p>
                    Enviaremos tu pedido a: <strong>{boleta.direccionEnvio}</strong>
                  </p>
                )}
              </>
            ) : (
              <p>
                Puedes revisar el estado de tu pedido en la sección de órdenes de tu
                cuenta.
              </p>
            )}
            <Link to="/productos" className="btn btn-success">
              Seguir comprando
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
