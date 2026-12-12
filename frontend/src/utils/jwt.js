const MARGEN_RENOVACION_MS = 60_000;

export function demoraHastaRenovacion(token, ahora = Date.now()) {
  if (typeof token !== 'string') return null;
  const segmento = token.split('.')[1];
  if (!segmento) return null;

  const base64 = segmento.replace(/-/g, '+').replace(/_/g, '/');
  const relleno = '='.repeat((4 - (base64.length % 4)) % 4);
  let contenido;
  try {
    contenido = atob(base64 + relleno);
  } catch (error) {
    if (error?.name === 'InvalidCharacterError') return null;
    throw error;
  }

  let claims;
  try {
    claims = JSON.parse(contenido);
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }

  if (!claims || typeof claims !== 'object' || !Number.isFinite(claims.exp)) return null;
  return Math.max(claims.exp * 1000 - ahora - MARGEN_RENOVACION_MS, 0);
}
