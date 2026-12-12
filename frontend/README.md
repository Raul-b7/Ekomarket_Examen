# EcoMarket React

Tienda de productos ecológicos y sostenibles hecha en **React**. Consume la API REST de **EcoMarket Backend** (Spring Boot + MongoDB Atlas) con **axios**: el catálogo, el inicio de sesión, el registro, las compras y el panel de administración usan datos reales del servidor.

Proyecto de la asignatura **DSY1104 Desarrollo Fullstack II** (DuocUC), Entrega 3.

## Tecnologías

- [React 19](https://react.dev/) + [React Router 7](https://reactrouter.com/)
- [Vite 8](https://vite.dev/) (servidor de desarrollo y build)
- [Bootstrap 5.3](https://getbootstrap.com/) instalado por npm
- [axios](https://axios-http.com/) para consumir la API del backend
- Pruebas con **Karma + Jasmine** y [Testing Library](https://testing-library.com/)
- **oxlint** (lint) y **Prettier** (formato)

## Requisitos

- Node.js 20 o superior
- Google Chrome (Karma lo usa para correr las pruebas)
- El **backend EcoMarket** encendido en `http://localhost:8080` (ver su README)

## Instalación

```bash
git clone https://github.com/Raul-b7/Ekomarket_React.git
cd Ekomarket_React
npm install
npm run dev
```

Abre `http://localhost:5173`. El backend solo acepta peticiones desde ese origen (CORS). Para ejecutar las pruebas, deja el servidor abierto y, en otra terminal, corre:

```bash
npm test
```

## Conexión con el backend

La dirección de la API se lee de la variable `VITE_API_URL`. Si no existe, se usa `http://localhost:8080/api/v1`, así que en desarrollo no hace falta configurar nada. Para cambiarla, copia `.env.example` como `.env`:

```bash
VITE_API_URL=http://localhost:8080/api/v1
```

Toda la comunicación pasa por [`src/services/api.js`](src/services/api.js):

- Agrega el token JWT de la sesión en el encabezado `Authorization: Bearer ...` de cada petición.
- Si el backend responde **401** a una petición con token (sesión vencida o inválida), cierra la sesión.
- `mensajeDeError()` convierte los errores del backend en mensajes para mostrar en pantalla.

La sesión (`{ token, nombre, email, rol }`) y el carrito se guardan en `localStorage`.

## Roles

| Rol          | Qué puede hacer en el sitio                                                                |
| ------------ | ------------------------------------------------------------------------------------------ |
| Sin sesión   | Ver la tienda, el blog y el contacto; armar el carrito. Para pagar debe iniciar sesión.    |
| **CLIENTE**  | Todo lo anterior y comprar. No ve el panel.                                                |
| **VENDEDOR** | Ver el panel solo con Productos (lista y detalle, sin editar) y Órdenes (lista y detalle). |
| **ADMIN**    | Panel completo: CRUD de productos, categorías y usuarios, y ver las órdenes.               |

Las cuentas de demostración de cada rol se crean en el backend (variables `SEED_*` de su `.env`). Cualquier persona puede crear una cuenta de cliente en `/registro`.

## Rutas

| Ruta                          | Página                                | Acceso                   |
| ----------------------------- | ------------------------------------- | ------------------------ |
| `/`                           | Inicio                                | Pública                  |
| `/productos`                  | Catálogo por categoría (desde la API) | Pública                  |
| `/blog`                       | Blog                                  | Pública                  |
| `/contacto`                   | Contacto                              | Pública                  |
| `/login`                      | Iniciar sesión                        | Pública                  |
| `/registro`                   | Crear cuenta de cliente               | Pública                  |
| `/carrito`                    | Carrito, cupón ECO10 y compra         | Pública (pagar: CLIENTE) |
| `/admin/productos`            | Lista de productos                    | ADMIN, VENDEDOR          |
| `/admin/productos/:id`        | Detalle de un producto                | ADMIN, VENDEDOR          |
| `/admin/productos/nuevo`      | Crear producto                        | ADMIN                    |
| `/admin/productos/:id/editar` | Editar producto                       | ADMIN                    |
| `/admin/categorias`           | CRUD de categorías                    | ADMIN                    |
| `/admin/usuarios`             | CRUD de usuarios                      | ADMIN                    |
| `/admin/ordenes`              | Lista de órdenes (boletas)            | ADMIN, VENDEDOR          |
| `/admin/ordenes/:id`          | Detalle de una orden                  | ADMIN, VENDEDOR          |

`RutaProtegida` cuida las rutas del panel: sin sesión lleva al login; un CLIENTE vuelve a la tienda; un VENDEDOR que abre una página solo de ADMIN vuelve al panel.

## Scripts

| Comando                | Qué hace                                                        |
| ---------------------- | --------------------------------------------------------------- |
| `npm run dev`          | Levanta el sitio en `http://localhost:5173` con recarga en vivo |
| `npm run build`        | Genera la versión de producción en `dist/`                      |
| `npm run preview`      | Sirve localmente lo generado en `dist/`                         |
| `npm test`             | Corre las pruebas en Chrome sin ventana y mide cobertura        |
| `npm run lint`         | Revisa el código con oxlint                                     |
| `npm run format`       | Formatea todo el código con Prettier                            |
| `npm run format:check` | Verifica el formato sin modificar archivos                      |

El reporte de cobertura queda en `coverage/html/index.html`.

## Repositorio backend

La API Spring Boot se mantiene en el repositorio
[Raul-b7/ecomarket-backend](https://github.com/Raul-b7/ecomarket-backend). Inicia ese backend
antes de usar las funciones que consumen la API.

## Estructura

```
Ekomarket_React/
├── index.html            # Entrada única: React dibuja todo dentro de <div id="root">
├── .env.example          # Variable VITE_API_URL (dirección del backend)
├── public/
│   ├── image/            # Fotos de productos y banners
│   └── img/              # Ilustraciones SVG
└── src/
    ├── main.jsx          # Carga Bootstrap y monta <App /> con el router
    ├── index.css         # Estilos propios (se cargan después de Bootstrap)
    ├── App.jsx           # Estado del carrito y la sesión + Header + rutas + Footer
    ├── services/api.js   # Cliente axios del backend (token, errores y funciones por recurso)
    ├── components/       # Piezas reutilizables (Header, ProductoCard, Campo, RutaProtegida...)
    ├── pages/            # Una página por ruta (Inicio, Productos, Login, Registro, Carrito...)
    │   └── admin/        # Panel de administración por rol
    ├── utils/            # Tienda (precios, cupones, sesión), validaciones y hooks
    └── test/             # Pruebas *.spec.jsx
```

## Convenciones

- Las imágenes de `public/` se referencian desde la raíz: `src="/image/banner-ecomarket-1.png"`. Los productos guardan esa misma ruta en el backend.
- Las pruebas van en `src/test/` y terminan en `.spec.jsx`.
- Antes de subir cambios: `npm run lint`, `npm run format:check`, `npm test` y `npm run build`.
