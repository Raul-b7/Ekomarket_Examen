import { demoraHastaRenovacion } from '../utils/jwt';

function tokenConExpiracion(exp) {
  const segmento = btoa(JSON.stringify({ exp }))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `encabezado.${segmento}.firma`;
}

describe('Renovación de sesión JWT', () => {
  it('calcula el momento de renovar un minuto antes del vencimiento', () => {
    const ahora = 1_000_000;
    const token = tokenConExpiracion((ahora + 120_000) / 1000);

    expect(demoraHastaRenovacion(token, ahora)).toBe(60_000);
  });

  it('intenta renovar de inmediato si el token está cerca de vencer', () => {
    const ahora = 1_000_000;
    const token = tokenConExpiracion((ahora + 30_000) / 1000);

    expect(demoraHastaRenovacion(token, ahora)).toBe(0);
  });

  it('no programa renovación si el token no contiene una expiración válida', () => {
    expect(demoraHastaRenovacion('token-inválido')).toBeNull();
    expect(demoraHastaRenovacion(tokenConExpiracion('no es fecha'))).toBeNull();
  });
});
