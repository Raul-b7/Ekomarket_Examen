import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import ProductoCard from '../components/ProductoCard';

describe('Componente ProductoCard', () => {
  afterEach(() => {
    cleanup();
  });

  it('muestra el nombre y el precio del producto', () => {
    render(
      <ProductoCard
        nombre="Miel orgánica 500g"
        descripcion="Miel pura de apicultura orgánica."
        precio={7990}
        imagen="/image/Miel orgánica 500g-1.png"
      />,
    );

    const titulo = screen.getByRole('heading', { name: 'Miel orgánica 500g' });
    expect(titulo.textContent).toBe('Miel orgánica 500g');
    expect(screen.getByText('$7.990')).toBeTruthy();
  });

  it('muestra el botón para agregar al carrito', () => {
    render(
      <ProductoCard
        nombre="Quinoa orgánica 500g"
        precio={4990}
        imagen="/image/Quinoa orgánica 500g-1.png"
      />,
    );

    const boton = screen.getByRole('button', { name: 'Agregar al carrito' });
    expect(boton.disabled).toBeFalse();
  });

  it('llama a onAgregar y muestra la confirmación', () => {
    const onAgregar = jasmine.createSpy('onAgregar');
    render(
      <ProductoCard
        nombre="Shampoo sólido natural"
        precio={6990}
        imagen="/image/Shampoo sólido natural-1.png"
        onAgregar={onAgregar}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Agregar al carrito' }));

    expect(onAgregar).toHaveBeenCalledTimes(1);
    const boton = screen.getByRole('button', { name: 'Agregado ✓' });
    expect(boton.disabled).toBeTrue();
  });
});
