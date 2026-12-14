import { useParams } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch';
import { ordenes } from '../../services/ventasService';
import { Estado } from '../../components/Estado';
import { formatCurrency } from '../../utils/formatCurrency';

export default function HistorialCompras() {
    const { id } = useParams();
    const consultaOrdenes = useFetch(ordenes.listar);
    const historial = consultaOrdenes.data.filter(orden => (
        !id || String(orden.usuarioId) === id
    ));

    return (
        <>
            <h1>Historial de compras</h1>
            <Estado {...consultaOrdenes} />
            {historial.map(orden => (
                <p className="panel" key={orden.id}>
                    Orden #{orden.id} · {orden.estado} · {formatCurrency(orden.total)}
                </p>
            ))}
            {!consultaOrdenes.loading && !consultaOrdenes.error && historial.length === 0 && (
                <p className="text-secondary">No hay compras para mostrar.</p>
            )}
        </>
    );
}
