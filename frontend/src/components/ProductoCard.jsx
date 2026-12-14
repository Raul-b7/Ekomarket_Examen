import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatearPrecio } from '../utils/tienda';

export default function ProductoCard({
  id,
  nombre,
  descripcion,
  precio,
  imagen,
  alt,
  stock,
  onAgregar,
}) {
  const [agregado, setAgregado] = useState(false);
  const sinStock = stock === 0;

  let textoBoton = 'Agregar al carrito';
  if (sinStock) textoBoton = 'Sin stock';
  else if (agregado) textoBoton = 'Agregado ✓';

  useEffect(() => {
    if (!agregado) return;
    const temporizador = setTimeout(() => setAgregado(false), 1200);
    return () => clearTimeout(temporizador);
  }, [agregado]);

  function agregar() {
    onAgregar?.();
    setAgregado(true);
  }

  return (
    <div className="card h-100 shadow-sm">
      <img src={imagen} className="card-img-top img-fluid p-4" alt={alt || nombre} />
      <div className="card-body d-flex flex-column">
        <h3 className="card-title h5">
          {id ? (
            <Link
              to={`/productos/${id}`}
              className="link-body-emphasis text-decoration-none"
            >
              {nombre}
            </Link>
          ) : (
            nombre
          )}
        </h3>
        <p className="card-text">{descripcion}</p>
        <p className="card-text fw-bold mt-auto">{formatearPrecio(precio)}</p>
        <button
          type="button"
          className="btn btn-success"
          disabled={agregado || sinStock}
          onClick={agregar}
        >
          {textoBoton}
        </button>
      </div>
    </div>
  );
}
