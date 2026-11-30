/**
 * CRUD de usuarios (solo ADMIN). Igual que categorías: el formulario de arriba crea
 * o edita. Al editar, la contraseña es opcional (vacía = se mantiene la actual).
 * Un ADMIN no puede eliminar su propia cuenta desde aquí.
 */
import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import Campo from '../../components/Campo';
import EstadoCarga from '../../components/EstadoCarga';
import EstadoFormulario from '../../components/EstadoFormulario';
import useCarga from '../../utils/useCarga';
import useValidacion from '../../utils/useValidacion';
import {
  actualizarUsuario,
  crearUsuario,
  eliminarUsuario,
  mensajeDeError,
  obtenerUsuarios,
} from '../../services/api';
import { NOMBRES_ROL } from '../../utils/tienda';

function camposUsuario(editando) {
  return {
    nombre: { etiqueta: 'El nombre', reglas: 'requerido minimo:3 maximo:80' },
    email: { etiqueta: 'El correo', reglas: 'requerido email' },
    // Al crear es obligatoria; al editar, opcional.
    password: {
      etiqueta: 'La contraseña',
      reglas: editando ? 'password maximo:72' : 'requerido password maximo:72',
    },
    rol: { etiqueta: 'Rol', reglas: 'seleccion' },
  };
}

export default function AdminUsuarios() {
  const { sesion } = useOutletContext();
  const { datos: usuarios, cargando, error, recargar } = useCarga(obtenerUsuarios);
  const [editando, setEditando] = useState(null);
  const [aviso, setAviso] = useState(null);

  function alGuardar(texto) {
    setAviso({ tipo: 'success', texto });
    setEditando(null);
    recargar();
  }

  function eliminar(usuario) {
    if (!window.confirm(`¿Eliminar al usuario "${usuario.nombre}"?`)) return;
    eliminarUsuario(usuario.id)
      .then(() => alGuardar(`Usuario "${usuario.nombre}" eliminado.`))
      .catch((causa) => setAviso({ tipo: 'danger', texto: mensajeDeError(causa) }));
  }

  return (
    <>
      <h2 className="h4 mb-3">Usuarios</h2>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h3 className="h6">
            {editando ? `Editar "${editando.nombre}"` : 'Nuevo usuario'}
          </h3>
          <FormularioUsuario
            key={editando?.id || 'nuevo'}
            usuario={editando}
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
                <th scope="col">Correo</th>
                <th scope="col">Rol</th>
                <th scope="col">Estado</th>
                <th scope="col" className="text-end">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => {
                const esUnoMismo = usuario.email === sesion.email;
                return (
                  <tr key={usuario.id}>
                    <td>{usuario.nombre}</td>
                    <td>{usuario.email}</td>
                    <td>{NOMBRES_ROL[usuario.rol]}</td>
                    <td>
                      <span
                        className={`badge ${usuario.activo ? 'text-bg-success' : 'text-bg-secondary'}`}
                      >
                        {usuario.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="text-end text-nowrap">
                      <button
                        type="button"
                        className="btn btn-outline-success btn-sm"
                        onClick={() => setEditando(usuario)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm ms-1"
                        disabled={esUnoMismo}
                        title={
                          esUnoMismo ? 'No puedes eliminar tu propia cuenta' : undefined
                        }
                        onClick={() => eliminar(usuario)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function FormularioUsuario({ usuario, onGuardado, onCancelar }) {
  const form = useValidacion(camposUsuario(Boolean(usuario)), null, {
    nombre: usuario?.nombre,
    email: usuario?.email,
    rol: usuario?.rol,
  });
  const [activo, setActivo] = useState(usuario ? usuario.activo : true);
  const [guardando, setGuardando] = useState(false);

  function guardar() {
    const v = form.valores;
    const datos = {
      nombre: v.nombre.trim(),
      email: v.email.trim(),
      password: v.password === '' ? null : v.password,
      rol: v.rol,
      activo,
    };
    setGuardando(true);
    const peticion = usuario ? actualizarUsuario(usuario.id, datos) : crearUsuario(datos);
    peticion
      .then((guardado) =>
        onGuardado(`Usuario "${guardado.nombre}" ${usuario ? 'actualizado' : 'creado'}.`),
      )
      .catch((error) => {
        form.setAviso({ tipo: 'danger', texto: mensajeDeError(error) });
        if (error.response?.status === 409) form.marcarInvalidos(['email']);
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
          etiqueta="Correo electrónico"
          datos={form.campo('email')}
          autoComplete="off"
          disabled={guardando}
        />
      </div>
      <div className="col-md-6">
        <Campo
          etiqueta={usuario ? 'Nueva contraseña (opcional)' : 'Contraseña'}
          datos={form.campo('password')}
          type="password"
          autoComplete="new-password"
          disabled={guardando}
        />
      </div>
      <div className="col-md-3">
        <Campo
          etiqueta="Rol"
          control="select"
          datos={form.campo('rol')}
          disabled={guardando}
        >
          <option value="">Elige un rol</option>
          {Object.entries(NOMBRES_ROL).map(([valor, texto]) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </Campo>
      </div>
      <div className="col-md-3 d-flex align-items-center pt-md-3">
        <div className="form-check">
          <input
            className="form-check-input"
            type="checkbox"
            id="usuario-activo"
            checked={activo}
            disabled={guardando}
            onChange={(evento) => setActivo(evento.target.checked)}
          />
          <label className="form-check-label" htmlFor="usuario-activo">
            Activo
          </label>
        </div>
      </div>
      <div className="col-12">
        <button type="submit" className="btn btn-success" disabled={guardando}>
          {usuario ? 'Guardar cambios' : 'Crear usuario'}
        </button>
        {usuario && (
          <button
            type="button"
            className="btn btn-outline-secondary ms-2"
            onClick={onCancelar}
          >
            Cancelar
          </button>
        )}
        <EstadoFormulario pendientes={form.pendientes} aviso={form.aviso} />
      </div>
    </form>
  );
}
