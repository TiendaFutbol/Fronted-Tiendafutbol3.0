export function destinoAutenticacion(usuario, desde) {
    if (usuario.rol === 'admin') return '/admin';
    // Solo aceptamos rutas internas, nunca una URL externa ni otro formulario de autenticación.
    if (typeof desde === 'string' && /^\/(?![\/\\])/.test(desde)
            && !/^\/(login|registro|completar-registro-google)([/?#]|$)/.test(desde)) {
        return desde;
    }
    return '/';
}
