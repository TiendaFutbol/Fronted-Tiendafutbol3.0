import { useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ordenes, boletaPorOrden } from '../../services/ventasService';
import { useFetch } from '../../hooks/useFetch';
import { Estado } from '../../components/Estado';
import { formatCurrency } from '../../utils/formatCurrency';

export default function PagoCorrecto() {
    const idOrden = new URLSearchParams(useLocation().search).get('orden');
    const consultaOrden = useFetch(useCallback(
        () => idOrden ? ordenes.obtener(idOrden) : Promise.resolve(null),
        [idOrden]
    ));
    const consultaBoleta = useFetch(useCallback(
        () => idOrden ? boletaPorOrden(idOrden) : Promise.resolve(null),
        [idOrden]
    ));

    return (
        <section className="panel">
            <h1>Resultado de la compra</h1>
            <Estado {...consultaOrden} />
            <Estado {...consultaBoleta} />
            {consultaOrden.data.id && (
                <p>Orden #{consultaOrden.data.id} · {consultaOrden.data.estado} · {formatCurrency(consultaOrden.data.total)}</p>
            )}
            {consultaBoleta.data.folio && <p>Boleta de prueba: {consultaBoleta.data.folio}</p>}
            <Link className="btn neon me-2" to="/mis-ordenes">Mis compras</Link>
            <Link to="/productos">Volver a la tienda</Link>
        </section>
    );
}
