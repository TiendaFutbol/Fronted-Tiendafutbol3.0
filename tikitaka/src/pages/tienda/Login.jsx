import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Campo } from '../../components/Campo';
import AccesoGoogle from '../../components/AccesoGoogle';
import { destinoAutenticacion } from '../../utils/destinoAutenticacion';
import { correoValido } from '../../utils/validators';

export default function Login() {
    const { entrar } = useAuth();
    const navegar = useNavigate();
    const ubicacion = useLocation();
    const [mensajeError, setMensajeError] = useState('');
    const [ingresando, setIngresando] = useState(false);
    const [ingresandoGoogle, setIngresandoGoogle] = useState(false);

    async function ingresar(evento) {
        evento.preventDefault();
        if (ingresando || ingresandoGoogle) return;

        const formulario = new FormData(evento.currentTarget);
        const correo = String(formulario.get('correo') || '').trim();
        const clave = String(formulario.get('clave') || '');

        if (!correo) {
            setMensajeError('Ingresa tu correo electrónico.');
            return;
        }

        if (!correoValido(correo)) {
            setMensajeError('Ingresa un correo válido.');
            return;
        }

        if (!clave) {
            setMensajeError('Ingresa tu contraseña.');
            return;
        }

        setIngresando(true);
        setMensajeError('');
        try {
            const usuario = await entrar(correo, clave);
            const destino = destinoAutenticacion(usuario, ubicacion.state?.desde);
            navegar(destino);
        } catch (error) {
            setMensajeError(error.message);
        } finally {
            setIngresando(false);
        }
    }

    return (
        <section className="form-panel">
            <h1>Iniciar sesión</h1>
            <form noValidate onSubmit={ingresar}>
                <Campo label="Correo Electrónico" name="correo" type="email" />
                <Campo label="Contraseña" name="clave" type="password" />
                {mensajeError && <p className="alert alert-danger" role="alert">{mensajeError}</p>}
                <button className="btn neon w-100" disabled={ingresando || ingresandoGoogle}>
                    {ingresando ? 'Ingresando...' : 'Ingresar'}
                </button>
            </form>
            <div className="auth-divider">o continúa con</div>
            <AccesoGoogle ocupado={ingresando || ingresandoGoogle} onOcupado={setIngresandoGoogle} />
            <div className="auth-register-callout">
                <p>¿Todavía no tienes cuenta?</p>
                <Link className="btn btn-outline-light w-100" to="/registro" state={ubicacion.state}>
                    Crear cuenta gratis
                </Link>
            </div>
        </section>
    );
}
