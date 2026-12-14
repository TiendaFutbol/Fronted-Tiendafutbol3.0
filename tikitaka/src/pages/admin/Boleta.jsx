import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { ordenes, boletaPorOrden } from '../../services/ventasService';
import { nombresProductosPorIds } from '../../services/catalogoService';
import { useFetch } from '../../hooks/useFetch';
import { Estado } from '../../components/Estado';
import { formatCurrency } from '../../utils/formatCurrency';

export default function Boleta() {
    const { id } = useParams();
    const cargarDetalle = useCallback(async () => {
        const orden = await ordenes.obtener(id);
        let boleta = null;
        if (['pagada', 'enviada', 'entregada'].includes(orden.estado)) {
            try {
                boleta = await boletaPorOrden(id);
            } catch {
                // La orden puede consultarse aunque no haya una boleta disponible.
            }
        }

        const identificadoresProductos = (orden.items || []).map(item => item.productoId);
        const resultadoProductos = await nombresProductosPorIds(identificadoresProductos);
        return { orden, boleta, productosPorId: resultadoProductos.nombres };
    }, [id]);
    const consulta = useFetch(cargarDetalle);
    const detalle = consulta.data && !Array.isArray(consulta.data) ? consulta.data : null;
    const orden = detalle?.orden;

    return (
        <>
            <h1>Detalle de la orden</h1>
            <Estado {...consulta} />
            {orden && (
                <>
                    <section className="panel mb-3">
                        <h2 className="h4">Orden #{orden.id}</h2>
                        <p>Estado: <strong>{orden.estado}</strong></p>
                        <p>Fecha: {orden.fecha ? new Date(orden.fecha).toLocaleString('es-CL') : 'Sin fecha'}</p>
                        <p>Destinatario: {[orden.nombreEnvio, orden.apellidoEnvio].filter(Boolean).join(' ') || 'Sin información'}</p>
                        <p>Correo: {orden.correoEnvio || 'Sin información'}</p>
                        <p>Dirección: {[orden.direccion, orden.comuna, orden.region].filter(Boolean).join(', ') || 'Sin información'}</p>
                        {orden.indicaciones && <p>Indicaciones: {orden.indicaciones}</p>}
                        <h3 className="h5">Total: {formatCurrency(orden.total)}</h3>
                    </section>
                    <section className="panel mb-3">
                        <h2 className="h5">Productos de la orden</h2>
                        <div className="table-responsive">
                            <table className="table table-dark align-middle">
                                <thead><tr><th>Producto</th><th>Cantidad</th><th>Precio unitario</th><th>Subtotal</th></tr></thead>
                                <tbody>
                                    {(orden.items || []).map(item => (
                                        <tr key={`${item.ordenId}-${item.productoId}`}>
                                            <td>{detalle.productosPorId?.[item.productoId] || `Producto #${item.productoId}`}</td>
                                            <td>{item.cantidad}</td>
                                            <td>{formatCurrency(item.precioUnitario)}</td>
                                            <td>{formatCurrency(Number(item.cantidad) * Number(item.precioUnitario))}</td>
                                        </tr>
                                    ))}
                                    {(!orden.items || orden.items.length === 0) && <tr><td colSpan="4">La orden no contiene ítems.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                        <small className="text-secondary">Los nombres se consultan al catálogo usando los identificadores incluidos en la orden. Si un producto ya no existe, se muestra su ID.</small>
                    </section>
                    {detalle.boleta && (
                        <section className="panel">
                            <h2 className="h5">Boleta de prueba</h2>
                            <p>Folio: {detalle.boleta.folio}</p>
                            <p>Fecha de emisión: {detalle.boleta.fechaEmision ? new Date(detalle.boleta.fechaEmision).toLocaleString('es-CL') : 'Sin fecha'}</p>
                        </section>
                    )}
                </>
            )}
        </>
    );
}
