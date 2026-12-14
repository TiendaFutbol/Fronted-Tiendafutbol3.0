import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Campo } from '../../components/Campo';
import { correoValido } from '../../utils/validators';

export default function Login() {
    const { entrar } = useAuth();
    const navegar = useNavigate();
    const ubicacion = useLocation();
    const [mensajeError, setMensajeError] = useState('');
    const [ingresando, setIngresando] = useState(false);

    async function ingresar(evento) {
        evento.preventDefault();
        if (ingresando) return;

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
            const destino = usuario.rol === 'admin'
                ? '/admin'
                : ubicacion.state?.desde || '/';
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
                <button className="btn neon w-100" disabled={ingresando}>
                    {ingresando ? 'Ingresando...' : 'Ingresar'}
                </button>
            </form>
            <Link to="/registro">Crear cuenta</Link>
        </section>
    );
}
