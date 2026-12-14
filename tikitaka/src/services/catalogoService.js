import { api, datos, recurso } from './api';
const cliente = api(import.meta.env.VITE_CATALOGO_URL || 'http://localhost:8082');
export const productos = recurso(cliente, '/api/productos');
export const categorias = recurso(cliente, '/api/categorias');
export const ofertas = recurso(cliente, '/api/ofertas');
export const colecciones = recurso(cliente, '/api/colecciones');
export const regiones = recurso(cliente, '/api/regiones');
export const comunas = recurso(cliente, '/api/comunas');
export const ofertasVigentes = () => datos(cliente.get('/api/ofertas/vigentes'));
export const productosCriticos = () => datos(cliente.get('/api/productos/criticos?maxStock=5'));
export const comunasPorRegion = id => datos(cliente.get(`/api/comunas/region/${id}`));

export const subirImagenProducto = async archivo => {
    const formulario = new FormData();
    formulario.append('archivo', archivo);
    const respuesta = await cliente.post('/api/productos/imagenes', formulario);
    return respuesta.data.url;
};

export async function nombresProductosPorIds(identificadores) {
    const idsUnicos = [...new Set(
        identificadores
            .filter(id => id !== null && id !== undefined && Number.isFinite(Number(id)))
            .map(Number)
    )];
    const resultados = [];
    const cantidadMaximaConsultasParalelas = 5;

    for (let inicio = 0; inicio < idsUnicos.length; inicio += cantidadMaximaConsultasParalelas) {
        const grupoIds = idsUnicos.slice(inicio, inicio + cantidadMaximaConsultasParalelas);
        const resultadoGrupo = await Promise.all(grupoIds.map(async id => {
            try {
                const producto = await productos.obtener(id);
                return { id, nombre: producto.titulo || null };
            } catch {
                return { id, nombre: null };
            }
        }));
        resultados.push(...resultadoGrupo);
    }

    return {
        nombres: Object.fromEntries(resultados
            .filter(resultado => resultado.nombre)
            .map(resultado => [resultado.id, resultado.nombre])),
        idsSinNombre: resultados
            .filter(resultado => !resultado.nombre)
            .map(resultado => resultado.id)
    };
}
