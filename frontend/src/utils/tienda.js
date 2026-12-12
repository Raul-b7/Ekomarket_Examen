/**
 * Funciones y constantes de la tienda (vienen de js/tienda.js y js/sesion.js).
 *
 * Aquí solo quedan funciones "puras": reciben datos y devuelven un resultado.
 * El carrito y la sesión ahora viven en el estado de App.jsx (useState),
 * y se guardan en localStorage con las MISMAS claves del proyecto original.
 * La sesión es la que entrega el backend: { token, nombre, email, rol }.
 */

export const CLAVE_CARRITO = 'ecomarket-carrito';
export const CLAVE_SESION = 'ecomarket-sesion';
export const CLAVE_TEMA = 'ecomarket-tema';

// Costo de envío del pedido, en pesos.
export const COSTO_ENVIO = 2990;

// Cupones ficticios disponibles y su porcentaje de descuento.
export const CUPONES = {
  ECO10: 0.1,
};

// Roles que pueden entrar al panel /admin.
export const ROLES_PANEL = ['ADMIN', 'VENDEDOR'];

// Nombre de cada rol para mostrar en pantalla.
export const NOMBRES_ROL = {
  ADMIN: 'Administrador',
  VENDEDOR: 'Vendedor',
  CLIENTE: 'Cliente',
};

// Convierte 20450 en "$20.450".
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

// Una sesión sirve solo si trae el token del backend (las antiguas del login falso no).
export function esSesionValida(sesion) {
  return Boolean(sesion && sesion.token && sesion.email && sesion.rol);
}

// A dónde ir después de entrar: a la página que se quería visitar o, si no hay,
// al panel (ADMIN y VENDEDOR) o a la tienda (CLIENTE).
export function destinoTrasLogin(rol, desde) {
  if (desde) return desde;
  return ROLES_PANEL.includes(rol) ? '/admin' : '/productos';
}

// Los ids de producto del backend son ObjectId de MongoDB (24 caracteres hexadecimales).
// Sirve para descartar productos que quedaron en el carrito desde el antiguo JSON.
export function esIdDeProducto(id) {
  return typeof id === 'string' && /^[a-f0-9]{24}$/.test(id);
}

// Formatea una fecha ISO del backend como "30-11-2026 15:24".
export function formatearFecha(iso) {
  return new Date(iso).toLocaleString('es-CL', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

// Lee un dato guardado en localStorage. Si no existe o está corrupto, usa el valor por defecto.
export function leerGuardado(clave, porDefecto) {
  try {
    const guardado = JSON.parse(localStorage.getItem(clave));
    return guardado ?? porDefecto;
  } catch {
    return porDefecto;
  }
}

// Guarda un dato; si es null lo borra. En modo privado puede fallar y no pasa nada.
export function guardar(clave, valor) {
  try {
    if (valor === null) {
      localStorage.removeItem(clave);
    } else {
      localStorage.setItem(clave, JSON.stringify(valor));
    }
  } catch {
    // Almacenamiento no disponible: el dato solo durará mientras la página esté abierta.
  }
}
