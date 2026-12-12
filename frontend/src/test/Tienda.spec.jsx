import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { api } from '../services/api';
import Categorias from '../pages/Categorias';
import DetalleBlog from '../pages/DetalleBlog';
import DetalleProducto from '../pages/DetalleProducto';
import Nosotros from '../pages/Nosotros';
import Ofertas from '../pages/Ofertas';

function renderRuta(ruta, elemento, patron = ruta) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path={patron} element={elemento} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Vistas de la tienda', () => {
  afterEach(() => {
    cleanup();
  });

  it('muestra la misión de EcoMarket en Nosotros', () => {
    renderRuta('/nosotros', <Nosotros />);

    expect(screen.getByRole('heading', { name: 'Nuestra misión' })).toBeTruthy();
  });

  it('muestra el detalle de los dos artículos destacados', async () => {
    const articulos = [
      [
        'articulo-reducir-plastico',
        '5 formas de reducir el plástico en tu rutina diaria',
      ],
      ['articulo-cruelty-free', '¿Qué significa realmente el sello Cruelty-Free?'],
    ];

    for (const [id, titulo] of articulos) {
      renderRuta(`/blog/${id}`, <DetalleBlog />, '/blog/:id');
      expect(await screen.findByRole('heading', { name: titulo })).toBeTruthy();
      cleanup();
    }
  });

  it('carga categorías y enlaza al catálogo correspondiente', async () => {
    spyOn(api, 'get').and.returnValue(
      Promise.resolve({ data: [{ id: 'cat-1', nombre: 'Hogar', slug: 'hogar' }] }),
    );
    renderRuta('/categorias', <Categorias />);

    const enlace = await screen.findByRole('link', { name: 'Ver productos' });
    expect(enlace.getAttribute('href')).toBe('/productos#hogar');
  });

  it('muestra el cupón y los productos en Ofertas', async () => {
    spyOn(api, 'get').and.returnValue(
      Promise.resolve({
        data: [
          {
            id: 'producto-1',
            nombre: 'Botella reutilizable',
            descripcion: 'Acero inoxidable',
            precio: 5990,
            stock: 3,
            imagen: '/botella.png',
          },
        ],
      }),
    );
    renderRuta('/ofertas', <Ofertas onAgregar={() => {}} />);

    expect(
      await screen.findByRole('heading', { name: 'Productos participantes' }),
    ).toBeTruthy();
    expect(
      await screen.findByRole('heading', { name: 'Botella reutilizable' }),
    ).toBeTruthy();
    expect(screen.getByText(/cupón ECO10/i)).toBeTruthy();
  });

  it('carga el detalle de un producto desde la API', async () => {
    spyOn(api, 'get').and.returnValue(
      Promise.resolve({
        data: {
          id: 'producto-1',
          nombre: 'Botella reutilizable',
          descripcion: 'Acero inoxidable',
          precio: 5990.5,
          stock: 3,
          imagen: '/botella.png',
          categoriaNombre: 'Hogar',
        },
      }),
    );
    renderRuta(
      '/productos/producto-1',
      <DetalleProducto onAgregar={() => {}} />,
      '/productos/:id',
    );

    expect(
      await screen.findByRole('heading', { name: 'Botella reutilizable' }),
    ).toBeTruthy();
    expect(screen.getByText('$5.990,5')).toBeTruthy();
  });
});
