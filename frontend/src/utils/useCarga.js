/**
 * Hook para cargar datos del backend con sus estados de "cargando" y "error".
 *
 * Uso: const { datos, cargando, error, recargar } = useCarga(obtenerProductos);
 *      useCarga(obtenerBoleta, id)  -> llama a obtenerBoleta(id) y recarga si cambia "id".
 *
 * "cargar" debe ser una función fija (definida fuera del componente), para que la
 * carga no se repita en cada render.
 */
import { useEffect, useState } from 'react';
import { mensajeDeError } from '../services/api';

export default function useCarga(cargar, parametro) {
  // Cambiar este número vuelve a ejecutar la carga (después de guardar o borrar algo).
  const [intento, setIntento] = useState(0);
  // Resultado de la última petición terminada, marcado con la petición que lo produjo.
  const [resultado, setResultado] = useState({
    peticion: null,
    datos: null,
    error: null,
  });

  // Identifica la petición actual: si cambia el parámetro o se pide recargar, es otra.
  const peticion = `${parametro ?? ''}#${intento}`;

  useEffect(() => {
    // "activo" evita guardar un resultado viejo si el componente ya cambió o se cerró.
    let activo = true;
    cargar(parametro)
      .then((datos) => activo && setResultado({ peticion, datos, error: null }))
      .catch(
        (causa) =>
          activo && setResultado({ peticion, datos: null, error: mensajeDeError(causa) }),
      );
    return () => {
      activo = false;
    };
  }, [cargar, parametro, peticion]);

  // Mientras el resultado guardado sea de otra petición, se está cargando la actual.
  const cargando = resultado.peticion !== peticion;
  return {
    datos: cargando ? null : resultado.datos,
    error: cargando ? null : resultado.error,
    cargando,
    recargar: () => setIntento((anterior) => anterior + 1),
  };
}
