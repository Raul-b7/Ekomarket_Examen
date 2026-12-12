import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import SeleccionRegionComuna from '../components/SeleccionRegionComuna';
import useValidacion from '../utils/useValidacion';

function FormularioDePrueba() {
  const form = useValidacion({
    region: { etiqueta: 'La región', reglas: 'seleccion' },
    comuna: { etiqueta: 'La comuna', reglas: 'seleccion' },
  });

  return (
    <SeleccionRegionComuna
      region={form.valores.region}
      datosRegion={form.campo('region')}
      datosComuna={form.campo('comuna')}
      alCambiarRegion={() => form.limpiarCampo('comuna')}
    />
  );
}

describe('Selector dependiente de región y comuna', () => {
  afterEach(cleanup);

  it('filtra las comunas por región y limpia la selección al cambiarla', () => {
    render(<FormularioDePrueba />);

    const region = screen.getByRole('combobox', { name: 'Región' });
    const comuna = screen.getByRole('combobox', { name: 'Comuna' });

    expect(comuna.disabled).toBeTrue();

    fireEvent.change(region, { target: { value: 'Región de Arica y Parinacota' } });
    expect(comuna.disabled).toBeFalse();
    expect(screen.getByRole('option', { name: 'Arica' })).toBeTruthy();
    expect(screen.queryByRole('option', { name: 'Santiago' })).toBeNull();

    fireEvent.change(comuna, { target: { value: 'Arica' } });
    expect(comuna.value).toBe('Arica');

    fireEvent.change(region, { target: { value: 'Región de Tarapacá' } });
    expect(comuna.value).toBe('');
    expect(screen.queryByRole('option', { name: 'Arica' })).toBeNull();
    expect(screen.getByRole('option', { name: 'Iquique' })).toBeTruthy();
  });
});
