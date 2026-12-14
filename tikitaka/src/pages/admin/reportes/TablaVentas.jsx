import { Link } from 'react-router-dom';
import { formatCurrency } from '../../../utils/formatCurrency';
import { obtenerDestinatarioOrden, obtenerFechaOrden } from '../../../utils/reporteVentas';

function formatoFecha(fecha) {
    return fecha ? fecha.toLocaleDateString('es-CL') : 'Sin fecha';
}

export default function TablaVentas({ loading, error, ordenes }) {
    return (
        <section className="panel">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <div>
                    <span className="eyebrow">DETALLE</span>
                    <h2 className="h5 mb-0">Órdenes del período</h2>
                </div>
                <span className="badge text-bg-success">{error ? '—' : ordenes.length} registros</span>
            </div>
            <div className="table-responsive">
                <table className="table table-dark table-hover align-middle sales-table">
                    <thead>
                        <tr>
                            <th>Orden</th><th>Destinatario</th><th>Fecha</th><th>Estado</th>
                            <th>Unidades</th><th className="text-end">Total</th><th>Detalle</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ordenes.map(orden => (
                            <tr key={orden.id}>
                                <td>#{orden.id}</td>
                                <td>{obtenerDestinatarioOrden(orden)}</td>
                                <td>{formatoFecha(obtenerFechaOrden(orden))}</td>
                                <td><span className={`sale-status status-${orden.estado}`}>{orden.estado}</span></td>
                                <td>
                                    {(orden.items || []).reduce(
                                        (suma, item) => suma + Number(item.cantidad || 0), 0
                                    )}
                                </td>
                                <td className="text-end fw-bold">{formatCurrency(orden.total)}</td>
                                <td>
                                    <Link className="btn btn-sm btn-outline-light" to={`/admin/boleta/${orden.id}`}>
                                        Ver
                                    </Link>
                                </td>
                            </tr>
                        ))}
                        {!loading && !error && ordenes.length === 0 && (
                            <tr>
                                <td colSpan="7" className="text-center text-secondary py-4">
                                    No hay órdenes para los filtros seleccionados.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <p className="text-secondary small mb-0">
                Las órdenes pendientes y canceladas aparecen en el detalle, pero no se suman al total vendido.
                Los nombres de los productos se consultan al abrir el detalle de la orden.
            </p>
        </section>
    );
}
