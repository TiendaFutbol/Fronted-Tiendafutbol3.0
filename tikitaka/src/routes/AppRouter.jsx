import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import TiendaLayout from '../layouts/TiendaLayout';
import AdminLayout from '../layouts/AdminLayout';
import PrivateRoute from './PrivateRoute';
import AdminRoute from './AdminRoute';
import { Perfil, MisOrdenes, Notificaciones } from '../pages/tienda/Cuenta';

import Home from '../pages/tienda/Home';
import ProductosTienda from '../pages/tienda/Productos';
import DetalleProductoTienda from '../pages/tienda/DetalleProducto';
import CategoriasTienda from '../pages/tienda/Categorias';
import DetalleCategoria from '../pages/tienda/DetalleCategoria';
import Ofertas from '../pages/tienda/Ofertas';
import Nosotros from '../pages/tienda/Nosotros';
import Login from '../pages/tienda/Login';
import Registro from '../pages/tienda/Registro';
import CompletarRegistroGoogle from '../pages/tienda/CompletarRegistroGoogle';
import Blogs from '../pages/tienda/Blogs';
import DetalleBlog from '../pages/tienda/DetalleBlog';
import Contacto from '../pages/tienda/Contacto';
import Carrito from '../pages/tienda/Carrito';
import Checkout from '../pages/tienda/Checkout';
import PagoCorrecto from '../pages/tienda/PagoCorrecto';
import PagoError from '../pages/tienda/PagoError';

import Dashboard from '../pages/admin/Dashboard';
import Ordenes from '../pages/admin/Ordenes';
import Boleta from '../pages/admin/Boleta';
import ProductosAdmin from '../pages/admin/Productos';
import NuevoProducto from '../pages/admin/NuevoProducto';
import DetalleProductoAdmin from '../pages/admin/DetalleProducto';
import EditarProducto from '../pages/admin/EditarProducto';
import ProductosCriticos from '../pages/admin/ProductosCriticos';
import ReportesProductos from '../pages/admin/ReportesProductos';
import CategoriasAdmin from '../pages/admin/Categorias';
import NuevaCategoria from '../pages/admin/NuevaCategoria';
import EditarCategoria from '../pages/admin/EditarCategoria';
import UsuariosAdmin from '../pages/admin/Usuarios';
import NuevoUsuario from '../pages/admin/NuevoUsuario';
import DetalleUsuario from '../pages/admin/DetalleUsuario';
import EditarUsuario from '../pages/admin/EditarUsuario';
import HistorialCompras from '../pages/admin/HistorialCompras';
import Reportes from '../pages/admin/Reportes';
import PerfilAdmin from '../pages/admin/Perfil';
import Gestion from '../pages/admin/Gestion';

export default function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<TiendaLayout />}>
                    <Route index element={<Home />} />
                    <Route path="productos" element={<ProductosTienda />} />
                    <Route path="productos/:id" element={<DetalleProductoTienda />} />
                    <Route path="categorias" element={<CategoriasTienda />} />
                    <Route path="categorias/:id" element={<DetalleCategoria />} />
                    <Route path="ofertas" element={<Ofertas />} />
                    <Route path="nosotros" element={<Nosotros />} />
                    <Route path="login" element={<Login />} />
                    <Route path="registro" element={<Registro />} />
                    <Route path="completar-registro-google" element={<CompletarRegistroGoogle />} />
                    <Route path="blogs" element={<Blogs />} />
                    <Route path="blogs/:id" element={<DetalleBlog />} />
                    <Route path="contacto" element={<Contacto />} />
                    <Route path="carrito" element={<Carrito />} />

                    <Route element={<PrivateRoute />}>
                        <Route path="perfil" element={<Perfil />} />
                        <Route path="mis-ordenes" element={<MisOrdenes />} />
                        <Route path="notificaciones" element={<Notificaciones />} />
                        <Route path="checkout" element={<Checkout />} />
                        <Route path="pago-correcto" element={<PagoCorrecto />} />
                        <Route path="pago-error" element={<PagoError />} />
                    </Route>

                    <Route element={<AdminRoute />}>
                        <Route path="admin" element={<AdminLayout />}>
                            <Route index element={<Dashboard />} />
                            <Route path="gestion/:recurso" element={<Gestion />} />
                            <Route path="ordenes" element={<Ordenes />} />
                            <Route path="boleta/:id" element={<Boleta />} />
                            <Route path="productos" element={<ProductosAdmin />} />
                            <Route path="productos/nuevo" element={<NuevoProducto />} />
                            <Route path="productos/:id" element={<DetalleProductoAdmin />} />
                            <Route path="productos/:id/editar" element={<EditarProducto />} />
                            <Route path="productos-criticos" element={<ProductosCriticos />} />
                            <Route path="reportes-productos" element={<ReportesProductos />} />
                            <Route path="categorias" element={<CategoriasAdmin />} />
                            <Route path="categorias/nuevo" element={<NuevaCategoria />} />
                            <Route path="categorias/:id/editar" element={<EditarCategoria />} />
                            <Route path="usuarios" element={<UsuariosAdmin />} />
                            <Route path="usuarios/nuevo" element={<NuevoUsuario />} />
                            <Route path="usuarios/:id" element={<DetalleUsuario />} />
                            <Route path="usuarios/:id/editar" element={<EditarUsuario />} />
                            <Route path="historial-compras" element={<HistorialCompras />} />
                            <Route path="historial-compras/:id" element={<HistorialCompras />} />
                            <Route path="reportes" element={<Reportes />} />
                            <Route path="perfil" element={<PerfilAdmin />} />
                        </Route>
                    </Route>

                    <Route path="*" element={(
                        <>
                            <h1>Página no encontrada</h1>
                            <Link to="/">Volver al inicio</Link>
                        </>
                    )} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}
