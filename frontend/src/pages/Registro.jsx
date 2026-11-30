/**
 * Registro de clientes (POST /auth/registro). Usa las mismas validaciones que el
 * resto del sitio (useValidacion + Campo). Si el registro sale bien, inicia la
 * sesión automáticamente para que la persona pueda comprar de inmediato.
 *
 * Props:
 *   onIniciarSesion -> función de App que guarda la sesión { token, nombre, email, rol }
 */
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import EncabezadoPagina from '../components/EncabezadoPagina';
import Campo from '../components/Campo';
import EstadoFormulario from '../components/EstadoFormulario';
import useValidacion from '../utils/useValidacion';
import { iniciarSesion, mensajeDeError, registrarCliente } from '../services/api';
import { destinoTrasLogin } from '../utils/tienda';

const camposRegistro = {
  nombre: { etiqueta: 'El nombre', reglas: 'requerido soloLetras minimo:3 maximo:80' },
  email: { etiqueta: 'El correo', reglas: 'requerido email' },
  password: { etiqueta: 'La contraseña', reglas: 'requerido password maximo:72' },
  confirmacion: { etiqueta: 'La confirmación', reglas: 'requerido' },
};

const ESPERA_REDIRECCION = 1500;

export default function Registro({ onIniciarSesion }) {
  const form = useValidacion(camposRegistro);
  const [enviando, setEnviando] = useState(false);
  const [destino, setDestino] = useState(null);
  const navigate = useNavigate();
  const desde = useLocation().state?.desde;

  useEffect(() => {
    if (!destino) return;
    const temporizador = setTimeout(() => navigate(destino), ESPERA_REDIRECCION);
    return () => clearTimeout(temporizador);
  }, [destino, navigate]);

  function registrar() {
    const { nombre, email, password, confirmacion } = form.valores;

    if (password !== confirmacion) {
      form.setAviso({ texto: 'Las contraseñas no coinciden.', tipo: 'danger' });
      form.marcarInvalidos(['confirmacion']);
      form.enfocar('confirmacion');
      return false;
    }

    setEnviando(true);
    registrarCliente(nombre.trim(), email.trim(), password)
      .then(() => iniciarSesion(email.trim(), password))
      .then((nuevaSesion) => {
        onIniciarSesion(nuevaSesion);
        form.setAviso({
          texto: `¡Cuenta creada! Bienvenido a EcoMarket, ${nuevaSesion.nombre}.`,
          tipo: 'success',
        });
        setDestino(destinoTrasLogin(nuevaSesion.rol, desde));
      })
      .catch((error) => {
        form.setAviso({ texto: mensajeDeError(error), tipo: 'danger' });
        if (error.response?.status === 409) {
          form.marcarInvalidos(['email']);
          form.enfocar('email');
        }
        setEnviando(false);
      });
    return false;
  }

  const bloqueado = enviando || Boolean(destino);

  return (
    <main>
      <EncabezadoPagina
        titulo="Crear cuenta"
        descripcion="Regístrate para comprar productos ecológicos y revisar tus pedidos."
      />

      <section className="eco login container py-5">
        <div className="row g-4 justify-content-center">
          <div className="col-12 col-md-8 col-lg-5">
            <div className="card shadow-sm">
              <div className="card-body">
                <h2 className="card-title h5 mb-1">Datos de tu cuenta</h2>
                <p className="card-text text-muted small mb-4">
                  Todos los campos son obligatorios.
                </p>

                <form
                  id="form-registro"
                  className="row g-3"
                  noValidate
                  onSubmit={(evento) => form.enviar(evento, registrar)}
                >
                  <div className="col-12">
                    <Campo
                      etiqueta="Nombre"
                      datos={form.campo('nombre')}
                      autoComplete="name"
                      placeholder="Ana Pérez"
                      disabled={bloqueado}
                    />
                  </div>
                  <div className="col-12">
                    <Campo
                      etiqueta="Correo electrónico"
                      datos={form.campo('email')}
                      autoComplete="email"
                      placeholder="nombre@gmail.com"
                      disabled={bloqueado}
                    />
                  </div>
                  <div className="col-12">
                    <Campo
                      etiqueta="Contraseña"
                      datos={form.campo('password')}
                      type="password"
                      autoComplete="new-password"
                      disabled={bloqueado}
                    />
                    <div className="form-text">
                      Mínimo 8 caracteres, con al menos una letra y un número.
                    </div>
                  </div>
                  <div className="col-12">
                    <Campo
                      etiqueta="Repite la contraseña"
                      datos={form.campo('confirmacion')}
                      type="password"
                      autoComplete="new-password"
                      disabled={bloqueado}
                    />
                  </div>

                  <div className="col-12">
                    <button
                      type="submit"
                      className="btn btn-success w-100"
                      disabled={bloqueado}
                    >
                      {enviando && !destino ? 'Creando cuenta...' : 'Crear cuenta'}
                    </button>
                    <EstadoFormulario pendientes={form.pendientes} aviso={form.aviso} />
                  </div>
                </form>

                <p className="small text-center mb-0 mt-2">
                  ¿Ya tienes cuenta?{' '}
                  <Link to="/login" state={{ desde }}>
                    Inicia sesión
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
