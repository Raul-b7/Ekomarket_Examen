/**
 * CRUD de categorías (solo ADMIN). El formulario de arriba sirve para crear o, al
 * presionar "Editar" en la tabla, para modificar la categoría elegida.
 * El backend no deja eliminar una categoría que todavía tiene productos.
 */
import { useState } from 'react';
import Campo from '../../components/Campo';
import EstadoCarga from '../../components/EstadoCarga';
import EstadoFormulario from '../../components/EstadoFormulario';
import useCarga from '../../utils/useCarga';
import useValidacion from '../../utils/useValidacion';
import {
  actualizarCategoria,
  crearCategoria,
  eliminarCategoria,
  mensajeDeError,
  obtenerCategorias,
} from '../../services/api';

const camposCategoria = {
  nombre: { etiqueta: 'El nombre', reglas: 'requerido minimo:3 maximo:60' },
  slug: { etiqueta: 'El slug', reglas: 'requerido slug maximo:60' },
};

export default function AdminCategorias() {
  const { datos: categorias, cargando, error, recargar } = useCarga(obtenerCategorias);
  // null = el formulario crea una nueva; un objeto = edita esa categoría.
  const [editando, setEditando] = useState(null);
  const [aviso, setAviso] = useState(null);

  function alGuardar(texto) {
    setAviso({ tipo: 'success', texto });
    setEditando(null);
    recargar();
  }

  function eliminar(categoria) {
    if (!window.confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) return;
    eliminarCategoria(categoria.id)
      .then(() => alGuardar(`Categoría "${categoria.nombre}" eliminada.`))
      .catch((causa) => setAviso({ tipo: 'danger', texto: mensajeDeError(causa) }));
  }

  return (
    <>
      <h2 className="h4 mb-3">Categorías</h2>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h3 className="h6">
            {editando ? `Editar "${editando.nombre}"` : 'Nueva categoría'}
          </h3>
          {/* "key" reinicia el formulario al cambiar entre crear y editar. */}
          <FormularioCategoria
            key={editando?.id || 'nueva'}
            categoria={editando}
            onGuardado={alGuardar}
            onCancelar={() => setEditando(null)}
          />
        </div>
      </div>

      {aviso && (
        <output className={`d-block alert alert-${aviso.tipo} py-2`}>
          {aviso.texto}
        </output>
      )}

      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar} />

      {!cargando && !error && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th scope="col">Nombre</th>
                <th scope="col">Slug</th>
                <th scope="col" className="text-end">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {categorias.map((categoria) => (
                <tr key={categoria.id}>
                  <td>{categoria.nombre}</td>
                  <td>
                    <code>{categoria.slug}</code>
                  </td>
                  <td className="text-end text-nowrap">
                    <button
                      type="button"
                      className="btn btn-outline-success btn-sm"
                      onClick={() => setEditando(categoria)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm ms-1"
                      onClick={() => eliminar(categoria)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function FormularioCategoria({ categoria, onGuardado, onCancelar }) {
  const form = useValidacion(camposCategoria, null, categoria || {});
  const [guardando, setGuardando] = useState(false);

  function guardar() {
    const datos = { nombre: form.valores.nombre.trim(), slug: form.valores.slug.trim() };
    setGuardando(true);
    const peticion = categoria
      ? actualizarCategoria(categoria.id, datos)
      : crearCategoria(datos);
    peticion
      .then((guardada) =>
        onGuardado(
          `Categoría "${guardada.nombre}" ${categoria ? 'actualizada' : 'creada'}.`,
        ),
      )
      .catch((error) => {
        form.setAviso({ tipo: 'danger', texto: mensajeDeError(error) });
        if (error.response?.status === 409) form.marcarInvalidos(['slug']);
        setGuardando(false);
      });
    return false;
  }

  return (
    <form
      className="row g-3"
      noValidate
      onSubmit={(evento) => form.enviar(evento, guardar)}
    >
      <div className="col-md-5">
        <Campo etiqueta="Nombre" datos={form.campo('nombre')} disabled={guardando} />
      </div>
      <div className="col-md-5">
        <Campo
          etiqueta="Slug"
          datos={form.campo('slug')}
          placeholder="hogar-sustentable"
          disabled={guardando}
        />
      </div>
      <div className="col-md-2 d-flex align-items-start pt-md-4 gap-1">
        <button type="submit" className="btn btn-success mt-md-2" disabled={guardando}>
          {categoria ? 'Guardar' : 'Crear'}
        </button>
        {categoria && (
          <button
            type="button"
            className="btn btn-outline-secondary mt-md-2"
            onClick={onCancelar}
          >
            Cancelar
          </button>
        )}
      </div>
      <div className="col-12 mt-0">
        <EstadoFormulario pendientes={form.pendientes} aviso={form.aviso} />
      </div>
    </form>
  );
}
