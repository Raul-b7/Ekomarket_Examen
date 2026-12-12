import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Header from '../components/Header';

const sesionDe = (rol, nombre) => ({
  token: 'token-de-prueba',
  email: `${rol.toLowerCase()}@correo.cl`,
  nombre,
  rol,
});

function renderHeader(props) {
  return render(
    <MemoryRouter>
      <Header unidades={0} sesion={null} onCerrarSesion={() => {}} {...props} />
    </MemoryRouter>,
  );
}

describe('Componente Header', () => {
  it('muestra la cantidad de unidades en el botón del carrito', () => {
    renderHeader({ unidades: 3 });

    expect(screen.getByRole('link', { name: 'Carrito (3)' })).toBeTruthy();
  });

  it('sin sesión muestra el enlace para iniciar sesión', () => {
    renderHeader();

    const login = screen.getByRole('link', { name: 'Iniciar sesión' });
    expect(login.getAttribute('href')).toBe('/login');
    expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).toBeNull();
  });

  it('incluye enlaces a las nuevas secciones de la tienda', () => {
    renderHeader();

    expect(screen.getByRole('link', { name: 'Categorías' }).getAttribute('href')).toBe(
      '/categorias',
    );
    expect(screen.getByRole('link', { name: 'Ofertas' }).getAttribute('href')).toBe(
      '/ofertas',
    );
    expect(screen.getByRole('link', { name: 'Nosotros' }).getAttribute('href')).toBe(
      '/nosotros',
    );
  });

  it('con sesión saluda y permite cerrarla', () => {
    const onCerrarSesion = jasmine.createSpy('onCerrarSesion');
    renderHeader({
      sesion: sesionDe('ADMIN', 'Administrador'),
      onCerrarSesion,
    });

    expect(screen.getByText('Hola, Administrador')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    expect(onCerrarSesion).toHaveBeenCalledTimes(1);
  });

  describe('según el rol', () => {
    it('ADMIN ve el enlace "Panel" y su rol', () => {
      renderHeader({ sesion: sesionDe('ADMIN', 'Ana') });

      expect(screen.getByRole('link', { name: 'Panel' }).getAttribute('href')).toBe(
        '/admin',
      );
      expect(screen.getByTestId('rol-usuario').textContent).toBe('Administrador');
    });

    it('VENDEDOR también ve el enlace "Panel"', () => {
      renderHeader({ sesion: sesionDe('VENDEDOR', 'Vero') });

      expect(screen.getByRole('link', { name: 'Panel' })).toBeTruthy();
      expect(screen.getByTestId('rol-usuario').textContent).toBe('Vendedor');
    });

    it('CLIENTE no ve el enlace "Panel"', () => {
      renderHeader({ sesion: sesionDe('CLIENTE', 'Carla') });

      expect(screen.queryByRole('link', { name: 'Panel' })).toBeNull();
      expect(screen.getByText('Hola, Carla')).toBeTruthy();
      expect(screen.getByTestId('rol-usuario').textContent).toBe('Cliente');
    });

    it('sin sesión no se ve el enlace "Panel"', () => {
      renderHeader();

      expect(screen.queryByRole('link', { name: 'Panel' })).toBeNull();
    });
  });

  it('el botón hamburguesa abre el menú y un enlace lo cierra', () => {
    const { container } = renderHeader();
    const boton = screen.getByRole('button', { name: 'Abrir menú' });
    const menu = container.querySelector('#menuNav');

    expect(menu.classList.contains('show')).toBeFalse();

    fireEvent.click(boton);
    expect(menu.classList.contains('show')).toBeTrue();
    expect(boton.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(screen.getByRole('link', { name: 'Blog' }));
    expect(menu.classList.contains('show')).toBeFalse();
  });

  it('los enlaces de login y carrito también cierran el menú', () => {
    const { container } = renderHeader();
    const boton = screen.getByRole('button', { name: 'Abrir menú' });
    const menu = container.querySelector('#menuNav');

    fireEvent.click(boton);
    fireEvent.click(screen.getByRole('link', { name: 'Iniciar sesión' }));
    expect(menu.classList.contains('show')).toBeFalse();

    fireEvent.click(boton);
    fireEvent.click(screen.getByRole('link', { name: 'Carrito (0)' }));
    expect(menu.classList.contains('show')).toBeFalse();
  });
});
