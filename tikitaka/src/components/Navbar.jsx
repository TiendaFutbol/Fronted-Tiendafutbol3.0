import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCarrito } from '../context/CarritoContext';
import { esAdmin } from '../utils/validators';

const enlacesTienda = [
    ['/', 'Inicio'],
    ['/productos', 'Productos'],
    ['/categorias', 'Categorías'],
    ['/ofertas', 'Ofertas'],
    ['/blogs', 'Blog'],
    ['/nosotros', 'Nosotros'],
    ['/contacto', 'Contacto']
];

export default function Navbar() {
    const { usuario, salir } = useAuth();
    const { items } = useCarrito();
    const navegar = useNavigate();
    const cantidadProductos = items.reduce((total, producto) => total + producto.cantidad, 0);

    function cerrarSesion() {
        salir();
        navegar('/login');
    }

    return (
        <header className="nav-shell">
            <nav className="container nav-inner">
                <Link className="brand" to="/">
                    TIKI<span>TAKA</span><small> FOOTBALL STORE</small>
                </Link>
                <div className="nav-links">
                    {enlacesTienda.map(([ruta, nombre]) => (
                        <NavLink end={ruta === '/'} key={ruta} to={ruta}>
                            {nombre}
                        </NavLink>
                    ))}
                </div>
                <div className="nav-actions">
                    {esAdmin(usuario) && <Link to="/admin">Admin</Link>}
                    {usuario ? (
                        <>
                            <Link to="/perfil">Perfil</Link>
                            <Link to="/mis-ordenes">Compras</Link>
                            <Link to="/notificaciones">Avisos</Link>
                            <button className="btn btn-sm btn-outline-light" onClick={cerrarSesion}>
                                Salir
                            </button>
                        </>
                    ) : (
                        <>
                            <Link className="btn neon nav-register" to="/login">Ingresar</Link>
                            <Link className="btn neon nav-register" to="/registro">Crear cuenta</Link>
                        </>
                    )}
                    <Link className="cart-link" to="/carrito">
                        Carrito ({cantidadProductos})
                    </Link>
                </div>
            </nav>
        </header>
    );
}
