import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Campo from '../components/Campo';
import EncabezadoPagina from '../components/EncabezadoPagina';
import EstadoFormulario from '../components/EstadoFormulario';
import { crearBoleta, mensajeDeError } from '../services/api';
import useValidacion from '../utils/useValidacion';
import { COSTO_ENVIO, CUPONES, formatearPrecio, redondearMonto } from '../utils/tienda';

const camposCheckout = {
  direccionEnvio: {
    etiqueta: 'La dirección de envío',
    reglas: 'requerido maximo:300',
    contador: 300,
  },
};

export default function Checkout({ carrito, sesion, onVaciar }) {
  const [parametros] = useSearchParams();
  const navigate = useNavigate();
  const cupon = parametros.get('cupon') || null;
  const form = useValidacion(camposCheckout, null, {
    direccionEnvio: sesion.direccion || '',
  });
  const [procesando, setProcesando] = useState(false);

  const subtotal = redondearMonto(
    carrito.reduce((total, item) => total + item.precio * item.cantidad, 0),
  );
  const descuento = Object.prototype.hasOwnProperty.call(CUPONES, cupon)
    ? redondearMonto(subtotal * CUPONES[cupon])
    : 0;
  const envio = carrito.length === 0 ? 0 : COSTO_ENVIO;
  const total = redondearMonto(subtotal - descuento + envio);

  function confirmarCompra() {
    setProcesando(true);
    const items = carrito.map((item) => ({
      productoId: item.id,
      cantidad: item.cantidad,
    }));

    crearBoleta(items, cupon, form.valores.direccionEnvio.trim())
      .then((boleta) => {
        onVaciar();
        navigate('/compra-exitosa', { state: { boleta } });
      })
      .catch((error) =>
        navigate('/compra-fallida', {
          state: { mensaje: mensajeDeError(error, 'No se pudo completar la compra.') },
        }),
      );
    return false;
  }

  return (
    <main>
      <EncabezadoPagina
        titulo="Finalizar compra"
        descripcion="Confirma tu dirección de envío y revisa el resumen de tu pedido."
      />

      <section className="container pb-5">
        {carrito.length === 0 ? (
          <div className="alert alert-info">
            Tu carrito está vacío. <Link to="/productos">Explora nuestros productos</Link>
            .
          </div>
        ) : (
          <div className="row g-4 justify-content-center">
            <div className="col-12 col-lg-7">
              <div className="card shadow-sm">
                <div className="card-body p-4">
                  <h2 className="h5">Dirección de envío</h2>
                  <p className="text-muted small">
                    {sesion.direccion
                      ? 'Completamos la dirección guardada en tu cuenta; puedes modificarla para este pedido.'
                      : 'Ingresa la dirección donde quieres recibir tu pedido.'}
                  </p>
                  <form
                    className="row g-3"
                    noValidate
                    onSubmit={(evento) => form.enviar(evento, confirmarCompra)}
                  >
                    <div className="col-12">
                      <Campo
                        etiqueta="Dirección de envío"
                        datos={form.campo('direccionEnvio')}
                        autoComplete="street-address"
                        placeholder="Calle, número, comuna y región"
                        disabled={procesando}
                      />
                    </div>
                    <div className="col-12 d-flex flex-wrap gap-2">
                      <button
                        type="submit"
                        className="btn btn-success"
                        disabled={procesando}
                      >
                        {procesando ? 'Procesando compra...' : 'Confirmar compra'}
                      </button>
                      <Link to="/carrito" className="btn btn-outline-secondary">
                        Volver al carrito
                      </Link>
                    </div>
                    <div className="col-12">
                      <EstadoFormulario pendientes={form.pendientes} aviso={form.aviso} />
                    </div>
                  </form>
                </div>
              </div>
            </div>

            <aside className="col-12 col-lg-5">
              <div className="card shadow-sm">
                <div className="card-body">
                  <h2 className="h5">Resumen del pedido</h2>
                  <ul className="list-group list-group-flush mb-3">
                    {carrito.map((item) => (
                      <li
                        className="list-group-item d-flex justify-content-between px-0"
                        key={item.id}
                      >
                        <span>
                          {item.nombre} × {item.cantidad}
                        </span>
                        <span>{formatearPrecio(item.precio * item.cantidad)}</span>
                      </li>
                    ))}
                    <li className="list-group-item d-flex justify-content-between px-0">
                      <span>Subtotal</span>
                      <span>{formatearPrecio(subtotal)}</span>
                    </li>
                    {descuento > 0 && (
                      <li className="list-group-item d-flex justify-content-between px-0 text-success">
                        <span>Descuento {cupon}</span>
                        <span>-{formatearPrecio(descuento)}</span>
                      </li>
                    )}
                    <li className="list-group-item d-flex justify-content-between px-0">
                      <span>Envío</span>
                      <span>{formatearPrecio(envio)}</span>
                    </li>
                    <li className="list-group-item d-flex justify-content-between px-0 fw-bold">
                      <span>Total</span>
                      <span>{formatearPrecio(total)}</span>
                    </li>
                  </ul>
                  <p className="small text-muted mb-0">
                    El backend volverá a calcular los montos y validar el stock antes de
                    confirmar la compra.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}
