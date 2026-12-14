import { Link } from 'react-router-dom';

const accesos = [
    { ruta: '/admin/productos/nuevo', titulo: 'Crear producto', descripcion: 'Agregar un artículo al catálogo' },
    { ruta: '/admin/productos', titulo: 'Administrar productos', descripcion: 'Consultar y editar el catálogo' },
    { ruta: '/admin/categorias', titulo: 'Administrar categorías', descripcion: 'Organizar los productos' },
    { ruta: '/admin/ordenes', titulo: 'Revisar órdenes', descripcion: 'Consultar y actualizar pedidos' },
    { ruta: '/admin/productos-criticos', titulo: 'Stock crítico', descripcion: 'Revisar productos con pocas unidades' },
    { ruta: '/admin/usuarios', titulo: 'Administrar usuarios', descripcion: 'Consultar cuentas registradas' },
    { ruta: '/admin/reportes', titulo: 'Reportes de ventas', descripcion: 'Revisar resultados por período' }
];

export default function AccesosRapidos() {
    return (
        <section className="panel h-100">
            <span className="eyebrow">GESTIÓN DIARIA</span>
            <h2 className="h4 mb-3">Accesos rápidos</h2>
            <div className="row g-2">
                {accesos.map(acceso => (
                    <div className="col-12 col-sm-6" key={acceso.ruta}>
                        <Link to={acceso.ruta} className="dashboard-shortcut">
                            <strong>{acceso.titulo}</strong>
                            <small>{acceso.descripcion}</small>
                            <span>Ir al módulo →</span>
                        </Link>
                    </div>
                ))}
            </div>
        </section>
    );
}
