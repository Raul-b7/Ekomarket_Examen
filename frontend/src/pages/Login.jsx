/**
 * Iniciar sesión (antes login.html + js/login.js).
 * Las credenciales se revisan en el backend (POST /auth/login), que devuelve un
 * token JWT junto con el nombre, el email y el rol.
 *
 * Props:
 *   sesion          -> sesión actual (o null)
 *   onIniciarSesion -> función de App que guarda la sesión { token, nombre, email, rol }
 */
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import EncabezadoPagina from '../components/EncabezadoPagina';
import Campo from '../components/Campo';
import EstadoFormulario from '../components/EstadoFormulario';
import useValidacion from '../utils/useValidacion';
import { iniciarSesion, mensajeDeError } from '../services/api';
import { destinoTrasLogin } from '../utils/tienda';

const camposLogin = {
  email: { etiqueta: 'El correo', reglas: 'requerido email maximo:100' },
  password: { etiqueta: 'La contraseña', reglas: 'requerido password' },
};

// Milisegundos que se muestra el mensaje de bienvenida antes de redirigir.
const ESPERA_REDIRECCION = 1200;

export default function Login({ sesion, onIniciarSesion }) {
  const form = useValidacion(camposLogin);
  const [verClave, setVerClave] = useState(false);
  const [enviando, setEnviando] = useState(false);
  // Página a la que se va después de entrar (null mientras no hay login correcto).
  const [destino, setDestino] = useState(null);
  const navigate = useNavigate();
  // Si RutaProtegida o el carrito mandaron aquí, recuerdan a dónde se quería ir.
  const desde = useLocation().state?.desde;

  // Tras un login correcto, espera un momento y redirige.
  useEffect(() => {
    if (!destino) return;
    const temporizador = setTimeout(() => navigate(destino), ESPERA_REDIRECCION);
    return () => clearTimeout(temporizador);
  }, [destino, navigate]);

  // Paso extra del envío: el formato ya lo revisó el hook; ahora pregunta al backend.
  function revisarCredenciales() {
    setEnviando(true);
    iniciarSesion(form.valores.email.trim(), form.valores.password)
      .then((nuevaSesion) => {
        onIniciarSesion(nuevaSesion);
        form.setAviso({
          texto: `¡Bienvenido de vuelta, ${nuevaSesion.nombre}! Te estamos redirigiendo...`,
          tipo: 'success',
        });
        setDestino(destinoTrasLogin(nuevaSesion.rol, desde));
      })
      .catch((error) => {
        form.setAviso({
          texto:
            error.response?.status === 401
              ? 'El correo o la contraseña no son correctos.'
              : mensajeDeError(error),
          tipo: 'danger',
        });
        if (error.response?.status === 401) {
          // El error es de la pareja correo/clave: se marcan los dos sin decir cuál falló.
          form.marcarInvalidos(['email', 'password']);
          form.cambiarValor('password', '');
          form.enfocar('password');
        }
        setEnviando(false);
      });
    // La respuesta llega después: el aviso lo pone la promesa.
    return false;
  }

  const bloqueado = enviando || Boolean(destino);

  // Si ya hay sesión y aún no hay otro mensaje, se avisa (se calcula, no se guarda).
  const aviso =
    form.aviso ||
    (sesion
      ? { texto: `Ya tienes una sesión abierta como ${sesion.email}.`, tipo: 'info' }
      : null);

  return (
    <main>
      <EncabezadoPagina
        titulo="Iniciar sesión"
        descripcion="Entra a tu cuenta para revisar tus pedidos y comprar más rápido."
      />

      <section className="eco login container py-5">
        <div className="row g-4 justify-content-center">
          <div className="col-12 col-md-8 col-lg-5">
            <div className="card shadow-sm">
              <div className="card-body">
                <h2 className="card-title h5 mb-1">Accede a tu cuenta</h2>
                <p className="card-text text-muted small mb-4">
                  Todos los campos son obligatorios.
                </p>

                <form
                  id="form-login"
                  className="row g-3"
                  noValidate
                  onSubmit={(evento) => form.enviar(evento, revisarCredenciales)}
                >
                  <div className="col-12">
                    <Campo
                      etiqueta="Correo electrónico"
                      datos={form.campo('email')}
                      autoComplete="username"
                      placeholder="nombre@gmail.com"
                      disabled={bloqueado}
                    />
                  </div>

                  <div className="col-12">
                    <Campo
                      etiqueta="Contraseña"
                      datos={form.campo('password')}
                      type={verClave ? 'text' : 'password'}
                      autoComplete="current-password"
                      disabled={bloqueado}
                    />
                  </div>

                  <div className="col-12">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="ver-clave"
                        checked={verClave}
                        disabled={bloqueado}
                        onChange={(evento) => setVerClave(evento.target.checked)}
                      />
                      <label className="form-check-label small" htmlFor="ver-clave">
                        Mostrar contraseña
                      </label>
                    </div>
                  </div>

                  <div className="col-12">
                    <button
                      type="submit"
                      className="btn btn-success w-100"
                      disabled={bloqueado}
                    >
                      {enviando && !destino ? 'Entrando...' : 'Entrar'}
                    </button>
                    <EstadoFormulario pendientes={form.pendientes} aviso={aviso} />
                  </div>
                </form>

                <p className="small text-center mb-0 mt-2">
                  ¿No tienes cuenta?{' '}
                  <Link to="/registro" state={{ desde }}>
                    Regístrate aquí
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
