import { Link } from 'react-router-dom';
import EncabezadoPagina from '../components/EncabezadoPagina';
import EstadoCarga from '../components/EstadoCarga';
import ProductoCard from '../components/ProductoCard';
import useCarga from '../utils/useCarga';
import { obtenerProductos } from '../services/api';

export default function Ofertas({ onAgregar }) {
  const { datos: productos, cargando, error, recargar } = useCarga(obtenerProductos);

  return (
    <main>
      <EncabezadoPagina
        titulo="Ofertas"
        descripcion="Aprovecha nuestras promociones y elige alternativas sustentables para tu día a día."
      />

      <section className="container pb-4">
        <output className="alert alert-success text-center d-block">
          <h2 className="h5">10 % de descuento con el cupón ECO10</h2>
          <p className="mb-0">
            Ingresa el código en tu carrito. El descuento se aplica a los productos antes
            de sumar el envío.
          </p>
        </output>
      </section>

      <section className="container pb-5">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <h2 className="h4 mb-0">Productos participantes</h2>
          <Link to="/carrito" className="btn btn-outline-success btn-sm">
            Ir al carrito
          </Link>
        </div>

        <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />
        {!cargando && !error && (
          <div className="row g-4">
            {productos.map((producto) => (
              <div className="col-12 col-md-6 col-lg-4" key={producto.id}>
                <ProductoCard {...producto} onAgregar={() => onAgregar(producto)} />
              </div>
            ))}
            {productos.length === 0 && (
              <p className="text-muted">No hay productos disponibles por ahora.</p>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
