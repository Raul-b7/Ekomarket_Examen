export default function Campo({
  etiqueta,
  control = 'input',
  datos,
  children,
  ...resto
}) {
  const { id, valor, clase, estado, mensaje, sugerencia, contador } = datos;

  const propsControl = {
    id,
    value: valor,
    onChange: datos.onChange,
    onBlur: datos.onBlur,
    ref: datos.referencia,
    'aria-invalid': estado ? String(estado === 'invalido') : undefined,
    'aria-describedby': `${id}-error`,
    ...resto,
  };

  let claseContador = 'form-text';
  if (contador && valor.length > contador) claseContador = 'form-text text-danger';
  else if (contador && valor.length > contador * 0.9)
    claseContador = 'form-text text-warning';

  return (
    <>
      <label htmlFor={id} className="form-label">
        {etiqueta}
      </label>

      {control === 'select' && (
        <select className={`form-select ${clase}`} {...propsControl}>
          {children}
        </select>
      )}
      {control === 'textarea' && (
        <textarea className={`form-control ${clase}`} {...propsControl} />
      )}
      {control === 'input' && (
        <input type="text" className={`form-control ${clase}`} {...propsControl} />
      )}

      <div className="invalid-feedback" id={`${id}-error`} role="alert">
        {mensaje}
      </div>

      {sugerencia ? (
        <div className="form-text" id={`${id}-ayuda`}>
          <span>¿Quisiste decir </span>
          <button
            type="button"
            className="btn btn-link btn-sm p-0 align-baseline"
            onClick={datos.onSugerencia}
          >
            {sugerencia}
          </button>
          ?
        </div>
      ) : (
        <div className={claseContador} id={`${id}-ayuda`}>
          {contador ? `${valor.length} / ${contador} caracteres` : ''}
        </div>
      )}
    </>
  );
}
