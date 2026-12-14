import { Link } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch';
import { productos, productosCriticos } from '../../services/catalogoService';
import { usuarios } from '../../services/identidadService';
import { ordenes } from '../../services/ventasService';
import { notificaciones } from '../../services/notificacionService';
import { Estado } from '../../components/Estado';
import { formatCurrency } from '../../utils/formatCurrency';
import TarjetaIndicador from './dashboard/TarjetaIndicador';
import AccesosRapidos from './dashboard/AccesosRapidos';

const estadosConVenta = ['pagada', 'enviada', 'entregada'];

function obtenerIndicador(consulta, valor) {
    if (consulta.loading) return '...';
    if (consulta.error) return '—';
    return valor;
}

function obtenerDetalle(consulta, detalle) {
    if (consulta.loading) return 'Cargando información...';
    return consulta.error ? 'No disponible por error de conexión' : detalle;
}

export default function Dashboard() {
    const consultaProductos = useFetch(productos.listar);
    const consultaStockCritico = useFetch(productosCriticos);
    const consultaUsuarios = useFetch(usuarios.listar);
    const consultaOrdenes = useFetch(ordenes.listar);
    const consultaNotificaciones = useFetch(notificaciones.listar);

    const ventasConfirmadas = consultaOrdenes.data.filter(orden => estadosConVenta.includes(orden.estado));
    const totalVentas = ventasConfirmadas.reduce((total, orden) => total + Number(orden.total || 0), 0);
    const ordenesPendientes = consultaOrdenes.data.filter(orden => orden.estado === 'pendiente').length;

    const indicadores = [
        {
            titulo: 'Ventas confirmadas',
            valor: obtenerIndicador(consultaOrdenes, formatCurrency(totalVentas)),
            detalle: obtenerDetalle(consultaOrdenes, `${ventasConfirmadas.length} órdenes pagadas, enviadas o entregadas`),
            clase: 'dashboard-green'
        },
        {
            titulo: 'Órdenes pendientes',
            valor: obtenerIndicador(consultaOrdenes, ordenesPendientes),
            detalle: obtenerDetalle(consultaOrdenes, 'Requieren revisión'),
            clase: 'dashboard-purple'
        },
        {
            titulo: 'Productos',
            valor: obtenerIndicador(consultaProductos, consultaProductos.data.length),
            detalle: obtenerDetalle(consultaStockCritico, `${consultaStockCritico.data.length} con stock igual o inferior a 5`),
            clase: 'dashboard-blue'
        },
        {
            titulo: 'Usuarios',
            valor: obtenerIndicador(consultaUsuarios, consultaUsuarios.data.length),
            detalle: obtenerDetalle(consultaUsuarios, 'Cuentas registradas'),
            clase: 'dashboard-pink'
        }
    ];

    const errorEstadoTienda = consultaProductos.error || consultaStockCritico.error || consultaUsuarios.error || consultaOrdenes.error || consultaNotificaciones.error;
    const cargandoEstadoTienda = consultaProductos.loading || consultaStockCritico.loading || consultaUsuarios.loading || consultaOrdenes.loading || consultaNotificaciones.loading;

    return (
        <div className="admin-dashboard">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
                <div>
                    <span className="eyebrow">TIKITAKA / ADMINISTRACIÓN</span>
                    <h1 className="mb-2">Panel principal</h1>
                    <p className="text-secondary mb-0">Resumen histórico de la información disponible en la tienda.</p>
                </div>
                <Link className="btn neon" to="/admin/reportes">Ver reporte de ventas</Link>
            </div>

            <div className="row g-3 mb-4">
                {indicadores.map(indicador => (
                    <div className="col-12 col-sm-6 col-xl-3" key={indicador.titulo}>
                        <TarjetaIndicador {...indicador} />
                    </div>
                ))}
            </div>

            <div className="row g-3">
                <div className="col-12 col-lg-7">
                    <AccesosRapidos />
                </div>
                <div className="col-12 col-lg-5">
                    <section className="panel h-100">
                        <span className="eyebrow">ATENCIÓN</span>
                        <h2 className="h4">Estado de la tienda</h2>
                        <Estado loading={cargandoEstadoTienda} error={errorEstadoTienda} />
                        <div className="dashboard-status-row">
                            <span>Productos con stock bajo</span>
                            <strong>{obtenerIndicador(consultaStockCritico, consultaStockCritico.data.length)}</strong>
                        </div>
                        <div className="dashboard-status-row">
                            <span>Órdenes pendientes</span>
                            <strong>{obtenerIndicador(consultaOrdenes, ordenesPendientes)}</strong>
                        </div>
                        <div className="dashboard-status-row">
                            <span>Notificaciones</span>
                            <strong>{obtenerIndicador(consultaNotificaciones, consultaNotificaciones.data.length)}</strong>
                        </div>
                        <Link to="/admin/reportes-productos" className="btn btn-outline-light w-100 mt-3">Revisar inventario</Link>
                    </section>
                </div>
            </div>
        </div>
    );
}
