const estados = ['pendiente', 'pagada', 'enviada', 'entregada', 'cancelada'];

export default function FiltrosVentas({
    estado,
    desde,
    hasta,
    periodo,
    rangoInvalido,
    onCambiarEstado,
    onCambiarDesde,
    onCambiarHasta,
    onLimpiar
}) {
    return (
        <section className="panel mb-3">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <div>
                    <span className="eyebrow">FILTROS</span>
                    <h2 className="h5 mb-0">Personalizar reporte</h2>
                </div>
                <button className="btn btn-sm btn-outline-light" type="button" onClick={onLimpiar}>
                    Limpiar filtros
                </button>
            </div>
            <div className="row g-3">
                <div className="col-12 col-md-4">
                    <label className="form-label" htmlFor="estado-venta">Estado de la orden</label>
                    <select
                        id="estado-venta"
                        className="form-select"
                        value={estado}
                        onChange={evento => onCambiarEstado(evento.target.value)}
                    >
                        <option value="todos">Todos los estados</option>
                        {estados.map(valor => (
                            <option key={valor} value={valor}>
                                {valor.charAt(0).toUpperCase() + valor.slice(1)}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="col-12 col-md-4">
                    <label className="form-label" htmlFor="fecha-desde">Desde</label>
                    <input
                        id="fecha-desde"
                        className="form-control"
                        type="date"
                        max={hasta || undefined}
                        value={desde}
                        onChange={evento => onCambiarDesde(evento.target.value)}
                    />
                </div>
                <div className="col-12 col-md-4">
                    <label className="form-label" htmlFor="fecha-hasta">Hasta</label>
                    <input
                        id="fecha-hasta"
                        className="form-control"
                        type="date"
                        min={desde || undefined}
                        value={hasta}
                        onChange={evento => onCambiarHasta(evento.target.value)}
                    />
                </div>
            </div>
            {rangoInvalido && (
                <p className="alert alert-warning mt-3 mb-0" role="alert">
                    La fecha inicial no puede ser posterior a la fecha final.
                </p>
            )}
            <small className="text-secondary d-block mt-3">Período consultado: {periodo}.</small>
        </section>
    );
}
