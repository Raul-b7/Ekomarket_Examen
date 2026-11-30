/**
 * useProductos: entrega el catálogo de productos.
 *
 * Parte con la copia local (src/data/productos.json) para que la página se vea al
 * instante y luego pide la lista a la API (GET /api/productos). Si la API responde,
 * se usan sus datos; si no está levantada o falla, se queda la copia local.
 * Así el sitio sigue funcionando en pruebas locales aunque no haya backend.
 *
 * Devuelve { productos, origen }, donde origen es 'local' o 'api'.
 */
import { useEffect, useState } from 'react';
import productosLocales from '../data/productos.json';

// En desarrollo, Vite redirige /api al backend (ver vite.config.js).
// Para otro servidor, define VITE_API_URL (por ejemplo, https://mi-api.com/api).
const API_URL = import.meta.env?.VITE_API_URL || '/api';

export default function useProductos() {
  const [estado, setEstado] = useState({ productos: productosLocales, origen: 'local' });

  useEffect(() => {
    // AbortController cancela la petición si la página se cierra antes de que responda.
    const control = new AbortController();

    fetch(`${API_URL}/productos`, { signal: control.signal })
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
        return respuesta.json();
      })
      .then((datos) => {
        // Solo se reemplaza la copia local si llegó una lista con productos.
        if (Array.isArray(datos) && datos.length > 0) {
          setEstado({ productos: datos, origen: 'api' });
        }
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          console.info('API de productos no disponible, se usa la copia local.');
        }
      });

    return () => control.abort();
  }, []);

  return estado;
}
