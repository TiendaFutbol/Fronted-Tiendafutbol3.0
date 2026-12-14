import { useMemo, useState } from 'react';
import { useFetch } from '../../hooks/useFetch';
import { ordenes } from '../../services/ventasService';
import { nombresProductosPorIds } from '../../services/catalogoService';
import { Estado } from '../../components/Estado';
import { exportarVentasExcel } from '../../utils/exportarExcel';
import {
    crearResumenMensualVentas,
    esVentaConfirmada,
    obtenerFechaOrden
} from '../../utils/reporteVentas';
import FiltrosVentas from './reportes/FiltrosVentas';
import ResumenVentas from './reportes/ResumenVentas';
import TablaVentas from './reportes/TablaVentas';

export default function Reportes() {
    const consultaOrdenes = useFetch(ordenes.listar);
    const [estado, setEstado] = useState('todos');
    const [desde, setDesde] = useState('');
    const [hasta, setHasta] = useState('');
    const [errorExportacion, setErrorExportacion] = useState('');
    const [exportando, setExportando] = useState(false);
    const [avisoProductos, setAvisoProductos] = useState('');
    const rangoInvalido = Boolean(desde && hasta && desde > hasta);

    const ordenesFiltradas = useMemo(() => {
        if (rangoInvalido) return [];

        return consultaOrdenes.data.filter(orden => {
            if (estado !== 'todos' && orden.estado !== estado) return false;
            const fecha = obtenerFechaOrden(orden);
            if (desde && (!fecha || fecha < new Date(`${desde}T00:00:00`))) return false;
            if (hasta && (!fecha || fecha > new Date(`${hasta}T23:59:59.999`))) return false;
            return true;
        });
    }, [consultaOrdenes.data, estado, desde, hasta, rangoInvalido]);

    const ventasConfirmadas = useMemo(
        () => ordenesFiltradas.filter(esVentaConfirmada),
        [ordenesFiltradas]
    );
    const totalVendido = ventasConfirmadas.reduce(
        (total, orden) => total + Number(orden.total || 0), 0
    );
    const ticketPromedio = ventasConfirmadas.length ? totalVendido / ventasConfirmadas.length : 0;
    const unidadesVendidas = ventasConfirmadas.reduce((total, orden) => (
        total + (orden.items || []).reduce((suma, item) => suma + Number(item.cantidad || 0), 0)
    ), 0);
    const resumenMensual = useMemo(
        () => crearResumenMensualVentas(ordenesFiltradas),
        [ordenesFiltradas]
    );

    function limpiarFiltros() {
        setEstado('todos');
        setDesde('');
        setHasta('');
        setErrorExportacion('');
        setAvisoProductos('');
    }

    async function descargarReporte() {
        if (exportando || consultaOrdenes.loading || consultaOrdenes.error || rangoInvalido) return;

        setExportando(true);
        setErrorExportacion('');
        setAvisoProductos('');

        try {
            const identificadoresProductos = ordenesFiltradas.flatMap(orden => (
                (orden.items || []).map(item => item.productoId)
            ));
            const resultadoProductos = await nombresProductosPorIds(identificadoresProductos);
            exportarVentasExcel(ordenesFiltradas, resultadoProductos.nombres);

            if (resultadoProductos.idsSinNombre.length) {
                setAvisoProductos('No se pudieron recuperar los nombres de algunos productos. El Excel conserva sus identificadores.');
            }
        } catch (error) {
            setErrorExportacion(error.message || 'No se pudo generar el archivo Excel.');
        } finally {
            setExportando(false);
        }
    }

    const periodo = desde || hasta
        ? `${desde || 'Inicio'} al ${hasta || 'Actualidad'}`
        : 'Todo el historial disponible';

    return (
        <div className="sales-report">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
                <div>
                    <span className="eyebrow">TIKITAKA / ANÁLISIS</span>
                    <h1 className="mb-2">Reporte de ventas</h1>
                    <p className="text-secondary mb-0">Revisa órdenes, estados y ventas confirmadas.</p>
                </div>
                <button
                    className="btn neon"
                    type="button"
                    onClick={descargarReporte}
                    disabled={consultaOrdenes.loading || Boolean(consultaOrdenes.error) || rangoInvalido || exportando}
                >
                    {exportando ? 'Preparando Excel...' : 'Exportar a Excel'}
                </button>
            </div>

            <Estado {...consultaOrdenes} />
            {errorExportacion && <p className="alert alert-danger" role="alert">{errorExportacion}</p>}
            {avisoProductos && <p className="alert alert-warning" role="status">{avisoProductos}</p>}

            <FiltrosVentas
                estado={estado}
                desde={desde}
                hasta={hasta}
                periodo={periodo}
                rangoInvalido={rangoInvalido}
                onCambiarEstado={setEstado}
                onCambiarDesde={setDesde}
                onCambiarHasta={setHasta}
                onLimpiar={limpiarFiltros}
            />

            <ResumenVentas
                loading={consultaOrdenes.loading}
                error={consultaOrdenes.error}
                totalVendido={totalVendido}
                cantidadOrdenes={ventasConfirmadas.length}
                ticketPromedio={ticketPromedio}
                unidadesVendidas={unidadesVendidas}
                resumenMensual={resumenMensual}
            />

            <TablaVentas
                loading={consultaOrdenes.loading}
                error={consultaOrdenes.error}
                ordenes={ordenesFiltradas}
            />
        </div>
    );
}
