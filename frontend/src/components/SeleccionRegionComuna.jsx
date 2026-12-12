import Campo from './Campo';
import { REGIONES_CHILE } from '../data/ubicacionesChile';

export default function SeleccionRegionComuna({
  region,
  datosRegion,
  datosComuna,
  alCambiarRegion,
  deshabilitado = false,
}) {
  const seleccionada = REGIONES_CHILE.find((opcion) => opcion.nombre === region);
  const controlRegion = {
    ...datosRegion,
    onChange: (evento) => {
      datosRegion.onChange(evento);
      alCambiarRegion();
    },
  };

  return (
    <>
      <div className="col-md-6">
        <Campo
          etiqueta="Región"
          control="select"
          datos={controlRegion}
          disabled={deshabilitado}
        >
          <option value="">Elige una región</option>
          {REGIONES_CHILE.map((opcion) => (
            <option key={opcion.nombre} value={opcion.nombre}>
              {opcion.nombre}
            </option>
          ))}
        </Campo>
      </div>
      <div className="col-md-6">
        <Campo
          etiqueta="Comuna"
          control="select"
          datos={datosComuna}
          disabled={deshabilitado || !seleccionada}
        >
          <option value="">Elige una comuna</option>
          {(seleccionada?.comunas || []).map((comuna) => (
            <option key={comuna} value={comuna}>
              {comuna}
            </option>
          ))}
        </Campo>
      </div>
    </>
  );
}
