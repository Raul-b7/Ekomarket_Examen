import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import Contacto from '../pages/Contacto';

function escribir(etiqueta, valor) {
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

describe('Página Contacto', () => {
  beforeEach(() => {
    render(<Contacto />);
  });

  afterEach(() => {
    cleanup();
  });

  it('muestra cuántos campos faltan y el contador del comentario', () => {
    expect(screen.getByText('Faltan 5 campos por completar.')).toBeTruthy();
    expect(screen.getByText('0 / 500 caracteres')).toBeTruthy();

    escribir(/Comentario/, 'Hola');

    expect(screen.getByText('4 / 500 caracteres')).toBeTruthy();
    expect(screen.getByText('Faltan 4 campos por completar.')).toBeTruthy();
  });

  it('no envía el formulario vacío y muestra los errores', () => {
    fireEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    expect(
      screen.getByText('Revisa los campos marcados en rojo antes de continuar.'),
    ).toBeTruthy();
    expect(screen.getByText('El nombre es un campo obligatorio.')).toBeTruthy();
    expect(screen.getByLabelText(/Nombre completo/).className).toContain('is-invalid');
  });

  it('formatea el teléfono mientras se escribe', () => {
    escribir(/Teléfono/, '912345678');

    expect(screen.getByLabelText(/Teléfono/).value).toBe('+56 9 1234 5678');
  });

  it('sugiere corregir un correo mal escrito y aplica la sugerencia', () => {
    escribir(/Correo electrónico/, 'ana@gmial.com');
    fireEvent.blur(screen.getByLabelText(/Correo electrónico/));

    fireEvent.click(screen.getByRole('button', { name: 'ana@gmail.com' }));

    expect(screen.getByLabelText(/Correo electrónico/).value).toBe('ana@gmail.com');
  });

  it('acepta el formulario completo y muestra el mensaje de éxito', () => {
    escribir(/Nombre completo/, 'Ana Pérez');
    escribir(/Correo electrónico/, 'ana@duoc.cl');
    escribir(/Motivo de contacto/, 'pedido');
    escribir(/Asunto/, 'Consulta por mi pedido');
    escribir(/Comentario/, '¿Cuándo llega mi pedido?');

    fireEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    expect(screen.getByText(/Gracias por escribirnos/)).toBeTruthy();
    expect(screen.getByText('Todo listo para continuar.')).toBeTruthy();
  });
});
