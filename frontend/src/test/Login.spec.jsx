import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Login from '../pages/Login';
import { api } from '../services/api';

function renderLogin(props = {}) {
  const onIniciarSesion = props.onIniciarSesion || jasmine.createSpy('onIniciarSesion');
  render(
    <MemoryRouter>
      <Login sesion={props.sesion || null} onIniciarSesion={onIniciarSesion} />
    </MemoryRouter>,
  );
  return onIniciarSesion;
}

function escribir(etiqueta, valor) {
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

describe('Página Login', () => {
  afterEach(() => {
    cleanup();
  });

  it('no llama al backend y muestra errores si el formulario está vacío', async () => {
    spyOn(api, 'post');
    renderLogin();

    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(
      await screen.findByText('Revisa los campos marcados en rojo antes de continuar.'),
    ).toBeTruthy();
    expect(screen.getByText('El correo es un campo obligatorio.')).toBeTruthy();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('rechaza correos de dominios no permitidos', async () => {
    renderLogin();

    escribir('Correo electrónico', 'ana@yahoo.com');
    fireEvent.blur(screen.getByLabelText('Correo electrónico'));

    expect(
      await screen.findByText(
        /debe terminar en @duoc.cl, @profesor.duoc.cl o @gmail.com/,
      ),
    ).toBeTruthy();
  });

  it('valida que la contraseña tenga entre 4 y 10 caracteres', async () => {
    renderLogin();

    escribir('Contraseña', 'abc');
    fireEvent.blur(screen.getByLabelText('Contraseña'));
    expect(await screen.findByText(/al menos 4 caracteres/)).toBeTruthy();

    escribir('Contraseña', 'abcdefghijk');
    expect(await screen.findByText(/no puede superar los 10 caracteres/)).toBeTruthy();
  });

  it('el checkbox "Mostrar contraseña" cambia el tipo del campo', () => {
    renderLogin();
    const clave = screen.getByLabelText('Contraseña');
    expect(clave.getAttribute('type')).toBe('password');

    fireEvent.click(screen.getByLabelText('Mostrar contraseña'));

    expect(clave.getAttribute('type')).toBe('text');
  });

  it('inicia sesión con credenciales correctas y guarda la sesión', async () => {
    const sesion = { token: 't', nombre: 'Ana', email: 'ana@gmail.com', rol: 'CLIENTE' };
    spyOn(api, 'post').and.returnValue(Promise.resolve({ data: sesion }));
    const onIniciarSesion = renderLogin();

    escribir('Correo electrónico', 'ana@gmail.com');
    escribir('Contraseña', 'clave123');
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText(/Bienvenido de vuelta, Ana/)).toBeTruthy();
    expect(api.post).toHaveBeenCalledWith('/auth/login', {
      email: 'ana@gmail.com',
      password: 'clave123',
    });
    expect(onIniciarSesion).toHaveBeenCalledWith(sesion);
  });

  it('muestra un error y limpia la contraseña si el backend responde 401', async () => {
    spyOn(api, 'post').and.returnValue(Promise.reject({ response: { status: 401 } }));
    const onIniciarSesion = renderLogin();

    escribir('Correo electrónico', 'ana@gmail.com');
    escribir('Contraseña', 'mala123');
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(
      await screen.findByText('El correo o la contraseña no son correctos.'),
    ).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByLabelText('Contraseña').value).toBe('');
    });
    expect(onIniciarSesion).not.toHaveBeenCalled();
  });

  it('avisa cuando ya hay una sesión abierta', () => {
    renderLogin({
      sesion: { token: 't', nombre: 'Ana', email: 'ana@gmail.com', rol: 'CLIENTE' },
    });

    expect(
      screen.getByText('Ya tienes una sesión abierta como ana@gmail.com.'),
    ).toBeTruthy();
  });
});
