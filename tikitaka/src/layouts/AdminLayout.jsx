import { Outlet, NavLink } from 'react-router-dom';

const enlacesAdministracion = [
    { ruta: '', titulo: 'Dashboard' },
    { ruta: 'ordenes', titulo: 'Órdenes' },
    { ruta: 'productos', titulo: 'Productos' },
    { ruta: 'productos-criticos', titulo: 'Stock crítico' },
    { ruta: 'reportes-productos', titulo: 'Inventario' },
    { ruta: 'categorias', titulo: 'Categorías' },
    { ruta: 'usuarios', titulo: 'Usuarios' },
    { ruta: 'historial-compras', titulo: 'Historial' },
    { ruta: 'reportes', titulo: 'Reportes' },
    { ruta: 'perfil', titulo: 'Perfil' },
    { ruta: 'gestion/colecciones', titulo: 'Colecciones' },
    { ruta: 'gestion/ofertas', titulo: 'Ofertas' },
    { ruta: 'gestion/categorias-blog', titulo: 'Categorías blog' },
    { ruta: 'gestion/blogs', titulo: 'Publicaciones' },
    { ruta: 'gestion/contactos', titulo: 'Contactos' },
    { ruta: 'gestion/notificaciones', titulo: 'Notificaciones' }
];

export default function AdminLayout() {
    return (
        <div className="row g-4">
            <aside className="col-md-3">
                <nav className="panel admin-nav">
                    {enlacesAdministracion.map(enlace => (
                        <NavLink
                            end={!enlace.ruta}
                            key={enlace.ruta}
                            to={`/admin${enlace.ruta ? `/${enlace.ruta}` : ''}`}
                        >
                            {enlace.titulo}
                        </NavLink>
                    ))}
                </nav>
            </aside>
            <section className="col-md-9">
                <Outlet />
            </section>
        </div>
    );
}
