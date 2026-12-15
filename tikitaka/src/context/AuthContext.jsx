import { createContext, useContext, useEffect, useState } from 'react';
import { login, perfil } from '../services/identidadService';
import { leerSesion, guardarSesion, borrarSesion } from '../services/api';
const Context = createContext({ usuario: null, cargando: false });
export function AuthProvider({ children }) {
    const [sesion, setSesion] = useState(leerSesion);
    const [cargando, setCargando] = useState(Boolean(leerSesion()));
    const [registroGooglePendiente, setRegistroGooglePendiente] = useState(null);
    useEffect(() => {
        function actualizar() {
            setSesion(leerSesion());
        }
        window.addEventListener('sesion-actualizada', actualizar);
        async function recuperar() {
            if (leerSesion()) {
                try {
                    const usuario = await perfil();
                    if (leerSesion())
                        guardarSesion({ ...leerSesion(), usuario });
                }
                catch {
                    // No se habilitan rutas privadas si no se pudo validar la sesión.
                    borrarSesion();
                }
            }
            setCargando(false);
        }
        recuperar();
        return () => window.removeEventListener('sesion-actualizada', actualizar);
    }, []);
    async function entrar(correo, clave) {
        const respuesta = await login(correo, clave);
        return iniciarSesion(respuesta);
    }
    function iniciarSesion(respuesta) {
        if (!respuesta?.usuario?.id || !respuesta.token || !respuesta.refreshToken) {
            throw new Error('Respuesta de autenticación inválida.');
        }
        guardarSesion(respuesta);
        setRegistroGooglePendiente(null);
        return respuesta.usuario;
    }
    function salir() {
        setRegistroGooglePendiente(null);
        window.google?.accounts?.id?.disableAutoSelect?.();
        borrarSesion();
    }
    return (<Context.Provider value={{ usuario: sesion?.usuario, entrar, salir, cargando, iniciarSesion, registroGooglePendiente, setRegistroGooglePendiente }}>
        {children}
    </Context.Provider>);
}
export const useAuth = () => useContext(Context);
