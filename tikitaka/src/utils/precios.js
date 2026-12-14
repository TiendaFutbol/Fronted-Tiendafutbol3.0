export function precioConOferta(producto, ofertas = []) {
    const descuento = Math.max(0, ...ofertas
        .filter(oferta => oferta.productoId === producto.id)
        .map(oferta => Number(oferta.descuentoPorcentaje)));
    return Math.round(Number(producto.precio) * (100 - descuento)) / 100;
}
