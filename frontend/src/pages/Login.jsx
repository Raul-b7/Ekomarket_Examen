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

const ESPERA_REDIRECCION = 1200;

export default function Login({ sesion, onIniciarSesion }) {
  const form = useValidacion(camposLogin);
  const [verClave, setVerClave] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [destino, setDestino] = useState(null);
  const navigate = useNavigate();
  const desde = useLocation().state?.desde;

  useEffect(() => {
    if (!destino) return;
    const temporizador = setTimeout(() => navigate(destino), ESPERA_REDIRECCION);
    return () => clearTimeout(temporizador);
  }, [destino, navigate]);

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
          form.marcarInvalidos(['email', 'password']);
          form.cambiarValor('password', '');
          form.enfocar('password');
        }
        setEnviando(false);
      });
    return false;
  }

  const bloqueado = enviando || Boolean(destino);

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
