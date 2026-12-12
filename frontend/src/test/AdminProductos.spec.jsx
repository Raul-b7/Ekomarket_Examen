import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import AdminProductos from '../pages/admin/AdminProductos';
import { api } from '../services/api';

describe('Lista de productos del panel', () => {
  afterEach(() => {
    cleanup();
  });

  it('muestra la alerta cuando el stock es igual o menor al stock crítico', async () => {
    spyOn(api, 'get').and.returnValue(
      Promise.resolve({
        data: [
          {
            id: 'miel',
            nombre: 'Miel orgánica',
            codigo: 'ECO-MIEL',
            categoriaNombre: 'Alimentos orgánicos',
            precio: 7990.5,
            stock: 5,
            stockCritico: 5,
          },
          {
            id: 'jabon',
            nombre: 'Jabón artesanal',
            codigo: 'ECO-JABON',
            categoriaNombre: 'Higiene',
            precio: 3490,
            stock: 6,
            stockCritico: 5,
          },
          {
            id: 'shampoo',
            nombre: 'Shampoo sólido',
            codigo: 'ECO-SHAMPOO',
            categoriaNombre: 'Higiene',
            precio: 4990,
            stock: 2,
            stockCritico: 5,
          },
          {
            id: 'bolsa',
            nombre: 'Bolsa reutilizable',
            codigo: 'ECO-BOLSA',
            categoriaNombre: 'Hogar',
            precio: 1990,
            stock: 1,
          },
        ],
      }),
    );

    render(
      <MemoryRouter>
        <Routes>
          <Route element={<Outlet context={{ esAdmin: true }} />}>
            <Route path="/" element={<AdminProductos />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('ECO-MIEL')).toBeTruthy();
    });

    const alertas = screen.getAllByText('Stock crítico');
    expect(alertas.length).toBe(2);
    expect(screen.getByText('$7.990,5')).toBeTruthy();
  });
});
