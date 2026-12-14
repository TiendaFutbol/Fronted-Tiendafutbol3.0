import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ordenes, pagar } from '../../services/ventasService';

const estadosQuePermitenPago = ['pagada', 'enviada', 'entregada'];

export default function PagoError() {
    const ubicacion = useLocation();
    const idOrden = new URLSearchParams(ubicacion.search).get('orden');
    const navegar = useNavigate();
    const [mensajeError, setMensajeError] = useState(
        ubicacion.state?.error || 'No se pudo confirmar el pago.'
    );
    const [reintentando, setReintentando] = useState(false);

    async function reintentarPago() {
        if (!idOrden || reintentando) return;

        setReintentando(true);
        try {
            const orden = await ordenes.obtener(idOrden);
            if (orden.estado === 'pendiente') {
                await pagar(idOrden);
            } else if (!estadosQuePermitenPago.includes(orden.estado)) {
                throw new Error('La orden no se puede pagar en su estado actual.');
            }
            navegar(`/pago-correcto?orden=${idOrden}`, { replace: true });
        } catch (error) {
            setMensajeError(error.message);
        } finally {
            setReintentando(false);
        }
    }

    return (
        <section className="panel">
            <h1>Pago no confirmado</h1>
            <p role="alert">{mensajeError}</p>
            {idOrden && (
                <>
                    <p>La orden #{idOrden} ya fue registrada.</p>
                    <button
                        className="btn neon me-2"
                        disabled={reintentando}
                        onClick={reintentarPago}
                    >
                        {reintentando ? 'Reintentando...' : 'Reintentar pago'}
                    </button>
                </>
            )}
            <Link to="/mis-ordenes">Mis compras</Link>
        </section>
    );
}
