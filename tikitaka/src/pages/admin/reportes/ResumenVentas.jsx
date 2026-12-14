import { formatCurrency } from '../../../utils/formatCurrency';

export default function ResumenVentas({
    loading,
    error,
    totalVendido,
    cantidadOrdenes,
    ticketPromedio,
    unidadesVendidas,
    resumenMensual
}) {
    const mostrarValor = valor => (loading ? '...' : error ? '—' : valor);

    return (
        <>
            <div className="row g-3 mb-3">
                <div className="col-12 col-md-4">
                    <div className="sales-metric">
                        <span>Total vendido</span>
                        <strong>{mostrarValor(formatCurrency(totalVendido))}</strong>
                        <small>Solo órdenes pagadas, enviadas o entregadas.</small>
                    </div>
                </div>
                <div className="col-12 col-md-4">
                    <div className="sales-metric">
                        <span>Órdenes de venta</span>
                        <strong>{mostrarValor(cantidadOrdenes)}</strong>
                        <small>Órdenes con venta confirmada.</small>
                    </div>
                </div>
                <div className="col-12 col-md-4">
                    <div className="sales-metric">
                        <span>Ticket promedio</span>
                        <strong>{mostrarValor(formatCurrency(ticketPromedio))}</strong>
                        <small>{loading || error ? 'Unidades vendidas: —' : `${unidadesVendidas} unidades vendidas`}</small>
                    </div>
                </div>
            </div>

            <section className="panel mb-3">
                <span className="eyebrow">EVOLUCIÓN</span>
                <h2 className="h5 mb-3">Ventas por mes</h2>
                <div className="table-responsive">
                    <table className="table table-dark align-middle mb-0">
                        <thead>
                            <tr><th>Mes</th><th>Órdenes de venta</th><th className="text-end">Ventas</th></tr>
                        </thead>
                        <tbody>
                            {resumenMensual.map(mes => (
                                <tr key={mes.clave}>
                                    <td className="text-capitalize">{mes.nombre}</td>
                                    <td>{mes.ordenes}</td>
                                    <td className="text-end fw-bold">{formatCurrency(mes.total)}</td>
                                </tr>
                            ))}
                            {!loading && !error && resumenMensual.length === 0 && (
                                <tr>
                                    <td colSpan="3" className="text-center text-secondary">
                                        No hay ventas confirmadas con fecha para mostrar.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </>
    );
}
