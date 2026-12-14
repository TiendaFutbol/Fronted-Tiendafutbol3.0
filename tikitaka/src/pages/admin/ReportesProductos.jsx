import { useFetch } from '../../hooks/useFetch';
import { productos } from '../../services/catalogoService';
import { Estado } from '../../components/Estado';

export default function ReportesProductos() {
    const consultaProductos = useFetch(productos.listar);

    return (
        <>
            <h1>Reporte de inventario</h1>
            <Estado {...consultaProductos} />
            {consultaProductos.data.map(producto => (
                <div className="panel mb-2" key={producto.id}>
                    {producto.titulo} · {producto.stock} unidades
                    <div className="progress">
                        <div className="progress-bar bg-success" style={{ width: `${Math.min(100, Number(producto.stock) || 0)}%` }} />
                    </div>
                </div>
            ))}
            {!consultaProductos.loading && !consultaProductos.error && consultaProductos.data.length === 0 && (
                <p className="text-secondary">No hay productos para mostrar.</p>
            )}
        </>
    );
}
