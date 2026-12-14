import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { regiones, comunas } from '../../services/catalogoService';
import { ordenes, pagar } from '../../services/ventasService';
import { useFetch } from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { useCarrito } from '../../context/CarritoContext';
import { Campo } from '../../components/Campo';
import { Estado } from '../../components/Estado';
import { formatCurrency } from '../../utils/formatCurrency';

export default function Checkout() {
    const { usuario } = useAuth();
    const { items, total, cargar, listo, ocupado } = useCarrito();
    const navegar = useNavigate();
    const consultaRegiones = useFetch(regiones.listar);
    const consultaComunas = useFetch(comunas.listar);
    const [regionSeleccionada, setRegionSeleccionada] = useState('');
    const [procesando, setProcesando] = useState(false);
    const [mensajeError, setMensajeError] = useState('');

    const region = consultaRegiones.data.find(
        regionDisponible => regionDisponible.nombre === regionSeleccionada
    );
    const comunasDisponibles = consultaComunas.data.filter(
        comuna => comuna.regionId === region?.id
    );
    const carritoNoDisponible = items.some(
        producto => producto.stock < producto.cantidad
    );

    async function confirmarCompra(evento) {
        evento.preventDefault();
        if (procesando || !listo || !items.length || carritoNoDisponible) return;

        const formulario = Object.fromEntries(new FormData(evento.currentTarget));
        const datosEnvio = { ...formulario, region: regionSeleccionada };

        setProcesando(true);
        setMensajeError('');

        let ordenCreada;
        try {
            ordenCreada = await ordenes.crear(datosEnvio);
        } catch (error) {
            setMensajeError(error.message);
            setProcesando(false);
            return;
        }

        // La orden ya existe. No se vuelve a crear si el pago falla.
        try {
            await cargar();
        } catch {
            // El carrito se vuelve a consultar al entrar nuevamente a la tienda.
        }

        try {
            await pagar(ordenCreada.id);
            navegar(`/pago-correcto?orden=${ordenCreada.id}`, { replace: true });
        } catch (error) {
            navegar(`/pago-error?orden=${ordenCreada.id}`, {
                state: { error: error.message },
                replace: true
            });
        } finally {
            setProcesando(false);
        }
    }

    const catalogosCargando = consultaRegiones.loading || consultaComunas.loading;
    const catalogosError = consultaRegiones.error || consultaComunas.error;

    return (
        <section className="form-panel">
            <h1>Finalizar compra</h1>
            <p>Total estimado: {formatCurrency(total)}</p>
            <p>Compra simulada. No se realizará ningún cobro.</p>
            <Estado loading={catalogosCargando} error={catalogosError} />
            <form onSubmit={confirmarCompra}>
                <Campo label="Nombre" name="nombreEnvio" defaultValue={usuario.nombre} maxLength={100} />
                <Campo label="Apellido" name="apellidoEnvio" defaultValue={usuario.apellido} maxLength={100} />
                <Campo label="Correo" name="correoEnvio" type="email" defaultValue={usuario.correo} maxLength={150} />
                <Campo label="Dirección" name="direccion" defaultValue={usuario.direccion} maxLength={200} />

                <label className="form-label w-100">
                    Región
                    <select
                        className="form-select"
                        required
                        value={regionSeleccionada}
                        onChange={evento => setRegionSeleccionada(evento.target.value)}
                        disabled={catalogosCargando || Boolean(catalogosError)}
                    >
                        <option value="">Selecciona una región</option>
                        {consultaRegiones.data.map(regionDisponible => (
                            <option key={regionDisponible.id} value={regionDisponible.nombre}>
                                {regionDisponible.nombre}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="form-label w-100">
                    Comuna
                    <select
                        key={regionSeleccionada}
                        className="form-select"
                        name="comuna"
                        required
                        disabled={!region || catalogosCargando || Boolean(catalogosError)}
                    >
                        <option value="">Selecciona una comuna</option>
                        {comunasDisponibles.map(comuna => (
                            <option key={comuna.id} value={comuna.nombre}>{comuna.nombre}</option>
                        ))}
                    </select>
                </label>

                <Campo label="Indicaciones" name="indicaciones" required={false} maxLength={300} />
                {mensajeError && <p className="alert alert-danger" role="alert">{mensajeError}</p>}
                <button
                    className="btn neon"
                    type="submit"
                    disabled={procesando || ocupado || !listo || !items.length || carritoNoDisponible || catalogosCargando || Boolean(catalogosError)}
                >
                    {procesando ? 'Procesando...' : 'Confirmar y pagar (simulado)'}
                </button>
            </form>
        </section>
    );
}
