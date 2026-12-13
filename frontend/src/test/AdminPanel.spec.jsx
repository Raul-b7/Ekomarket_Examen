import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import PanelAdmin from '../pages/admin/PanelAdmin';
import AdminCategorias from '../pages/admin/AdminCategorias';
import AdminUsuarios from '../pages/admin/AdminUsuarios';
import AdminOrdenes from '../pages/admin/AdminOrdenes';
import AdminOrdenDetalle from '../pages/admin/AdminOrdenDetalle';
import AdminProductoDetalle from '../pages/admin/AdminProductoDetalle';
import AdminProductoForm from '../pages/admin/AdminProductoForm';
import { api } from '../services/api';

const ADMIN = { token: 't', nombre: 'Admin', email: 'admin@duoc.cl', rol: 'ADMIN' };
const VENDEDOR = { token: 't', nombre: 'Vero', email: 'vero@duoc.cl', rol: 'VENDEDOR' };

// Dibuja una página del panel dentro de un <Outlet> con el contexto que da PanelAdmin.
function renderPanel(ruta, path, elemento, contexto = { sesion: ADMIN, esAdmin: true }) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route element={<Outlet context={contexto} />}>
          <Route path={path} element={elemento} />
          <Route path="/admin/productos" element={<p>Lista de productos</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

function renderPanelAdmin(sesion) {
  render(
    <MemoryRouter>
      <PanelAdmin sesion={sesion} />
    </MemoryRouter>,
  );
}

function escribir(etiqueta, valor) {
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
}

const categorias = [
  { id: 'c1', nombre: 'Hogar', slug: 'hogar' },
  { id: 'c2', nombre: 'Alimentos', slug: 'alimentos' },
];

const producto = {
  id: 'p1',
  nombre: 'Miel orgánica',
  slug: 'miel-organica',
  codigo: 'ECO-MIEL',
  descripcion: 'Miel pura de abeja.',
  precio: 7990,
  stock: 10,
  stockCritico: 3,
  categoriaId: 'c2',
  categoriaNombre: 'Alimentos',
  imagen: '/image/miel.png',
  alt: 'Frasco de miel',
};

describe('Panel de administración', () => {
  afterEach(() => {
    cleanup();
  });

  describe('pestañas según el rol', () => {
    it('el ADMIN ve las cuatro pestañas', () => {
      renderPanelAdmin(ADMIN);

      ['Productos', 'Categorías', 'Usuarios', 'Órdenes'].forEach((texto) =>
        expect(screen.getByRole('link', { name: texto })).toBeTruthy(),
      );
      expect(screen.getByText(/Conectado como Admin/)).toBeTruthy();
    });

    it('el VENDEDOR solo ve Productos y Órdenes', () => {
      renderPanelAdmin(VENDEDOR);

      expect(screen.getByRole('link', { name: 'Productos' })).toBeTruthy();
      expect(screen.getByRole('link', { name: 'Órdenes' })).toBeTruthy();
      expect(screen.queryByRole('link', { name: 'Categorías' })).toBeNull();
      expect(screen.queryByRole('link', { name: 'Usuarios' })).toBeNull();
    });
  });

  describe('Categorías (CRUD)', () => {
    it('lista las categorías del backend', async () => {
      spyOn(api, 'get').and.returnValue(Promise.resolve({ data: categorias }));
      renderPanel('/', '/', <AdminCategorias />);

      expect(await screen.findByText('Hogar')).toBeTruthy();
      expect(screen.getByText('alimentos')).toBeTruthy();
      expect(api.get).toHaveBeenCalledWith('/categorias');
    });

    it('crea una categoría nueva', async () => {
      spyOn(api, 'get').and.returnValue(Promise.resolve({ data: categorias }));
      spyOn(api, 'post').and.returnValue(
        Promise.resolve({ data: { id: 'c3', nombre: 'Limpieza', slug: 'limpieza' } }),
      );
      renderPanel('/', '/', <AdminCategorias />);
      await screen.findByText('Hogar');

      escribir('Nombre', 'Limpieza');
      escribir('Slug', 'limpieza');
      fireEvent.click(screen.getByRole('button', { name: 'Crear' }));

      expect(await screen.findByText('Categoría "Limpieza" creada.')).toBeTruthy();
      expect(api.post).toHaveBeenCalledWith('/categorias', {
        nombre: 'Limpieza',
        slug: 'limpieza',
      });
    });

    it('valida el formato del slug', () => {
      spyOn(api, 'get').and.returnValue(Promise.resolve({ data: [] }));
      renderPanel('/', '/', <AdminCategorias />);

      escribir('Slug', 'Hogar Sustentable');
      fireEvent.blur(screen.getByLabelText('Slug'));

      expect(screen.getByText(/solo admite minúsculas, números y guiones/)).toBeTruthy();
    });

    it('al presionar Editar carga la categoría en el formulario y actualiza', async () => {
      spyOn(api, 'get').and.returnValue(Promise.resolve({ data: categorias }));
      spyOn(api, 'put').and.returnValue(
        Promise.resolve({ data: { id: 'c1', nombre: 'Hogar verde', slug: 'hogar' } }),
      );
      renderPanel('/', '/', <AdminCategorias />);
      await screen.findByText('Hogar');

      fireEvent.click(screen.getAllByRole('button', { name: 'Editar' })[0]);
      expect(screen.getByText('Editar "Hogar"')).toBeTruthy();
      expect(screen.getByLabelText('Nombre').value).toBe('Hogar');

      escribir('Nombre', 'Hogar verde');
      fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

      expect(
        await screen.findByText('Categoría "Hogar verde" actualizada.'),
      ).toBeTruthy();
      expect(api.put).toHaveBeenCalledWith('/categorias/c1', {
        nombre: 'Hogar verde',
        slug: 'hogar',
      });
    });

    it('elimina una categoría solo si se confirma', async () => {
      spyOn(api, 'get').and.returnValue(Promise.resolve({ data: categorias }));
      spyOn(api, 'delete').and.returnValue(Promise.resolve({ data: null }));
      const confirmar = spyOn(window, 'confirm').and.returnValue(false);
      renderPanel('/', '/', <AdminCategorias />);
      await screen.findByText('Hogar');

      fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0]);
      expect(api.delete).not.toHaveBeenCalled();

      confirmar.and.returnValue(true);
      fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0]);

      expect(await screen.findByText('Categoría "Hogar" eliminada.')).toBeTruthy();
      expect(api.delete).toHaveBeenCalledWith('/categorias/c1');
    });

    it('muestra el error del backend al no poder eliminar', async () => {
      spyOn(api, 'get').and.returnValue(Promise.resolve({ data: categorias }));
      spyOn(api, 'delete').and.callFake(() =>
        Promise.reject({
          response: { status: 409, data: { mensaje: 'La categoría tiene productos.' } },
        }),
      );
      spyOn(window, 'confirm').and.returnValue(true);
      renderPanel('/', '/', <AdminCategorias />);
      await screen.findByText('Hogar');

      fireEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0]);

      expect(await screen.findByText('La categoría tiene productos.')).toBeTruthy();
    });
  });

  describe('Usuarios (CRUD)', () => {
    const usuarios = [
      {
        id: 'u1',
        run: '190110222',
        nombre: 'Admin',
        apellidos: 'Principal',
        email: 'admin@duoc.cl',
        rol: 'ADMIN',
        activo: true,
      },
      {
        id: 'u2',
        run: '111111111',
        nombre: 'Carla',
        apellidos: 'Rojas',
        email: 'carla@gmail.com',
        rol: 'CLIENTE',
        activo: false,
      },
    ];

    it('lista usuarios y no deja que el admin se elimine a sí mismo', async () => {
      spyOn(api, 'get').and.returnValue(Promise.resolve({ data: usuarios }));
      renderPanel('/', '/', <AdminUsuarios />);

      expect(await screen.findByText('carla@gmail.com')).toBeTruthy();
      expect(screen.getByText('Inactivo')).toBeTruthy();
      const [eliminarPropio, eliminarOtro] = screen.getAllByRole('button', {
        name: 'Eliminar',
      });
      expect(eliminarPropio.disabled).toBeTrue();
      expect(eliminarOtro.disabled).toBeFalse();
    });

    it('no crea el usuario si faltan datos obligatorios', async () => {
      spyOn(api, 'get').and.returnValue(Promise.resolve({ data: usuarios }));
      spyOn(api, 'post');
      renderPanel('/', '/', <AdminUsuarios />);
      await screen.findByText('carla@gmail.com');

      fireEvent.click(screen.getByRole('button', { name: 'Crear usuario' }));

      expect(screen.getByText('El RUN es un campo obligatorio.')).toBeTruthy();
      expect(screen.getByText('Debes elegir una opción en rol.')).toBeTruthy();
      expect(api.post).not.toHaveBeenCalled();
    });

    it('crea un usuario con rol y región/comuna', async () => {
      spyOn(api, 'get').and.returnValue(Promise.resolve({ data: usuarios }));
      spyOn(api, 'post').and.returnValue(
        Promise.resolve({ data: { id: 'u3', nombre: 'Pedro' } }),
      );
      renderPanel('/', '/', <AdminUsuarios />);
      await screen.findByText('carla@gmail.com');

      escribir('RUN', '190110222');
      escribir('Nombre', 'Pedro');
      escribir('Apellidos', 'González');
      escribir('Correo electrónico', 'pedro@profesor.duoc.cl');
      escribir('Región', 'Región de Arica y Parinacota');
      escribir('Comuna', 'Putre');
      escribir('Dirección', 'Calle 1');
      escribir('Contraseña', 'clave1');
      escribir('Rol', 'VENDEDOR');
      fireEvent.click(screen.getByRole('button', { name: 'Crear usuario' }));

      expect(await screen.findByText('Usuario "Pedro" creado.')).toBeTruthy();
      expect(api.post).toHaveBeenCalledWith(
        '/usuarios',
        jasmine.objectContaining({
          email: 'pedro@profesor.duoc.cl',
          comuna: 'Putre',
          rol: 'VENDEDOR',
          activo: true,
        }),
      );
    });

    it('al editar, la contraseña vacía se envía como null', async () => {
      spyOn(api, 'get').and.returnValue(
        Promise.resolve({
          data: [
            {
              ...usuarios[1],
              region: 'Región de Arica y Parinacota',
              comuna: 'Arica',
              direccion: 'Calle 2',
            },
          ],
        }),
      );
      spyOn(api, 'put').and.returnValue(
        Promise.resolve({ data: { id: 'u2', nombre: 'Carla' } }),
      );
      renderPanel('/', '/', <AdminUsuarios />);
      await screen.findByText('carla@gmail.com');

      fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
      fireEvent.click(screen.getByLabelText('Activo'));
      fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

      expect(await screen.findByText('Usuario "Carla" actualizado.')).toBeTruthy();
      expect(api.put).toHaveBeenCalledWith(
        '/usuarios/u2',
        jasmine.objectContaining({ password: null, activo: true }),
      );
    });
  });

  describe('Órdenes', () => {
    const boleta = {
      id: 'b1',
      numero: 15,
      fecha: '2026-12-01T15:30:00Z',
      usuarioNombre: 'Ana',
      usuarioEmail: 'ana@gmail.com',
      direccionEnvio: 'Av. Central 123',
      estado: 'PAGADA',
      cupon: 'ECO10',
      subtotal: 10000,
      descuento: 1000,
      envio: 2990,
      total: 11990,
      detalles: [
        {
          productoId: 'p1',
          nombreProducto: 'Miel orgánica',
          precioUnitario: 5000,
          cantidad: 2,
          subtotal: 10000,
        },
      ],
    };

    it('lista las órdenes con su estado y enlace al detalle', async () => {
      spyOn(api, 'get').and.returnValue(
        Promise.resolve({
          data: [
            boleta,
            { ...boleta, id: 'b2', numero: 16, usuarioNombre: null, estado: 'ANULADA' },
          ],
        }),
      );
      renderPanel('/', '/', <AdminOrdenes />);

      expect(await screen.findByText('Usuario eliminado')).toBeTruthy();
      expect(screen.getByText('Pagada')).toBeTruthy();
      expect(screen.getByText('Anulada')).toBeTruthy();
      expect(screen.getAllByRole('link', { name: 'Ver' })[0].getAttribute('href')).toBe(
        '/admin/ordenes/b1',
      );
    });

    it('avisa cuando no hay órdenes', async () => {
      spyOn(api, 'get').and.returnValue(Promise.resolve({ data: [] }));
      renderPanel('/', '/', <AdminOrdenes />);

      expect(await screen.findByText('Todavía no hay órdenes.')).toBeTruthy();
    });

    it('muestra el detalle de una orden con descuento', async () => {
      spyOn(api, 'get').and.returnValue(Promise.resolve({ data: boleta }));
      renderPanel('/admin/ordenes/b1', '/admin/ordenes/:id', <AdminOrdenDetalle />);

      expect(await screen.findByText('Boleta N° 15')).toBeTruthy();
      expect(api.get).toHaveBeenCalledWith('/boletas/b1');
      expect(screen.getByText('Ana (ana@gmail.com)')).toBeTruthy();
      expect(screen.getByText('Descuento (ECO10)')).toBeTruthy();
      expect(screen.getByText('Miel orgánica')).toBeTruthy();
    });
  });

  describe('Productos', () => {
    it('el detalle muestra "Editar" solo al ADMIN', async () => {
      spyOn(api, 'get').and.returnValue(Promise.resolve({ data: producto }));
      renderPanel(
        '/admin/productos/p1',
        '/admin/productos/:id',
        <AdminProductoDetalle />,
      );

      expect(await screen.findByText('Miel orgánica')).toBeTruthy();
      expect(screen.getByRole('link', { name: 'Editar producto' })).toBeTruthy();
    });

    it('el VENDEDOR ve el detalle sin el botón Editar', async () => {
      spyOn(api, 'get').and.returnValue(Promise.resolve({ data: producto }));
      renderPanel(
        '/admin/productos/p1',
        '/admin/productos/:id',
        <AdminProductoDetalle />,
        { sesion: VENDEDOR, esAdmin: false },
      );

      expect(await screen.findByText('Miel orgánica')).toBeTruthy();
      expect(screen.queryByRole('link', { name: 'Editar producto' })).toBeNull();
    });

    it('muestra un error si el backend no responde', async () => {
      spyOn(api, 'get').and.returnValue(Promise.reject({}));
      renderPanel(
        '/admin/productos/p1',
        '/admin/productos/:id',
        <AdminProductoDetalle />,
      );

      expect(await screen.findByText(/No se pudo conectar con el servidor/)).toBeTruthy();
    });

    it('crea un producto nuevo con precio decimal', async () => {
      spyOn(api, 'get').and.returnValue(Promise.resolve({ data: categorias }));
      spyOn(api, 'post').and.returnValue(
        Promise.resolve({ data: { id: 'p9', nombre: 'Jabón de avena' } }),
      );
      renderPanel(
        '/admin/productos/nuevo',
        '/admin/productos/nuevo',
        <AdminProductoForm />,
      );
      await screen.findByText('Elige una categoría');

      escribir('Nombre', 'Jabón de avena');
      escribir('Slug (identificador para la URL)', 'jabon-avena');
      escribir('Código del producto (mínimo 3 caracteres)', 'ECO-JAB');
      escribir('Precio (CLP)', '3490,50');
      escribir('Stock', '20');
      escribir('Categoría', 'c1');
      fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }));

      expect(await screen.findByText('Lista de productos')).toBeTruthy();
      expect(api.post).toHaveBeenCalledWith(
        '/productos',
        jasmine.objectContaining({
          nombre: 'Jabón de avena',
          precio: 3490.5,
          stock: 20,
          stockCritico: null,
          categoriaId: 'c1',
        }),
      );
    });

    it('rechaza stock con decimales', async () => {
      spyOn(api, 'get').and.returnValue(Promise.resolve({ data: categorias }));
      renderPanel(
        '/admin/productos/nuevo',
        '/admin/productos/nuevo',
        <AdminProductoForm />,
      );
      await screen.findByText('Elige una categoría');

      escribir('Stock', '2.5');
      fireEvent.blur(screen.getByLabelText('Stock'));

      expect(screen.getByText(/debe ser un número entero/)).toBeTruthy();
    });

    it('al editar parte con los datos del producto y lo actualiza', async () => {
      spyOn(api, 'get').and.callFake((url) =>
        Promise.resolve({ data: url === '/categorias' ? categorias : producto }),
      );
      spyOn(api, 'put').and.returnValue(Promise.resolve({ data: producto }));
      renderPanel(
        '/admin/productos/p1/editar',
        '/admin/productos/:id/editar',
        <AdminProductoForm />,
      );

      expect(await screen.findByText('Editar producto')).toBeTruthy();
      await waitFor(() => {
        expect(screen.getByLabelText('Nombre').value).toBe('Miel orgánica');
      });

      escribir('Stock', '8');
      fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }));

      expect(await screen.findByText('Lista de productos')).toBeTruthy();
      expect(api.put).toHaveBeenCalledWith(
        '/productos/p1',
        jasmine.objectContaining({ stock: 8, stockCritico: 3 }),
      );
    });

    it('marca el slug si el backend dice que ya existe (409)', async () => {
      spyOn(api, 'get').and.returnValue(Promise.resolve({ data: categorias }));
      spyOn(api, 'post').and.callFake(() =>
        Promise.reject({
          response: { status: 409, data: { mensaje: 'El slug ya existe.' } },
        }),
      );
      renderPanel(
        '/admin/productos/nuevo',
        '/admin/productos/nuevo',
        <AdminProductoForm />,
      );
      await screen.findByText('Elige una categoría');

      escribir('Nombre', 'Miel');
      escribir('Slug (identificador para la URL)', 'miel-organica');
      escribir('Código del producto (mínimo 3 caracteres)', 'ECO-MIEL');
      escribir('Precio (CLP)', '0');
      escribir('Stock', '0');
      escribir('Categoría', 'c2');
      fireEvent.click(screen.getByRole('button', { name: 'Guardar producto' }));

      expect(await screen.findByText('El slug ya existe.')).toBeTruthy();
      expect(
        screen.getByLabelText('Slug (identificador para la URL)').className,
      ).toContain('is-invalid');
    });
  });
});
