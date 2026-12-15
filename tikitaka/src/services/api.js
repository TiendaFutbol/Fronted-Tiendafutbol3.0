import axios from 'axios';
export const sesionKey = 'tikitaka-api-sesion';
const identidadUrl = import.meta.env.VITE_IDENTIDAD_URL || 'http://localhost:8081';
let renovacion = null;
export function leerSesion() {
    try {
        return JSON.parse(sessionStorage.getItem(sesionKey));
    }
    catch {
        return null;
    }
}
export function guardarSesion(sesion) {
    sessionStorage.setItem(sesionKey, JSON.stringify(sesion));
    window.dispatchEvent(new Event('sesion-actualizada'));
}
export function borrarSesion() {
    sessionStorage.removeItem(sesionKey);
    window.dispatchEvent(new Event('sesion-actualizada'));
}
export async function renovarSesion() {
    const anterior = leerSesion();
    if (!anterior?.refreshToken)
        throw new Error('Debes iniciar sesión');
    if (!renovacion) {
        renovacion = axios.post(`${identidadUrl}/api/auth/refresh`, {
            refreshToken: anterior.refreshToken
        }, { timeout: 10000 }).then(({ data }) => {
            if (leerSesion()?.refreshToken !== anterior.refreshToken) {
                throw new Error('La sesión cambió');
            }
            guardarSesion(data);
            return data;
        }).catch(error => {
            if (leerSesion()?.refreshToken === anterior.refreshToken && error.response?.status < 500) {
                borrarSesion();
            }
            throw error;
        }).finally(() => {
            renovacion = null;
        });
    }
    return renovacion;
}
export function mensajeError(error) {
    const data = error.response?.data;
    if (data?.errores && Object.keys(data.errores).length) {
        return Object.values(data.errores).join('. ');
    }
    return data?.mensaje || data?.message || (error.response ? error.message :
        error.code ? 'No se pudo conectar con el microservicio. Revisa que esté iniciado.' : error.message);
}
export function api(baseURL) {
    const cliente = axios.create({ baseURL, timeout: 10000 });
    cliente.interceptors.request.use(config => {
        const sesion = leerSesion();
        const token = sesion?.token;
        if (config.reintentado && config.refreshOriginal !== sesion?.refreshToken) {
            throw new Error('La sesión cambió');
        }
        config.refreshOriginal = sesion?.refreshToken;
        if (token && !config.sinToken)
            config.headers.Authorization = `Bearer ${token}`;
        return config;
    });
    cliente.interceptors.response.use(respuesta => respuesta, async (error) => {
        const config = error.config;
        if (error.response?.status === 401 && config && !config.sinToken && !config.sinRenovar && !config.reintentado && leerSesion()?.refreshToken && config.refreshOriginal === leerSesion()?.refreshToken) {
            config.reintentado = true;
            try {
                const actual = leerSesion();
                if (config.headers.Authorization === `Bearer ${actual.token}`)
                    await renovarSesion();
                if (config.refreshOriginal !== leerSesion()?.refreshToken)
                    throw new Error('La sesión cambió');
                return cliente(config);
            }
            catch (e) {
                throw new Error(mensajeError(e));
            }
        }
        if (error.response?.status === 401 && config?.reintentado && config.refreshOriginal === leerSesion()?.refreshToken)
            borrarSesion();
        throw new Error(mensajeError(error));
    });
    return cliente;
}
export const datos = async (promesa) => (await promesa).data;
export function recurso(cliente, ruta) {
    return {
        listar: () => datos(cliente.get(ruta)),
        obtener: id => datos(cliente.get(`${ruta}/${id}`)),
        crear: valor => datos(cliente.post(ruta, valor)),
        actualizar: (id, valor) => datos(cliente.put(`${ruta}/${id}`, valor)),
        eliminar: id => datos(cliente.delete(`${ruta}/${id}`))
    };
}
