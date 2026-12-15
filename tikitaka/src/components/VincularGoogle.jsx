import { useEffect, useRef, useState } from 'react';
import { vincularGoogle, perfil } from '../services/identidadService';
import { leerSesion, guardarSesion } from '../services/api';
import GoogleLoginButton from './GoogleLoginButton';

export default function VincularGoogle({ usuario, onVinculado }) {
    const [claveActual, setClaveActual] = useState('');
    const [ocupado, setOcupado] = useState(false);
    const [mensajeError, setMensajeError] = useState('');
    const activo = useRef(true);
    const enviando = useRef(false);

    useEffect(() => {
        activo.current = true;
        return () => { activo.current = false; };
    }, []);

    async function vincular(credential) {
        if (enviando.current || !claveActual.trim()) return;
        enviando.current = true;
        setOcupado(true);
        setMensajeError('');
        const sesionAnterior = leerSesion();
        try {
            await vincularGoogle({ credential, claveActual });
            // El endpoint devuelve 204; consultamos el perfil para obtener el estado real.
            if (leerSesion()?.refreshToken !== sesionAnterior?.refreshToken) return;
            const perfilActualizado = await perfil();
            const sesionActual = leerSesion();
            if (sesionActual?.usuario?.id !== usuario.id || sesionActual?.refreshToken !== sesionAnterior?.refreshToken) return;
            guardarSesion({ ...sesionActual, usuario: perfilActualizado });
            if (activo.current) onVinculado?.();
        } catch (error) {
            if (activo.current) setMensajeError(error.message);
        } finally {
            enviando.current = false;
            if (activo.current) {
                setClaveActual('');
                setOcupado(false);
            }
        }
    }

    if (usuario.googleVinculado === true) {
        return <p className="alert alert-success" role="status">Tu cuenta ya está vinculada con Google.</p>;
    }
    if (usuario.tieneClave !== true || usuario.googleVinculado !== false) return null;

    return (
        <div>
            <p>Confirma tu contraseña actual y elige la cuenta de Google con el mismo correo de TikiTaka.</p>
            <label className="form-label w-100">
                Contraseña para vincular Google
                <input className="form-control mt-1" type="password" autoComplete="current-password" maxLength={72}
                    value={claveActual} disabled={ocupado} onChange={evento => setClaveActual(evento.target.value)} />
            </label>
            {claveActual.trim() ? <GoogleLoginButton onCredential={vincular} disabled={ocupado} /> : <p>Ingresa tu contraseña para habilitar Google.</p>}
            {mensajeError && <p className="alert alert-danger" role="alert">{mensajeError}</p>}
        </div>
    );
}
