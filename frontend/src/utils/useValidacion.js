import { useRef, useState } from 'react';
import { REGLAS, FORMATOS } from './validaciones';

const REGLAS_SOBRE_VACIO = ['requerido', 'seleccion'];

export default function useValidacion(config, mensajeExito, iniciales = {}) {
  const ids = Object.keys(config);

  const [valores, setValores] = useState(() =>
    Object.fromEntries(ids.map((id) => [id, String(iniciales[id] ?? '')])),
  );
  const [revision, setRevision] = useState({});
  const [aviso, setAviso] = useState(null);
  const referencias = useRef({});

  function evaluar(id, valor) {
    const { reglas, etiqueta = 'Este campo' } = config[id];
    let sugerencia = null;

    for (const declarada of reglas.trim().split(/\s+/)) {
      const [nombre, parametro] = declarada.split(':');
      const regla = REGLAS[nombre];

      if (!regla) continue;
      if (valor.trim() === '' && !REGLAS_SOBRE_VACIO.includes(nombre)) continue;

      const resultado = regla(valor, parametro, etiqueta);
      if (!resultado.valido) {
        return { valido: false, mensaje: resultado.mensaje };
      }
      if (resultado.sugerencia) sugerencia = resultado.sugerencia;
    }
    return { valido: true, sugerencia };
  }

  function revisar(id, valor = valores[id]) {
    const resultado = evaluar(id, valor);
    const obligatorio = REGLAS_SOBRE_VACIO.some((regla) =>
      config[id].reglas.includes(regla),
    );

    let nuevo;
    if (valor.trim() === '' && !obligatorio) {
      nuevo = { estado: null, mensaje: '', sugerencia: null };
    } else if (resultado.valido) {
      nuevo = { estado: 'valido', mensaje: '', sugerencia: resultado.sugerencia };
    } else {
      nuevo = { estado: 'invalido', mensaje: resultado.mensaje, sugerencia: null };
    }

    setRevision((anterior) => ({ ...anterior, [id]: nuevo }));
    return resultado.valido;
  }

  function cambiarValor(id, valorEscrito) {
    const formato = FORMATOS[config[id].formato];
    const valor = formato ? formato(valorEscrito) : valorEscrito;

    setValores((anterior) => ({ ...anterior, [id]: valor }));

    if (revision[id]?.estado === 'invalido') {
      revisar(id, valor);
    } else if (revision[id]?.sugerencia) {
      setRevision((anterior) => ({
        ...anterior,
        [id]: { ...anterior[id], sugerencia: null },
      }));
    }
  }

  function limpiarCampo(id) {
    setValores((anterior) => ({ ...anterior, [id]: '' }));
    setRevision((anterior) => {
      const copia = { ...anterior };
      delete copia[id];
      return copia;
    });
  }

  function aplicarSugerencia(id) {
    const sugerencia = revision[id]?.sugerencia;
    setValores((anterior) => ({ ...anterior, [id]: sugerencia }));
    revisar(id, sugerencia);
    referencias.current[id]?.focus();
  }

  function marcarInvalidos(lista) {
    setRevision((anterior) => {
      const copia = { ...anterior };
      lista.forEach((id) => {
        copia[id] = { estado: 'invalido', mensaje: '', sugerencia: null };
      });
      return copia;
    });
  }

  const pendientes = ids.filter((id) => !evaluar(id, valores[id]).valido).length;

  function enviar(evento, alEnviar) {
    evento.preventDefault();

    let primerError = null;
    ids.forEach((id) => {
      if (!revisar(id) && !primerError) primerError = id;
    });

    if (primerError) {
      const elemento = referencias.current[primerError];
      elemento?.focus();
      elemento?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setAviso({
        texto: 'Revisa los campos marcados en rojo antes de continuar.',
        tipo: 'danger',
      });
      return;
    }

    if (alEnviar && alEnviar() === false) return;

    setAviso({
      texto: mensajeExito || '¡Listo! Los datos fueron validados correctamente.',
      tipo: 'success',
    });
  }

  function campo(id) {
    const { estado, mensaje = '', sugerencia = null } = revision[id] || {};
    let clase = '';
    if (estado === 'valido') clase = 'is-valid';
    if (estado === 'invalido') clase = 'is-invalid';

    return {
      id,
      valor: valores[id],
      clase,
      estado,
      mensaje,
      sugerencia,
      contador: config[id].contador,
      referencia: (elemento) => (referencias.current[id] = elemento),
      onChange: (evento) => cambiarValor(id, evento.target.value),
      onBlur: () => revisar(id),
      onSugerencia: () => aplicarSugerencia(id),
    };
  }

  function enfocar(id) {
    referencias.current[id]?.focus();
  }

  return {
    valores,
    campo,
    enviar,
    pendientes,
    aviso,
    setAviso,
    marcarInvalidos,
    cambiarValor,
    limpiarCampo,
    enfocar,
  };
}
