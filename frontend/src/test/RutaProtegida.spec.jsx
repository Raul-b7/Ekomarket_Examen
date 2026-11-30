import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RutaProtegida from '../components/RutaProtegida';

// Dibuja una mini-aplicación con la ruta protegida /admin y las páginas de destino.
function renderRuta({ sesion, roles, redirigirA }) {
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route
          path="/admin"
          element={
            <RutaProtegida sesion={sesion} roles={roles} redirigirA={redirigirA}>
              <p>Contenido protegido</p>
            </RutaProtegida>
          }
        />
        <Route path="/login" element={<p>Página de login</p>} />
        <Route path="/" element={<p>Página de la tienda</p>} />
        <Route path="/otra" element={<p>Otra página</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

const sesionDe = (rol) => ({ token: 't', nombre: rol, email: 'x@correo.cl', rol });

describe('Componente RutaProtegida', () => {
  it('sin sesión lleva al login', () => {
    renderRuta({ sesion: null, roles: ['ADMIN'] });

    expect(screen.getByText('Página de login')).toBeTruthy();
    expect(screen.queryByText('Contenido protegido')).toBeNull();
  });

  it('con un rol permitido muestra el contenido', () => {
    renderRuta({ sesion: sesionDe('VENDEDOR'), roles: ['ADMIN', 'VENDEDOR'] });

    expect(screen.getByText('Contenido protegido')).toBeTruthy();
  });

  it('con un rol no permitido vuelve a la tienda', () => {
    renderRuta({ sesion: sesionDe('CLIENTE'), roles: ['ADMIN', 'VENDEDOR'] });

    expect(screen.getByText('Página de la tienda')).toBeTruthy();
    expect(screen.queryByText('Contenido protegido')).toBeNull();
  });

  it('puede redirigir a otra página si el rol no alcanza', () => {
    renderRuta({ sesion: sesionDe('VENDEDOR'), roles: ['ADMIN'], redirigirA: '/otra' });

    expect(screen.getByText('Otra página')).toBeTruthy();
  });

  it('sin lista de roles basta con tener sesión', () => {
    renderRuta({ sesion: sesionDe('CLIENTE') });

    expect(screen.getByText('Contenido protegido')).toBeTruthy();
  });
});
