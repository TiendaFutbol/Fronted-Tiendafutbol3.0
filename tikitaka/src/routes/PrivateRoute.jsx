import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function PrivateRoute() {
    const { usuario, cargando } = useAuth();
    const location = useLocation();
    if (cargando)
        return <p>Comprobando sesión...</p>;
    return usuario ? <Outlet /> : <Navigate to="/login" state={{ desde: location.pathname }} replace />;
}
