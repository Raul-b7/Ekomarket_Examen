import { Link, useLocation } from 'react-router-dom';
import EncabezadoPagina from '../components/EncabezadoPagina';

export default function CompraFallida() {
  const mensaje = useLocation().state?.mensaje;

  return (
    <main>
      <EncabezadoPagina
        titulo="No pudimos completar la compra"
        descripcion="Tu pedido no se registró. Revisa el mensaje y vuelve a intentarlo."
      />
      <section className="container pb-5">
        <div
          className="alert alert-danger mx-auto"
          role="alert"
          style={{ maxWidth: '42rem' }}
        >
          <p>{mensaje || 'Ocurrió un error inesperado al procesar tu pedido.'}</p>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/carrito" className="btn btn-outline-danger">
              Revisar carrito
            </Link>
            <Link to="/productos" className="btn btn-outline-secondary">
              Volver a productos
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
