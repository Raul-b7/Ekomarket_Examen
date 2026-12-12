import { REGLAS } from '../utils/validaciones';

describe('Validaciones del anexo', () => {
  it('acepta solo los dominios de correo permitidos', () => {
    ['persona@duoc.cl', 'persona@profesor.duoc.cl', 'persona@gmail.com'].forEach(
      (correo) => {
        expect(REGLAS.email(correo, null, 'El correo').valido).toBeTrue();
      },
    );

    expect(REGLAS.email('persona@hotmail.com', null, 'El correo').valido).toBeFalse();
  });

  it('rechaza correos que superan los 100 caracteres', () => {
    const correo = `${'a'.repeat(90)}@gmail.com`;

    expect(correo.length).toBe(100);
    expect(REGLAS.email(correo, null, 'El correo').valido).toBeTrue();
    expect(REGLAS.email(`a${correo}`, null, 'El correo').valido).toBeFalse();
  });

  it('acepta contraseñas entre 4 y 10 caracteres inclusive', () => {
    expect(REGLAS.password('abcd', null, 'La contraseña').valido).toBeTrue();
    expect(REGLAS.password('abcdefghij', null, 'La contraseña').valido).toBeTrue();
    expect(REGLAS.password('abc', null, 'La contraseña').valido).toBeFalse();
    expect(REGLAS.password('abcdefghijk', null, 'La contraseña').valido).toBeFalse();
  });

  it('valida los límites del nombre y comentario de contacto', () => {
    expect(REGLAS.requerido('', null, 'El nombre').valido).toBeFalse();
    expect(REGLAS.maximo('a'.repeat(100), '100', 'El nombre').valido).toBeTrue();
    expect(REGLAS.maximo('a'.repeat(101), '100', 'El nombre').valido).toBeFalse();
    expect(REGLAS.requerido('', null, 'El comentario').valido).toBeFalse();
    expect(REGLAS.maximo('a'.repeat(500), '500', 'El comentario').valido).toBeTrue();
    expect(REGLAS.maximo('a'.repeat(501), '500', 'El comentario').valido).toBeFalse();
  });

  it('valida el RUN sin separadores y con dígito verificador módulo 11', () => {
    expect(REGLAS.run('190110222', null, 'El RUN').valido).toBeTrue();
    expect(REGLAS.run('19011022K', null, 'El RUN').valido).toBeFalse();
    expect(REGLAS.run('19.011.022-2', null, 'El RUN').valido).toBeFalse();
  });

  it('acepta precios decimales positivos con punto o coma y hasta 2 decimales', () => {
    expect(REGLAS.decimal('7990', null, 'El precio').valido).toBeTrue();
    expect(REGLAS.decimal('7990.50', null, 'El precio').valido).toBeTrue();
    expect(REGLAS.decimal('7990,50', null, 'El precio').valido).toBeTrue();
    expect(REGLAS.decimal('-1', null, 'El precio').valido).toBeFalse();
    expect(REGLAS.decimal('1.234', null, 'El precio').valido).toBeFalse();
  });

  it('exige un código de producto de al menos 3 caracteres', () => {
    expect(REGLAS.minimo('AB', '3', 'El código').valido).toBeFalse();
    expect(REGLAS.minimo('ABC', '3', 'El código').valido).toBeTrue();
  });
});
