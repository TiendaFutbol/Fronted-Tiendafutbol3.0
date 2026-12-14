export const estadosDeVentaConfirmada = Object.freeze(['pagada', 'enviada', 'entregada']);

export function esVentaConfirmada(orden) {
    return estadosDeVentaConfirmada.includes(orden?.estado);
}

export function obtenerFechaOrden(orden) {
    const valor = orden?.fecha || orden?.fechaCreacion || orden?.createdAt || orden?.fechaOrden;
    if (!valor) return null;

    const fecha = new Date(valor);
    return Number.isNaN(fecha.getTime()) ? null : fecha;
}

export function obtenerDestinatarioOrden(orden) {
    const nombre = [orden?.nombreEnvio, orden?.apellidoEnvio]
        .filter(Boolean)
        .join(' ')
        .trim();

    return nombre || orden?.correoEnvio || (orden?.usuarioId ? `Usuario #${orden.usuarioId}` : 'Sin información');
}

export function crearResumenMensualVentas(ordenes) {
    const meses = new Map();

    ordenes.filter(esVentaConfirmada).forEach(orden => {
        const fecha = obtenerFechaOrden(orden);
        if (!fecha) return;

        const clave = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
        if (!meses.has(clave)) {
            meses.set(clave, {
                clave,
                nombre: fecha.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' }),
                ordenes: 0,
                unidades: 0,
                total: 0
            });
        }

        const resumenMes = meses.get(clave);
        resumenMes.ordenes += 1;
        resumenMes.unidades += (orden.items || []).reduce(
            (totalUnidades, item) => totalUnidades + Number(item.cantidad || 0), 0
        );
        resumenMes.total += Number(orden.total || 0);
    });

    return [...meses.values()].sort((mesA, mesB) => mesA.clave.localeCompare(mesB.clave));
}
