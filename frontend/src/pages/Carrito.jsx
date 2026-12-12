/**
 * Carrito de compras (antes carrito.html + js/carrito.js).
 *
 * Props:
 *   carrito            -> lista de productos guardados (estado de App)
 *   onCambiarCantidad  -> suma o resta unidades
 *   onEliminar         -> quita un producto
 *   sesion             -> sesión actual { token, nombre, email, rol } o null
 *
 * "Proceder al pago" continúa en el checkout, donde se registra la dirección de envío.
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import EncabezadoPagina from '../components/EncabezadoPagina';
import ItemCarrito from '../components/ItemCarrito';
import { COSTO_ENVIO, CUPONES, formatearPrecio, redondearMonto } from '../utils/tienda';

export default function Carrito({ carrito, onCambiarCantidad, onEliminar, sesion }) {
  // Estado local de esta página: el texto del cupón y el cupón aplicado.
  const [codigo, setCodigo] = useState('');
  const [cuponActivo, setCuponActivo] = useState(null);
  const [mensaje, setMensaje] = useState({ texto: '', esError: false });
  const [errorPago, setErrorPago] = useState('');
  const navigate = useNavigate();

  const vacio = carrito.length === 0;

  // Un carrito vacío deja sin efecto el cupón (antes se hacía dentro de dibujar()).
  if (vacio && cuponActivo) {
    setCuponActivo(null);
    setMensaje({ texto: '', esError: false });
  }

  // Valores calculados en cada render a partir de las props: no necesitan estado.
  const subtotal = redondearMonto(
    carrito.reduce((total, item) => total + item.precio * item.cantidad, 0),
  );
  const envio = vacio ? 0 : COSTO_ENVIO;
  // El descuento se aplica sobre los productos, no sobre el envío.
  const rebaja = cuponActivo ? redondearMonto(subtotal * CUPONES[cuponActivo]) : 0;
  const total = redondearMonto(subtotal - rebaja + envio);

  function aplicarCupon(evento) {
    evento.preventDefault();
    const texto = codigo.trim().toUpperCase();

    if (texto === '') {
      setMensaje({ texto: 'Ingresa un código de cupón.', esError: true });
      return;
    }
    if (vacio) {
      setMensaje({
        texto: 'Agrega productos al carrito antes de usar un cupón.',
        esError: true,
      });
      return;
    }
    if (!Object.prototype.hasOwnProperty.call(CUPONES, texto)) {
      setCuponActivo(null);
      setMensaje({ texto: `El cupón "${texto}" no es válido.`, esError: true });
      return;
    }

    setCuponActivo(texto);
    setMensaje({
      texto: `¡Cupón ${texto} aplicado! ${CUPONES[texto] * 100}% de descuento.`,
      esError: false,
    });
  }

  function procederAlPago() {
    setErrorPago('');
    const rutaCheckout = cuponActivo
      ? `/checkout?cupon=${encodeURIComponent(cuponActivo)}`
      : '/checkout';

    if (!sesion) {
      navigate('/login', { state: { desde: rutaCheckout } });
      return;
    }
    if (sesion.rol !== 'CLIENTE') {
      setErrorPago('Las compras se realizan con una cuenta de cliente.');
      return;
    }

    navigate(rutaCheckout);
  }

  return (
    <main>
      <EncabezadoPagina
        titulo="Carrito de compras"
        descripcion="Revisa tus productos ecológicos antes de finalizar tu compra."
      />

      <section className="eco carrito container py-5">
        <div className="row g-4">
          <div className="col-12 col-lg-8">
            <div id="lista-carrito">
              {carrito.map((item) => (
                <ItemCarrito
                  key={item.id}
                  item={item}
                  onCambiarCantidad={onCambiarCantidad}
                  onEliminar={onEliminar}
                />
              ))}
            </div>

            {vacio && (
              <p id="carrito-vacio" className="text-muted">
                Tu carrito está vacío.{' '}
                <Link to="/productos">Explora nuestros productos</Link> para empezar.
              </p>
            )}
          </div>

          <div className="col-12 col-lg-4">
            <div className="card shadow-sm">
              <div className="card-body">
                <h2 className="card-title h5 mb-3">Resumen de compra</h2>
                <ul className="list-group list-group-flush mb-3">
                  <li className="list-group-item d-flex justify-content-between px-0">
                    <span>Subtotal</span>
                    <span id="monto-subtotal">{formatearPrecio(subtotal)}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between px-0">
                    <span>Envío</span>
                    <span id="monto-envio">{formatearPrecio(envio)}</span>
                  </li>
                  {rebaja > 0 && (
                    <li className="list-group-item d-flex justify-content-between px-0 text-success">
                      <span>Descuento</span>
                      <span id="monto-descuento">-{formatearPrecio(rebaja)}</span>
                    </li>
                  )}
                  <li className="list-group-item d-flex justify-content-between px-0 fw-bold">
                    <span>Total</span>
                    <span id="monto-total">{formatearPrecio(total)}</span>
                  </li>
                </ul>

                <form id="form-cupon" className="mb-3" onSubmit={aplicarCupon}>
                  <label htmlFor="input-cupon" className="form-label small">
                    ¿Tienes un cupón de descuento?
                  </label>
                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      id="input-cupon"
                      placeholder="Ej: ECO10"
                      autoComplete="off"
                      value={codigo}
                      onChange={(evento) => setCodigo(evento.target.value)}
                    />
                    <button className="btn btn-outline-success" type="submit">
                      Aplicar
                    </button>
                  </div>
                  {/* <output> anuncia el mensaje del cupón a los lectores de pantalla. */}
                  <output
                    className={`d-block small mt-2 mb-0 ${mensaje.esError ? 'text-danger' : 'text-success'}`}
                  >
                    {mensaje.texto}
                  </output>
                </form>

                <button
                  type="button"
                  className="btn btn-success w-100 mb-2"
                  disabled={vacio}
                  onClick={procederAlPago}
                >
                  Proceder al pago
                </button>
                {!sesion && !vacio && (
                  <p className="small text-muted mb-2">
                    Para pagar debes iniciar sesión con tu cuenta de cliente.
                  </p>
                )}
                {errorPago && (
                  <div className="alert alert-danger py-2 small" role="alert">
                    {errorPago}
                  </div>
                )}
                <Link to="/productos" className="btn btn-outline-success w-100">
                  Seguir comprando
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
