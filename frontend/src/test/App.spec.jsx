import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { api } from '../services/api';
import { CLAVE_CARRITO, CLAVE_SESION } from '../utils/tienda';

function renderEn(ruta) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App', () => {
  afterEach(() => {
    localStorage.removeItem(CLAVE_CARRITO);
    localStorage.removeItem(CLAVE_SESION);
  });

  it('muestra la página de inicio en la ruta /', () => {
    renderEn('/');

    expect(screen.getByRole('heading', { name: 'Bienvenido a EcoMarket' })).toBeTruthy();
  });

  it('muestra las tres categorías y los dos artículos del blog', () => {
    renderEn('/');

    expect(screen.getAllByRole('link', { name: 'Ver Productos' }).length).toBe(3);
    expect(screen.getAllByRole('link', { name: 'Leer más' }).length).toBe(2);
  });

  it('el menú enlaza a las páginas del sitio', () => {
    renderEn('/');

    const productos = screen.getByRole('link', { name: 'Productos' });
    expect(productos.getAttribute('href')).toBe('/productos');
  });

  it('recupera el carrito y la sesión guardados en localStorage', () => {
    localStorage.setItem(
      CLAVE_CARRITO,
      JSON.stringify([
        { id: '6b0dbdeaa20b46fa17b7f740', cantidad: 2 },
        { id: '6b0dbdeaa20b46fa17b7f741', cantidad: 1 },
      ]),
    );
    localStorage.setItem(
      CLAVE_SESION,
      JSON.stringify({
        token: 'token-de-prueba',
        email: 'admin@correo.cl',
        nombre: 'Administrador',
        rol: 'ADMIN',
      }),
    );

    renderEn('/');

    expect(screen.getByRole('link', { name: 'Carrito (3)' })).toBeTruthy();
    expect(screen.getByText('Hola, Administrador')).toBeTruthy();
  });

  it('renueva la sesión antes de que venza el token', async () => {
    jasmine.clock().install();
    let vista;
    try {
      const exp = Math.floor((Date.now() + 120_000) / 1000);
      const segmento = btoa(JSON.stringify({ exp }))
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
      const token = `encabezado.${segmento}.firma`;
      localStorage.setItem(
        CLAVE_SESION,
        JSON.stringify({
          token,
          email: 'admin@duoc.cl',
          nombre: 'Administrador',
          rol: 'ADMIN',
        }),
      );
      spyOn(api, 'post').and.returnValue(
        Promise.resolve({
          data: {
            token: 'token-renovado',
            email: 'admin@duoc.cl',
            nombre: 'Administrador',
            rol: 'ADMIN',
          },
        }),
      );

      vista = renderEn('/');
      await act(async () => {
        jasmine.clock().tick(60_000);
        await Promise.resolve();
        await Promise.resolve();
      });

      expect(api.post).toHaveBeenCalledWith('/auth/refresh');
    } finally {
      vista?.unmount();
      jasmine.clock().uninstall();
    }
  });

  it('descarta la sesión del antiguo login falso (sin token)', () => {
    localStorage.setItem(
      CLAVE_SESION,
      JSON.stringify({ email: 'admin@gmail.com', nombre: 'Administrador' }),
    );

    renderEn('/');

    expect(screen.queryByText('Hola, Administrador')).toBeNull();
    expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toBeTruthy();
  });

  it('descarta del carrito los productos del antiguo JSON', () => {
    localStorage.setItem(
      CLAVE_CARRITO,
      JSON.stringify([
        { id: 'miel-organica-500g', cantidad: 2 },
        { id: '6b0dbdeaa20b46fa17b7f740', cantidad: 1 },
      ]),
    );

    renderEn('/');

    expect(screen.getByRole('link', { name: 'Carrito (1)' })).toBeTruthy();
  });

  it('un CLIENTE que entra a /admin vuelve a la tienda', () => {
    localStorage.setItem(
      CLAVE_SESION,
      JSON.stringify({
        token: 't',
        email: 'c@correo.cl',
        nombre: 'Cliente',
        rol: 'CLIENTE',
      }),
    );

    renderEn('/admin');

    expect(screen.getByRole('heading', { name: 'Bienvenido a EcoMarket' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Panel de administración' })).toBeNull();
  });

  it('sin sesión, /admin lleva al login', () => {
    renderEn('/admin');

    expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeTruthy();
  });
});
