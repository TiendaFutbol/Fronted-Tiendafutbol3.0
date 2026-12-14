import sinFoto from './productos/sin-foto.svg';

export const imagenPredeterminada = sinFoto;
const catalogoBase = (import.meta.env.VITE_CATALOGO_URL || 'http://localhost:8082').replace(/\/$/, '');

export function imagenProducto(producto) {
    const imagen = producto?.img;
    if (typeof imagen !== 'string' || !imagen.trim()) return imagenPredeterminada;

    const valor = imagen.trim();
    if (valor.startsWith('/productos/')) return valor;
    if (valor.startsWith('/')) return `${catalogoBase}${valor}`;

    try {
        const url = new URL(valor);
        if (['localhost', '127.0.0.1'].includes(url.hostname)) {
            return `${catalogoBase}${url.pathname}${url.search}`;
        }
    } catch {
        return imagenPredeterminada;
    }

    return valor;
}
