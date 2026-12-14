import { useEffect, useState } from 'react';
import { mensajeDeError } from '../services/api';

export default function useCarga(cargar, parametro) {
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState({
    peticion: null,
    datos: null,
    error: null,
  });

  const peticion = `${parametro ?? ''}#${intento}`;

  useEffect(() => {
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

  const cargando = resultado.peticion !== peticion;
  return {
    datos: cargando ? null : resultado.datos,
    error: cargando ? null : resultado.error,
    cargando,
    recargar: () => setIntento((anterior) => anterior + 1),
  };
}
