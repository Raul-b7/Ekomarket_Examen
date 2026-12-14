export const CLAVE_CARRITO = 'ecomarket-carrito';
export const CLAVE_SESION = 'ecomarket-sesion';
export const CLAVE_TEMA = 'ecomarket-tema';

export const COSTO_ENVIO = 2990;

export const CUPONES = {
  ECO10: 0.1,
};

export const ROLES_PANEL = ['ADMIN', 'VENDEDOR'];

export const NOMBRES_ROL = {
  ADMIN: 'Administrador',
  VENDEDOR: 'Vendedor',
  CLIENTE: 'Cliente',
};

export function formatearPrecio(valor) {
  return (
    '$' +
    valor.toLocaleString('es-CL', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
  );
}

export function redondearMonto(valor) {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

export function esSesionValida(sesion) {
  return Boolean(sesion && sesion.token && sesion.email && sesion.rol);
}

export function destinoTrasLogin(rol, desde) {
  if (desde) return desde;
  return ROLES_PANEL.includes(rol) ? '/admin' : '/productos';
}

export function esIdDeProducto(id) {
  return typeof id === 'string' && /^[a-f0-9]{24}$/.test(id);
}

export function formatearFecha(iso) {
  return new Date(iso).toLocaleString('es-CL', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

export function leerGuardado(clave, porDefecto) {
  try {
    const guardado = JSON.parse(localStorage.getItem(clave));
    return guardado ?? porDefecto;
  } catch {
    return porDefecto;
  }
}

export function guardar(clave, valor) {
  try {
    if (valor === null) {
      localStorage.removeItem(clave);
    } else {
      localStorage.setItem(clave, JSON.stringify(valor));
    }
  } catch {}
}
