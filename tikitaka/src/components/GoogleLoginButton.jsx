import { useEffect, useRef, useState } from 'react';
import { prepararGoogle, mostrarBotonGoogle } from '../services/googleIdentity';

export default function GoogleLoginButton({ onCredential, disabled = false, texto = 'continue_with' }) {
    const contenedor = useRef(null);
    const receptor = useRef(onCredential);
    const bloqueado = useRef(disabled);
    const [estado, setEstado] = useState('cargando');
    const [error, setError] = useState('');
    const [intento, setIntento] = useState(0);
    receptor.current = onCredential;
    bloqueado.current = disabled;

    useEffect(() => {
        let activo = true;
        let limpiar;
        const elemento = contenedor.current;
        setEstado('cargando');
        setError('');

        prepararGoogle(import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim())
            .then(identidad => {
                if (!activo) return;
                limpiar = mostrarBotonGoogle(identidad, elemento, credential => {
                    if (!activo || bloqueado.current) return;
                    if (!credential) {
                        setError('Google no devolvió una credencial. Inténtalo nuevamente.');
                        return;
                    }
                    receptor.current(credential);
                }, texto);
                setEstado('listo');
            })
            .catch(errorCarga => {
                if (activo) {
                    setError(errorCarga.message);
                    setEstado('error');
                }
            });

        return () => {
            activo = false;
            limpiar?.();
        };
    }, [texto, intento]);

    return (
        <div className="google-access">
            <div ref={contenedor} className="google-button-container" hidden={disabled || estado !== 'listo'} />
            {estado === 'cargando' && <p role="status">Cargando acceso con Google...</p>}
            {disabled && estado === 'listo' && <p role="status">Procesando...</p>}
            {error && <p className="alert alert-warning" role="alert">{error}</p>}
            {estado === 'error' && import.meta.env.VITE_GOOGLE_CLIENT_ID && (
                <button type="button" className="btn btn-outline-light btn-sm" onClick={() => setIntento(valor => valor + 1)}>
                    Reintentar Google
                </button>
            )}
        </div>
    );
}
