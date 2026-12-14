export default function EstadoFormulario({ pendientes, aviso }) {
  let resumen;
  if (pendientes === 0) resumen = 'Todo listo para continuar.';
  else if (pendientes === 1) resumen = 'Falta 1 campo por completar.';
  else resumen = `Faltan ${pendientes} campos por completar.`;

  return (
    <>
      <p
        className={`small mt-2 mb-0 ${pendientes === 0 ? 'text-success' : 'text-muted'}`}
      >
        {resumen}
      </p>
      <output
        className={
          aviso ? `d-block alert alert-${aviso.tipo} py-2 small` : 'd-block mt-3'
        }
      >
        {aviso?.texto}
      </output>
    </>
  );
}
