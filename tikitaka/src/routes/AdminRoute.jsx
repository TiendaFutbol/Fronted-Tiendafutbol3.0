import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { esAdmin } from '../utils/validators';
export default function AdminRoute() {
    const { usuario, cargando } = useAuth();
    if (cargando)
        return <p>Comprobando sesión...</p>;
    return esAdmin(usuario) ? <Outlet /> : <Navigate to={usuario ? '/' : '/login'} replace />;
}
