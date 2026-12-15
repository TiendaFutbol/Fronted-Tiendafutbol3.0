import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Campo } from '../../components/Campo';
import { Estado } from '../../components/Estado';
import { useAuth } from '../../context/AuthContext';
import { useFetch } from '../../hooks/useFetch';
import { comunas } from '../../services/catalogoService';
import { registroGoogle } from '../../services/identidadService';
import { destinoAutenticacion } from '../../utils/destinoAutenticacion';

export default function CompletarRegistroGoogle() {
    const { registroGooglePendiente, setRegistroGooglePendiente, iniciarSesion } = useAuth();
    const navegar = useNavigate();
    const consultaComunas = useFetch(comunas.listar);
    const [guardando, setGuardando] = useState(false);
    const [mensajeError, setMensajeError] = useState('');
    const activo = useRef(true);
    useEffect(() => {
        activo.current = true;
        return () => { activo.current = false; };
    }, []);

    if (!registroGooglePendiente) return <Navigate to="/registro" replace />;
    const { credential, correo, nombre, apellido, desde } = registroGooglePendiente;

    function cancelar() {
        setRegistroGooglePendiente(null);
        navegar('/registro', { replace: true, state: { desde } });
    }

    async function completar(evento) {
        evento.preventDefault();
        if (guardando) return;
        const formulario = new FormData(evento.currentTarget);
        const datosRegistro = {
            credential,
            run: String(formulario.get('run') || '').trim(),
            nombre: String(formulario.get('nombre') || '').trim(),
            apellido: String(formulario.get('apellido') || '').trim(),
            fechaNacimiento: formulario.get('fechaNacimiento') || null,
            comunaId: formulario.get('comunaId') ? Number(formulario.get('comunaId')) : null,
            direccion: String(formulario.get('direccion') || '').trim() || null
        };
        if (!datosRegistro.run || !datosRegistro.nombre || !datosRegistro.apellido) {
            setMensajeError('Completa el RUN, nombre y apellido.');
            return;
        }
        setGuardando(true);
        setMensajeError('');
        try {
            const respuesta = await registroGoogle(datosRegistro);
            if (!activo.current) return;
            const usuario = iniciarSesion(respuesta);
            navegar(destinoAutenticacion(usuario, desde), { replace: true });
        } catch (error) {
            if (activo.current) setMensajeError(error.message);
        } finally {
            if (activo.current) setGuardando(false);
        }
    }

    return (
        <section className="form-panel">
            <h1>Completar registro con Google</h1>
            <p>Tu identidad fue comprobada. Completa los datos de tu cuenta TikiTaka.</p>
            <label className="form-label w-100">
                Correo verificado por Google
                <input className="form-control mt-1" type="email" value={correo} readOnly />
            </label>
            <form onSubmit={completar}>
                <Campo label="RUN" name="run" maxLength={20} />
                <Campo label="Nombre" name="nombre" defaultValue={nombre} maxLength={100} />
                <Campo label="Apellido" name="apellido" defaultValue={apellido} maxLength={100} />
                <Campo label="Fecha de nacimiento" name="fechaNacimiento" type="date" required={false} />
                <Campo label="Dirección" name="direccion" maxLength={200} required={false} />
                <label className="form-label w-100">
                    Comuna (opcional)
                    <select className="form-select" name="comunaId" disabled={consultaComunas.loading || Boolean(consultaComunas.error)}>
                        <option value="">Seleccionar más tarde</option>
                        {consultaComunas.data.map(comuna => (
                            <option key={comuna.id} value={comuna.id}>{comuna.nombre}</option>
                        ))}
                    </select>
                </label>
                <Estado {...consultaComunas} />
                {mensajeError && <p className="alert alert-danger" role="alert">{mensajeError} Si tu credencial venció, cancela y vuelve a ingresar con Google.</p>}
                <button className="btn neon w-100 mt-3" disabled={guardando}>
                    {guardando ? 'Creando cuenta...' : 'Crear cuenta con Google'}
                </button>
                <button type="button" className="btn btn-outline-light w-100 mt-2" disabled={guardando} onClick={cancelar}>
                    Cancelar y volver al registro
                </button>
            </form>
        </section>
    );
}
