import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { perfil, actualizarPerfil, cambiarClave } from '../../services/identidadService';
import { leerSesion, guardarSesion, renovarSesion } from '../../services/api';
import { comunas } from '../../services/catalogoService';
import { misOrdenes, pagar, boletaPorOrden } from '../../services/ventasService';
import { misNotificaciones, marcarLeida } from '../../services/notificacionService';
import { useFetch } from '../../hooks/useFetch';
import { Campo } from '../../components/Campo';
import VincularGoogle from '../../components/VincularGoogle';
import { Estado } from '../../components/Estado';
import { formatCurrency } from '../../utils/formatCurrency';

const estadosConBoleta = ['pagada', 'enviada', 'entregada'];

export function Perfil() {
    const { usuario } = useAuth();
    const consultaPerfil = useFetch(perfil);
    const consultaComunas = useFetch(comunas.listar);
    const [mensajePerfil, setMensajePerfil] = useState('');
    const [mensajeClave, setMensajeClave] = useState('');
    const [guardandoPerfil, setGuardandoPerfil] = useState(false);
    const [guardandoClave, setGuardandoClave] = useState(false);
    const [mensajeGoogle, setMensajeGoogle] = useState('');
    const perfilVisible = usuario?.id === consultaPerfil.data.id ? { ...consultaPerfil.data, ...usuario } : consultaPerfil.data;

    async function guardarPerfil(evento) {
        evento.preventDefault();
        const datosPerfil = Object.fromEntries(new FormData(evento.currentTarget));
        datosPerfil.comunaId = datosPerfil.comunaId ? Number(datosPerfil.comunaId) : null;
        datosPerfil.fechaNacimiento = datosPerfil.fechaNacimiento || null;

        setGuardandoPerfil(true);
        setMensajePerfil('');

        try {
            const perfilActualizado = await actualizarPerfil(datosPerfil);
            if (datosPerfil.correo !== usuario.correo) {
                await renovarSesion();
            } else if (perfilActualizado?.id) {
                guardarSesion({ ...leerSesion(), usuario: perfilActualizado });
            }
            setMensajePerfil('Perfil actualizado.');
        } catch (error) {
            setMensajePerfil(error.message);
        } finally {
            setGuardandoPerfil(false);
        }
    }

    async function guardarNuevaClave(evento) {
        evento.preventDefault();
        const formulario = evento.currentTarget;

        setGuardandoClave(true);
        setMensajeClave('');
        try {
            await cambiarClave(Object.fromEntries(new FormData(formulario)));
            formulario.reset();
            setMensajeClave('Contraseña actualizada.');
        } catch (error) {
            setMensajeClave(error.message);
        } finally {
            setGuardandoClave(false);
        }
    }

    const camposPerfil = [
        { label: 'RUN', name: 'run' },
        { label: 'Nombre', name: 'nombre' },
        { label: 'Apellido', name: 'apellido' },
        { label: 'Correo', name: 'correo', type: 'email' },
        { label: 'Nacimiento', name: 'fechaNacimiento', type: 'date', required: false },
        { label: 'Dirección', name: 'direccion', required: false }
    ];

    return (
        <section className="form-panel">
            <h1>Mi perfil</h1>
            <Estado {...consultaPerfil} />
            <Estado {...consultaComunas} />

            {consultaPerfil.data.id && (
                <form onSubmit={guardarPerfil}>
                    <p>Rol: {usuario.rol}</p>
                    {camposPerfil.map(campo => (
                        <Campo
                            key={campo.name}
                            label={campo.label}
                            name={campo.name}
                            type={campo.type}
                            defaultValue={consultaPerfil.data[campo.name] || ''}
                            required={campo.required !== false}
                        />
                    ))}
                    <label className="form-label w-100">
                        Comuna
                        <select
                            className="form-select"
                            name="comunaId"
                            defaultValue={consultaPerfil.data.comunaId || ''}
                            key={consultaComunas.data.length}
                        >
                            <option value="">Seleccionar</option>
                            {consultaComunas.data.map(comuna => (
                                <option key={comuna.id} value={comuna.id}>{comuna.nombre}</option>
                            ))}
                        </select>
                    </label>
                    <button className="btn neon mt-3" disabled={guardandoPerfil || consultaComunas.loading || Boolean(consultaComunas.error)}>
                        {guardandoPerfil ? 'Guardando...' : 'Guardar perfil'}
                    </button>
                    {mensajePerfil && <p role="status">{mensajePerfil}</p>}
                </form>
            )}

            {consultaPerfil.data.id && (
                <>
                    <hr />
                    <h2>Cambiar contraseña</h2>
                    {perfilVisible.tieneClave === false ? (
                        <p>Tu cuenta utiliza Google y no tiene una contraseña local.</p>
                    ) : (
                        <form onSubmit={guardarNuevaClave}>
                            <Campo label="Contraseña actual" name="claveActual" type="password" maxLength={72} />
                            <Campo label="Contraseña nueva" name="claveNueva" type="password" minLength={8} maxLength={72} />
                            <button className="btn neon" disabled={guardandoClave}>
                                {guardandoClave ? 'Actualizando...' : 'Cambiar contraseña'}
                            </button>
                            {mensajeClave && <p role="status">{mensajeClave}</p>}
                        </form>
                    )}
                    {typeof perfilVisible.googleVinculado === 'boolean' && (
                        <>
                            <hr />
                            <h2>Cuenta de Google</h2>
                            <VincularGoogle usuario={perfilVisible} onVinculado={() => setMensajeGoogle('Google vinculado correctamente.')} />
                            {mensajeGoogle && <p role="status">{mensajeGoogle}</p>}
                        </>
                    )}
                </>
            )}
        </section>
    );
}

export function MisOrdenes() {
    const consultaOrdenes = useFetch(misOrdenes);
    const navegar = useNavigate();
    const [mensajeError, setMensajeError] = useState('');
    const [procesandoPago, setProcesandoPago] = useState(false);
    const [boletaSeleccionada, setBoletaSeleccionada] = useState(null);

    async function pagarOrden(idOrden) {
        setProcesandoPago(true);
        setMensajeError('');
        try {
            await pagar(idOrden);
            navegar(`/pago-correcto?orden=${idOrden}`);
        } catch (error) {
            setMensajeError(error.message);
        } finally {
            setProcesandoPago(false);
        }
    }

    async function consultarBoleta(idOrden) {
        try {
            setBoletaSeleccionada(await boletaPorOrden(idOrden));
            setMensajeError('');
        } catch (error) {
            setMensajeError(error.message);
        }
    }

    return (
        <>
            <h1>Mis compras</h1>
            <Estado {...consultaOrdenes} />
            {mensajeError && <p className="alert alert-danger" role="alert">{mensajeError}</p>}
            {!consultaOrdenes.loading && !consultaOrdenes.error && consultaOrdenes.data.length === 0 && (
                <p>Aún no tienes pedidos.</p>
            )}

            {consultaOrdenes.data.map(orden => (
                <article className="panel mb-3" key={orden.id}>
                    <h2>Orden #{orden.id}</h2>
                    <p>
                        {orden.estado} · {formatCurrency(orden.total)} ·
                        {' '}{orden.fecha ? new Date(orden.fecha).toLocaleString('es-CL') : 'Sin fecha'}
                    </p>
                    <ul>
                        {(orden.items || []).map(item => (
                            <li key={`${item.ordenId}-${item.productoId}`}>
                                Producto #{item.productoId} · {item.cantidad} × {formatCurrency(item.precioUnitario)}
                            </li>
                        ))}
                    </ul>
                    {orden.estado === 'pendiente' && (
                        <button
                            className="btn neon"
                            disabled={procesandoPago}
                            onClick={() => pagarOrden(orden.id)}
                        >
                            Pagar orden
                        </button>
                    )}
                    {estadosConBoleta.includes(orden.estado) && (
                        <button
                            className="btn btn-outline-light"
                            type="button"
                            onClick={() => consultarBoleta(orden.id)}
                        >
                            Ver boleta
                        </button>
                    )}
                    {boletaSeleccionada?.ordenId === orden.id && (
                        <p>
                            Boleta: {boletaSeleccionada.folio} ·
                            {' '}{boletaSeleccionada.fechaEmision
                                ? new Date(boletaSeleccionada.fechaEmision).toLocaleString('es-CL')
                                : 'Sin fecha de emisión'}
                        </p>
                    )}
                </article>
            ))}
            <Link to="/productos">Volver a productos</Link>
        </>
    );
}

export function Notificaciones() {
    const [actualizacion, setActualizacion] = useState(0);
    const consultaNotificaciones = useFetch(useCallback(
        () => misNotificaciones(),
        [actualizacion]
    ));
    const [mensajeError, setMensajeError] = useState('');

    async function marcarComoLeida(idNotificacion) {
        try {
            await marcarLeida(idNotificacion);
            setMensajeError('');
            setActualizacion(valor => valor + 1);
        } catch (error) {
            setMensajeError(error.message);
        }
    }

    return (
        <>
            <h1>Mis notificaciones</h1>
            <Estado {...consultaNotificaciones} />
            {mensajeError && <p className="alert alert-danger" role="alert">{mensajeError}</p>}
            {!consultaNotificaciones.loading && !consultaNotificaciones.error && consultaNotificaciones.data.length === 0 && (
                <p>No tienes notificaciones.</p>
            )}
            {consultaNotificaciones.data.map(notificacion => (
                <article className="panel mb-2" key={notificacion.id}>
                    <strong>{notificacion.tipo}</strong>
                    <p>{notificacion.mensaje}</p>
                    <small>{new Date(notificacion.fecha).toLocaleString('es-CL')}</small>
                    {notificacion.leida ? (
                        <p>Leída</p>
                    ) : (
                        <button
                            className="btn btn-outline-light d-block mt-2"
                            type="button"
                            onClick={() => marcarComoLeida(notificacion.id)}
                        >
                            Marcar como leída
                        </button>
                    )}
                </article>
            ))}
        </>
    );
}
