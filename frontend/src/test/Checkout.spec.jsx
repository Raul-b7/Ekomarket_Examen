import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Checkout from '../pages/Checkout';
import CompraExitosa from '../pages/CompraExitosa';
import CompraFallida from '../pages/CompraFallida';
import { api } from '../services/api';

const carrito = [
  {
    id: '6b0dbdeaa20b46fa17b7f740',
    nombre: 'Miel orgánica',
    precio: 7990.5,
    cantidad: 2,
  },
];

function renderCheckout(sesion, onVaciar = () => {}) {
  return render(
    <MemoryRouter initialEntries={['/checkout?cupon=ECO10']}>
      <Routes>
        <Route
          path="/checkout"
          element={<Checkout carrito={carrito} sesion={sesion} onVaciar={onVaciar} />}
        />
        <Route path="/compra-exitosa" element={<CompraExitosa />} />
        <Route path="/compra-fallida" element={<CompraFallida />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Checkout', () => {
  afterEach(() => {
    cleanup();
  });

  it('autocompleta dirección, envía el pedido y muestra la compra exitosa', async () => {
    const sesion = {
      token: 'token-de-prueba',
      email: 'ana@gmail.com',
      nombre: 'Ana',
      rol: 'CLIENTE',
      direccion: 'Av. Central 123, Santiago',
    };
    const onVaciar = jasmine.createSpy('onVaciar');
    spyOn(api, 'post').and.returnValue(
      Promise.resolve({
        data: {
          numero: 12,
          total: 17372.29,
          direccionEnvio: sesion.direccion,
        },
      }),
    );

    renderCheckout(sesion, onVaciar);

    const direccion = screen.getByRole('textbox', { name: 'Dirección de envío' });
    expect(direccion.value).toBe(sesion.direccion);
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }));

    expect(await screen.findByRole('heading', { name: '¡Compra exitosa!' })).toBeTruthy();
    expect(api.post).toHaveBeenCalledWith('/boletas', {
      items: [{ productoId: carrito[0].id, cantidad: 2 }],
      cupon: 'ECO10',
      direccionEnvio: sesion.direccion,
    });
    expect(onVaciar).toHaveBeenCalledTimes(1);
    expect(screen.getByText('12')).toBeTruthy();
  });

  it('no envía la compra si falta la dirección de envío', async () => {
    spyOn(api, 'post');
    renderCheckout({
      token: 'token-de-prueba',
      email: 'ana@gmail.com',
      nombre: 'Ana',
      rol: 'CLIENTE',
    });

    fireEvent.click(screen.getByRole('button', { name: 'Confirmar compra' }));

    await waitFor(() => {
      expect(screen.getByText(/campo obligatorio/)).toBeTruthy();
    });
    expect(api.post).not.toHaveBeenCalled();
  });
});
