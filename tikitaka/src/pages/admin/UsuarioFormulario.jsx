import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { comunas } from '../../services/catalogoService';
import { usuarios } from '../../services/identidadService';
import { useFetch } from '../../hooks/useFetch';
import { Campo } from '../../components/Campo';
import { Estado } from '../../components/Estado';

export default function UsuarioFormulario({ editar = false }) {
    const { id } = useParams();
    const navegar = useNavigate();
    const consultaComunas = useFetch(comunas.listar);
    const [usuario, setUsuario] = useState(null);
    const [mensajeError, setMensajeError] = useState('');
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        let activo = true;
        setUsuario(null);
        setMensajeError('');
        if (!editar) {
            setUsuario({ rol: 'cliente' });
            return () => { activo = false; };
        }
        usuarios.obtener(id)
            .then(datos => { if (activo) setUsuario(datos); })
            .catch(error => { if (activo) setMensajeError(error.message); });
        return () => { activo = false; };
    }, [editar, id]);

    async function guardar(evento) {
        evento.preventDefault();
        const formulario = new FormData(evento.currentTarget);
        const datos = {
            run: String(formulario.get('run') || '').trim(),
            nombre: String(formulario.get('nombre') || '').trim(),
            apellido: String(formulario.get('apellido') || '').trim(),
            correo: String(formulario.get('correo') || '').trim(),
            fechaNacimiento: formulario.get('fechaNacimiento') || null,
            comunaId: formulario.get('comunaId') ? Number(formulario.get('comunaId')) : null,
            direccion: String(formulario.get('direccion') || '').trim(),
            rol: formulario.get('rol')
        };
        const clave = formulario.get('clave')?.toString() || '';
        if (!editar || clave) datos.clave = clave;
        if (!datos.run || !datos.nombre || !datos.apellido || !datos.correo || !datos.rol || (!editar && clave.length < 8)) {
            setMensajeError('Completa los datos obligatorios. La clave debe tener al menos 8 caracteres.');
            return;
        }
        try {
            setGuardando(true);
            setMensajeError('');
            if (editar) await usuarios.actualizar(id, datos);
            else await usuarios.crear(datos);
            navegar('/admin/usuarios');
        } catch (error) {
            setMensajeError(error.message);
            setGuardando(false);
        }
    }

    return (
        <>
            <h1>{editar ? 'Editar usuario' : 'Nuevo usuario'}</h1>
            {mensajeError && <p className="alert alert-danger" role="alert">{mensajeError}</p>}
            <Estado {...consultaComunas} />
            {usuario && !consultaComunas.loading && !consultaComunas.error && (
                <form className="panel" onSubmit={guardar}>
                    <Campo name="run" label="RUN" defaultValue={usuario.run || ''} maxLength={20} />
                    <Campo name="nombre" label="Nombre" defaultValue={usuario.nombre || ''} maxLength={100} />
                    <Campo name="apellido" label="Apellido" defaultValue={usuario.apellido || ''} maxLength={100} />
                    <Campo name="correo" label="Correo" type="email" defaultValue={usuario.correo || ''} maxLength={150} />
                    <Campo name="fechaNacimiento" label="Fecha de nacimiento" type="date" defaultValue={usuario.fechaNacimiento || ''} required={false} />
                    <label className="form-label w-100">
                        Comuna
                        <select className="form-select mt-1" name="comunaId" defaultValue={usuario.comunaId ?? ''}>
                            <option value="">Sin comuna</option>
                            {consultaComunas.data.map(comuna => (
                                <option key={comuna.id} value={comuna.id}>{comuna.nombre}</option>
                            ))}
                        </select>
                    </label>
                    <Campo name="direccion" label="Dirección" defaultValue={usuario.direccion || ''} maxLength={200} required={false} />
                    <label className="form-label w-100">
                        Rol
                        <select className="form-select mt-1" name="rol" defaultValue={usuario.rol || 'cliente'} required>
                            <option value="cliente">Cliente</option>
                            <option value="admin">Administrador</option>
                        </select>
                    </label>
                    <Campo
                        name="clave"
                        label={editar ? 'Nueva clave (dejar vacía para conservar)' : 'Clave'}
                        type="password"
                        minLength={8}
                        maxLength={72}
                        required={!editar}
                    />
                    <button className="btn neon" type="submit" disabled={guardando}>
                        {guardando ? 'Guardando...' : 'Guardar usuario'}
                    </button>
                </form>
            )}
            {editar && !usuario && !mensajeError && <p role="status">Cargando usuario...</p>}
        </>
    );
}
