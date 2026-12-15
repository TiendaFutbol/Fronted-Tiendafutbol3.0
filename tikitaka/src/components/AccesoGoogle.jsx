import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginGoogle } from '../services/identidadService';
import { destinoAutenticacion } from '../utils/destinoAutenticacion';
import GoogleLoginButton from './GoogleLoginButton';

export default function AccesoGoogle({ ocupado, onOcupado, texto = 'continue_with' }) {
    const { iniciarSesion, setRegistroGooglePendiente } = useAuth();
    const navegar = useNavigate();
    const ubicacion = useLocation();
    const [mensajeError, setMensajeError] = useState('');
    const activo = useRef(true);
    const procesando = useRef(false);
    useEffect(() => {
        activo.current = true;
        return () => { activo.current = false; };
    }, []);

    async function autenticar(credential) {
        if (ocupado || procesando.current) return;
        procesando.current = true;
        onOcupado(true);
        setMensajeError('');
        setRegistroGooglePendiente(null);
        try {
            const respuesta = await loginGoogle(credential);
            if (!activo.current) return;
            if (respuesta.requiereRegistro === true && respuesta.correo) {
                setRegistroGooglePendiente({
                    credential,
                    correo: respuesta.correo,
                    nombre: respuesta.nombre || '',
                    apellido: respuesta.apellido || '',
                    desde: ubicacion.state?.desde
                });
                navegar('/completar-registro-google');
            } else if (respuesta.requiereRegistro === false) {
                const usuario = iniciarSesion(respuesta.auth);
                navegar(destinoAutenticacion(usuario, ubicacion.state?.desde), { replace: true });
            } else {
                throw new Error('Respuesta de Google inválida.');
            }
        } catch (error) {
            if (activo.current) setMensajeError(error.message);
        } finally {
            procesando.current = false;
            if (activo.current) onOcupado(false);
        }
    }

    return (
        <div className="mt-3">
            <GoogleLoginButton onCredential={autenticar} disabled={ocupado} texto={texto} />
            {mensajeError && <p className="alert alert-danger" role="alert">{mensajeError}</p>}
        </div>
    );
}
