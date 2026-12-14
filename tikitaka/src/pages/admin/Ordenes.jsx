import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordenes, cambiarEstado } from '../../services/ventasService';
import { useFetch } from '../../hooks/useFetch';
import { Estado } from '../../components/Estado';
import { formatCurrency } from '../../utils/formatCurrency';

export default function Ordenes() {
    const [actualizacion, setActualizacion] = useState(0);
    const [mensajeError, setMensajeError] = useState('');
    const cargarOrdenes = useCallback(() => ordenes.listar(), [actualizacion]);
    const consultaOrdenes = useFetch(cargarOrdenes);

    async function actualizarEstado(idOrden, nuevoEstado) {
        try {
            await cambiarEstado(idOrden, nuevoEstado);
            setActualizacion(valor => valor + 1);
            setMensajeError('');
        } catch (error) {
            setMensajeError(error.message);
        }
    }

    async function eliminarOrden(idOrden) {
        if (!window.confirm('¿Eliminar esta orden?')) return;
        try {
            await ordenes.eliminar(idOrden);
            setActualizacion(valor => valor + 1);
            setMensajeError('');
        } catch (error) {
            setMensajeError(error.message);
        }
    }

    return (
        <>
            <h1>Órdenes</h1>
            <Estado {...consultaOrdenes} />
            {mensajeError && <p className="alert alert-danger" role="alert">{mensajeError}</p>}
            {consultaOrdenes.data.map(orden => (
                <div className="panel mb-2" key={orden.id}>
                    <h2 className="h5">Orden #{orden.id} · {formatCurrency(orden.total)}</h2>
                    <p>Cliente #{orden.usuarioId} · Estado: {orden.estado}</p>
                    <ul>
                        {(orden.items || []).map(item => (
                            <li key={`${item.ordenId}-${item.productoId}`}>
                                Producto #{item.productoId}: {item.cantidad} × {formatCurrency(item.precioUnitario)}
                            </li>
                        ))}
                    </ul>
                    {({ pendiente: ['cancelada'], pagada: ['enviada'], enviada: ['entregada'] }[orden.estado] || []).map(nuevoEstado => (
                        <button
                            className="btn btn-outline-light me-2"
                            type="button"
                            key={nuevoEstado}
                            onClick={() => actualizarEstado(orden.id, nuevoEstado)}
                        >
                            Marcar {nuevoEstado}
                        </button>
                    ))}
                    {['pendiente', 'cancelada'].includes(orden.estado) && (
                        <button className="btn btn-outline-danger me-2" type="button" onClick={() => eliminarOrden(orden.id)}>
                            Eliminar
                        </button>
                    )}
                    {['pagada', 'enviada', 'entregada'].includes(orden.estado) && (
                        <Link className="btn btn-outline-light" to={`/admin/boleta/${orden.id}`}>Consultar detalle</Link>
                    )}
                </div>
            ))}
            {!consultaOrdenes.loading && !consultaOrdenes.error && consultaOrdenes.data.length === 0 && (
                <p className="text-secondary">No hay órdenes registradas.</p>
            )}
        </>
    );
}
