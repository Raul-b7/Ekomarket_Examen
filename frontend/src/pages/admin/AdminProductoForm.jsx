/**
 * Crear o editar un producto (solo ADMIN). Usa las mismas validaciones del sitio
 * (useValidacion + Campo). Si la URL trae :id, carga el producto y lo edita.
 */
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Campo from '../../components/Campo';
import EstadoCarga from '../../components/EstadoCarga';
import EstadoFormulario from '../../components/EstadoFormulario';
import useCarga from '../../utils/useCarga';
import useValidacion from '../../utils/useValidacion';
import {
  actualizarProducto,
  crearProducto,
  mensajeDeError,
  obtenerCategorias,
  obtenerProducto,
} from '../../services/api';

const camposProducto = {
  nombre: { etiqueta: 'El nombre', reglas: 'requerido minimo:3 maximo:100' },
  slug: { etiqueta: 'El slug', reglas: 'requerido slug maximo:100' },
  codigo: { etiqueta: 'El código', reglas: 'requerido minimo:3' },
  descripcion: { etiqueta: 'La descripción', reglas: 'maximo:500', contador: 500 },
  precio: { etiqueta: 'El precio', reglas: 'requerido decimal' },
  stock: { etiqueta: 'El stock', reglas: 'requerido entero' },
  stockCritico: { etiqueta: 'El stock crítico', reglas: 'entero minimo:0' },
  categoriaId: { etiqueta: 'Categoría', reglas: 'seleccion' },
  imagen: { etiqueta: 'La imagen', reglas: 'maximo:200' },
  alt: { etiqueta: 'El texto alternativo', reglas: 'maximo:150' },
};

// Carga las categorías (para el select) y, si se edita, el producto.
function cargarFormulario(id) {
  return Promise.all([
    obtenerCategorias(),
    id ? obtenerProducto(id) : Promise.resolve(null),
  ]);
}

export default function AdminProductoForm() {
  const { id } = useParams();
  const carga = useCarga(cargarFormulario, id);

  return (
    <>
      <Link to="/admin/productos" className="btn btn-link px-0 mb-3">
        ← Volver a productos
      </Link>
      <h2 className="h4 mb-3">{id ? 'Editar producto' : 'Nuevo producto'}</h2>

      <EstadoCarga
        cargando={carga.cargando}
        error={carga.error}
        onReintentar={carga.recargar}
      />

      {/* El formulario se dibuja cuando ya están los datos, para partir con los valores. */}
      {!carga.cargando && !carga.error && (
        <FormularioProducto
          key={id || 'nuevo'}
          categorias={carga.datos[0]}
          producto={carga.datos[1]}
        />
      )}
    </>
  );
}

function FormularioProducto({ categorias, producto }) {
  const form = useValidacion(camposProducto, null, producto || {});
  const [guardando, setGuardando] = useState(false);
  const navigate = useNavigate();

  function guardar() {
    const v = form.valores;
    const datos = {
      nombre: v.nombre.trim(),
      slug: v.slug.trim(),
      codigo: v.codigo.trim(),
      descripcion: v.descripcion.trim(),
      precio: Number(v.precio.trim().replace(',', '.')),
      stock: Number(v.stock),
      stockCritico: v.stockCritico.trim() === '' ? null : Number(v.stockCritico),
      categoriaId: v.categoriaId,
      imagen: v.imagen.trim(),
      alt: v.alt.trim(),
    };

    setGuardando(true);
    const peticion = producto
      ? actualizarProducto(producto.id, datos)
      : crearProducto(datos);
    peticion
      .then((guardado) =>
        navigate('/admin/productos', {
          state: {
            aviso: {
              tipo: 'success',
              texto: `Producto "${guardado.nombre}" ${producto ? 'actualizado' : 'creado'}.`,
            },
          },
        }),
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
      <div className="col-md-6">
        <Campo etiqueta="Nombre" datos={form.campo('nombre')} disabled={guardando} />
      </div>
      <div className="col-md-6">
        <Campo
          etiqueta="Slug (identificador para la URL)"
          datos={form.campo('slug')}
          placeholder="miel-organica-500g"
          disabled={guardando}
        />
      </div>
      <div className="col-md-6">
        <Campo
          etiqueta="Código del producto (mínimo 3 caracteres)"
          datos={form.campo('codigo')}
          disabled={guardando}
        />
      </div>
      <div className="col-12">
        <Campo
          etiqueta="Descripción"
          control="textarea"
          rows={3}
          datos={form.campo('descripcion')}
          disabled={guardando}
        />
      </div>
      <div className="col-md-4">
        <Campo
          etiqueta="Precio (CLP)"
          datos={form.campo('precio')}
          inputMode="decimal"
          placeholder="7990,50"
          disabled={guardando}
        />
      </div>
      <div className="col-md-4">
        <Campo
          etiqueta="Stock"
          datos={form.campo('stock')}
          inputMode="numeric"
          disabled={guardando}
        />
      </div>
      <div className="col-md-4">
        <Campo
          etiqueta="Stock crítico (opcional)"
          datos={form.campo('stockCritico')}
          inputMode="numeric"
          disabled={guardando}
        />
      </div>
      <div className="col-md-4">
        <Campo
          etiqueta="Categoría"
          control="select"
          datos={form.campo('categoriaId')}
          disabled={guardando}
        >
          <option value="">Elige una categoría</option>
          {categorias.map((categoria) => (
            <option key={categoria.id} value={categoria.id}>
              {categoria.nombre}
            </option>
          ))}
        </Campo>
      </div>
      <div className="col-md-6">
        <Campo
          etiqueta="Ruta de la imagen"
          datos={form.campo('imagen')}
          placeholder="/image/Miel orgánica 500g-1.png"
          disabled={guardando}
        />
      </div>
      <div className="col-md-6">
        <Campo
          etiqueta="Texto alternativo de la imagen"
          datos={form.campo('alt')}
          disabled={guardando}
        />
      </div>
      <div className="col-12">
        <button type="submit" className="btn btn-success" disabled={guardando}>
          {guardando ? 'Guardando...' : 'Guardar producto'}
        </button>
        <EstadoFormulario pendientes={form.pendientes} aviso={form.aviso} />
      </div>
    </form>
  );
}
