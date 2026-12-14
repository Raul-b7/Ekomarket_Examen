import { create } from 'axios';
import { CLAVE_SESION, leerGuardado } from '../utils/tienda';

export const API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8080/api/v1';

export const api = create({ baseURL: API_URL, timeout: 10000 });

let alSesionInvalida = () => {};

export function registrarSesionInvalida(funcion) {
  alSesionInvalida = funcion;
}

api.interceptors.request.use((config) => {
  const token = leerGuardado(CLAVE_SESION, null)?.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const llevabaToken = Boolean(error.config?.headers?.Authorization);
    if (error.response?.status === 401 && llevabaToken) {
      alSesionInvalida();
    }
    return Promise.reject(error);
  },
);

export function mensajeDeError(error, porDefecto = 'Ocurrió un error inesperado.') {
  if (!error.response) {
    return 'No se pudo conectar con el servidor. Revisa que el backend esté encendido.';
  }
  const { mensaje, errores } = error.response.data || {};
  if (errores) {
    return Object.values(errores).join(' ');
  }
  return mensaje || porDefecto;
}

const datos = (promesa) => promesa.then((respuesta) => respuesta.data);

export const iniciarSesion = (email, password) =>
  datos(api.post('/auth/login', { email, password }));
export const renovarSesion = () => datos(api.post('/auth/refresh'));
export const registrarCliente = (usuario) => datos(api.post('/auth/registro', usuario));

export const obtenerProductos = () => datos(api.get('/productos'));
export const obtenerProducto = (id) => datos(api.get(`/productos/${id}`));
export const obtenerCategorias = () => datos(api.get('/categorias'));

export const crearProducto = (producto) => datos(api.post('/productos', producto));
export const actualizarProducto = (id, producto) =>
  datos(api.put(`/productos/${id}`, producto));
export const eliminarProducto = (id) => datos(api.delete(`/productos/${id}`));
export const crearCategoria = (categoria) => datos(api.post('/categorias', categoria));
export const actualizarCategoria = (id, categoria) =>
  datos(api.put(`/categorias/${id}`, categoria));
export const eliminarCategoria = (id) => datos(api.delete(`/categorias/${id}`));

export const obtenerUsuarios = () => datos(api.get('/usuarios'));
export const crearUsuario = (usuario) => datos(api.post('/usuarios', usuario));
export const actualizarUsuario = (id, usuario) =>
  datos(api.put(`/usuarios/${id}`, usuario));
export const eliminarUsuario = (id) => datos(api.delete(`/usuarios/${id}`));

export const crearBoleta = (items, cupon, direccionEnvio) =>
  datos(api.post('/boletas', { items, cupon, direccionEnvio }));
export const obtenerBoletas = () => datos(api.get('/boletas'));
export const obtenerBoleta = (id) => datos(api.get(`/boletas/${id}`));
