import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Registro from '../pages/Registro';
import { api } from '../services/api';

function escribir(etiqueta, valor) {
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

// RUN válido del anexo (sin puntos ni guion): 19011022-2.
function completarFormulario({ confirmacion = 'clave123' } = {}) {
  escribir('RUN', '190110222');
  escribir('Nombre', 'Ana');
  escribir('Apellidos', 'Pérez Soto');
  escribir('Correo electrónico', 'ana@gmail.com');
  escribir('Región', 'Región de Arica y Parinacota');
  escribir('Comuna', 'Arica');
  escribir('Dirección', 'Av. Central 123');
  escribir('Contraseña', 'clave123');
  escribir('Repite la contraseña', confirmacion);
}

describe('Página Registro', () => {
  let onIniciarSesion;

  beforeEach(() => {
    onIniciarSesion = jasmine.createSpy('onIniciarSesion');
    render(
      <MemoryRouter>
        <Registro onIniciarSesion={onIniciarSesion} />
      </MemoryRouter>,
    );
  });

  afterEach(() => {
    cleanup();
  });

  it('valida el dígito verificador del RUN', () => {
    escribir('RUN', '190110229');
    fireEvent.blur(screen.getByLabelText('RUN'));

    expect(screen.getByText('El dígito verificador del RUN no es válido.')).toBeTruthy();
  });

  it('la comuna se habilita y se limpia al cambiar la región', () => {
    const comuna = screen.getByLabelText('Comuna');
    expect(comuna.disabled).toBeTrue();

    escribir('Región', 'Región de Arica y Parinacota');
    expect(comuna.disabled).toBeFalse();
    escribir('Comuna', 'Arica');
    expect(comuna.value).toBe('Arica');

    escribir('Región', 'Región de Tarapacá');
    expect(comuna.value).toBe('');
  });

  it('no registra si las contraseñas no coinciden', () => {
    spyOn(api, 'post');
    completarFormulario({ confirmacion: 'otra123' });

    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(screen.getByText('Las contraseñas no coinciden.')).toBeTruthy();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('crea la cuenta, inicia sesión y da la bienvenida', async () => {
    const sesion = { token: 't', nombre: 'Ana', email: 'ana@gmail.com', rol: 'CLIENTE' };
    spyOn(api, 'post').and.callFake((url) =>
      Promise.resolve({ data: url === '/auth/login' ? sesion : { id: 'u1' } }),
    );
    completarFormulario();

    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(
      await screen.findByText(/Cuenta creada! Bienvenido a EcoMarket, Ana/),
    ).toBeTruthy();
    expect(api.post.calls.argsFor(0)).toEqual([
      '/auth/registro',
      {
        run: '190110222',
        nombre: 'Ana',
        apellidos: 'Pérez Soto',
        fechaNacimiento: null,
        email: 'ana@gmail.com',
        password: 'clave123',
        region: 'Región de Arica y Parinacota',
        comuna: 'Arica',
        direccion: 'Av. Central 123',
      },
    ]);
    expect(onIniciarSesion).toHaveBeenCalledWith(sesion);
  });

  it('muestra el error del backend si el correo ya existe (409)', async () => {
    spyOn(api, 'post').and.returnValue(
      Promise.reject({
        response: { status: 409, data: { mensaje: 'El correo ya está registrado.' } },
      }),
    );
    completarFormulario();

    fireEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(await screen.findByText('El correo ya está registrado.')).toBeTruthy();
    expect(screen.getByLabelText('Correo electrónico').className).toContain('is-invalid');
    expect(onIniciarSesion).not.toHaveBeenCalled();
  });
});
