import { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { colecciones, ofertas, productos } from '../../services/catalogoService';
import { categoriasBlog, blogs, contactos } from '../../services/contenidoService';
import { notificaciones } from '../../services/notificacionService';
import { usuarios } from '../../services/identidadService';
import { useFetch } from '../../hooks/useFetch';
import { Campo } from '../../components/Campo';
import { Estado } from '../../components/Estado';
const recursos = {
    colecciones: { nombre: 'Colecciones', api: colecciones, campos: [['nombre', 'Nombre'], ['descripcion', 'Descripción']] },
    ofertas: {
        nombre: 'Ofertas',
        api: ofertas,
        campos: [
            ['productoId', 'Producto'],
            ['descuentoPorcentaje', 'Descuento (%)', 'number'],
            ['fechaInicio', 'Inicio', 'datetime-local'],
            ['fechaFin', 'Fin', 'datetime-local'],
            ['activa', 'Activa', 'checkbox']
        ]
    },
    'categorias-blog': { nombre: 'Categorías del blog', api: categoriasBlog, campos: [['nombre', 'Nombre']] },
    blogs: {
        nombre: 'Publicaciones',
        api: blogs,
        campos: [['titulo', 'Título'], ['resumen', 'Resumen'], ['contenido', 'Contenido', 'textarea'], ['img', 'Imagen'], ['categoriaIds', 'Categorías']]
    },
    contactos: {
        nombre: 'Consultas de contacto',
        api: contactos,
        campos: [['nombre', 'Nombre'], ['email', 'Correo', 'email'], ['asunto', 'Asunto'], ['mensaje', 'Mensaje', 'textarea']]
    },
    notificaciones: { nombre: 'Notificaciones', api: notificaciones, campos: [['usuarioId', 'Usuario'], ['tipo', 'Tipo'], ['mensaje', 'Mensaje', 'textarea']] }
};
function fechaLocal(fecha) {
    if (!fecha) return '';
    const fechaConvertida = new Date(fecha);
    return new Date(fechaConvertida.getTime() - fechaConvertida.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
}
export default function Gestion() {
    const { recurso } = useParams();
    if (!recursos[recurso])
        return <p>Sección no encontrada.</p>;
    return <GestionRecurso key={recurso} recurso={recurso} />;
}
function GestionRecurso({ recurso }) {
    const config = recursos[recurso];
    const [revision, setRevision] = useState(0);
    const consultaRecurso = useFetch(useCallback(() => config.api.listar(), [config, revision]));
    const consultaProductos = useFetch(useCallback(() => recurso === 'ofertas' ? productos.listar() : Promise.resolve([]), [recurso]));
    const consultaCategorias = useFetch(useCallback(() => recurso === 'blogs' ? categoriasBlog.listar() : Promise.resolve([]), [recurso]));
    const consultaUsuarios = useFetch(useCallback(() => recurso === 'notificaciones' ? usuarios.listar() : Promise.resolve([]), [recurso]));
    const [editando, setEditando] = useState(null);
    const [mensaje, setMensaje] = useState('');
    const [busy, setBusy] = useState(false);
    async function guardar(evento) {
        evento.preventDefault();
        const formulario = new FormData(evento.currentTarget);
        const datosFormulario = Object.fromEntries(formulario);
        if (recurso === 'ofertas') {
            datosFormulario.productoId = Number(datosFormulario.productoId);
            datosFormulario.descuentoPorcentaje = Number(datosFormulario.descuentoPorcentaje);
            datosFormulario.fechaInicio = new Date(datosFormulario.fechaInicio).toISOString();
            datosFormulario.fechaFin = datosFormulario.fechaFin ? new Date(datosFormulario.fechaFin).toISOString() : null;
            datosFormulario.activa = formulario.has('activa');
        }
        if (recurso === 'blogs')
            datosFormulario.categoriaIds = formulario.getAll('categoriaIds').map(Number);
        if (recurso === 'notificaciones')
            datosFormulario.usuarioId = Number(datosFormulario.usuarioId);
        setBusy(true);
        try {
            if (editando.id)
                await config.api.actualizar(editando.id, datosFormulario);
            else
                await config.api.crear(datosFormulario);
            setEditando(null);
            setRevision(valorActual => valorActual + 1);
            setMensaje('Registro guardado');
        }
        catch (error) {
            setMensaje(error.message);
        }
        finally {
            setBusy(false);
        }
    }
    async function eliminar(id) {
        if (!window.confirm('¿Eliminar registro?'))
            return;
        setBusy(true);
        try {
            await config.api.eliminar(id);
            setRevision(valorActual => valorActual + 1);
            setMensaje('Registro eliminado');
        }
        catch (error) {
            setMensaje(error.message);
        }
        finally {
            setBusy(false);
        }
    }
    function renderizarCampo([nombreCampo, etiqueta, tipoCampo]) {
        if (['productoId', 'usuarioId', 'categoriaIds'].includes(nombreCampo)) {
            const opciones = nombreCampo === 'productoId'
                ? consultaProductos.data
                : nombreCampo === 'usuarioId' ? consultaUsuarios.data : consultaCategorias.data;
            const seleccionMultiple = nombreCampo === 'categoriaIds';
            const valorSeleccionado = seleccionMultiple
                ? (editando.categorias || []).map(categoria => String(categoria.id))
                : editando[nombreCampo] || '';

            return (
                <label key={nombreCampo} className="w-100">
                    {etiqueta}
                    <select
                        className="form-select"
                        name={nombreCampo}
                        multiple={seleccionMultiple}
                        defaultValue={valorSeleccionado}
                        required={!seleccionMultiple}
                    >
                        {!seleccionMultiple && <option value="">Seleccionar</option>}
                        {opciones.map(opcion => (
                            <option key={opcion.id} value={opcion.id}>
                                {opcion.titulo || opcion.nombre} {opcion.correo || ''}
                            </option>
                        ))}
                    </select>
                </label>
            );
        }

        if (tipoCampo === 'textarea') {
            return (
                <label className="w-100" key={nombreCampo}>
                    {etiqueta}
                    <textarea
                        name={nombreCampo}
                        className="form-control"
                        required
                        defaultValue={editando[nombreCampo] || ''}
                    />
                </label>
            );
        }

        if (tipoCampo === 'checkbox') {
            return (
                <label className="d-block" key={nombreCampo}>
                    <input
                        name={nombreCampo}
                        type="checkbox"
                        defaultChecked={editando[nombreCampo] ?? true}
                    />
                    {etiqueta}
                </label>
            );
        }

        return (
            <Campo
                key={nombreCampo}
                name={nombreCampo}
                label={etiqueta}
                type={tipoCampo}
                min={tipoCampo === 'number' ? 0.01 : undefined}
                max={tipoCampo === 'number' ? 100 : undefined}
                step={tipoCampo === 'number' ? '0.01' : undefined}
                required={!['descripcion', 'resumen', 'img', 'asunto', 'fechaFin'].includes(nombreCampo)}
                defaultValue={tipoCampo === 'datetime-local'
                    ? fechaLocal(editando[nombreCampo])
                    : editando[nombreCampo] || ''}
            />
        );
    }
    return <>
        <h1>{config.nombre}</h1>
        <Estado {...consultaRecurso} />
        <Estado {...consultaProductos} />
        <Estado {...consultaCategorias} />
        <Estado {...consultaUsuarios} />
        <p role="status">{mensaje}</p>
        {recurso !== 'contactos' && <button className="btn neon mb-3" onClick={() => setEditando({})}>Nuevo registro</button>}
        {editando && !consultaProductos.loading && !consultaCategorias.loading && !consultaUsuarios.loading && !consultaProductos.error && !consultaCategorias.error && !consultaUsuarios.error && <form className="panel mb-3" key={editando.id || 'nuevo'} onSubmit={guardar}>
            <h2>{editando.id ? 'Editar' : 'Nuevo'}</h2>
            {config.campos.map(renderizarCampo)}
            <button className="btn neon me-2" disabled={busy}>Guardar</button>
            <button type="button" className="btn btn-outline-light" onClick={() => setEditando(null)}>Cancelar</button>
        </form>}
        {!consultaRecurso.loading && !consultaRecurso.error && !consultaRecurso.data.length && <p>No hay registros.</p>}
        {consultaRecurso.data.map(registro => <article className="panel mb-2" key={registro.id}>
            <h3>#{registro.id} {registro.titulo || registro.nombre || registro.tipo || `Producto #${registro.productoId}`}</h3>
            <p>
                {registro.descripcion || registro.resumen || registro.mensaje || (registro.descuentoPorcentaje != null ? `${registro.descuentoPorcentaje}% de descuento` : '')}
            </p>
            {registro.email && <p>{registro.email} · {registro.asunto}</p>}
            {registro.usuarioId && <p>Usuario #{registro.usuarioId}</p>}
            <button className="btn btn-outline-light me-2" disabled={busy} onClick={() => setEditando(registro)}>Editar</button>
            <button className="btn btn-outline-danger" disabled={busy} onClick={() => eliminar(registro.id)}>Eliminar</button>
        </article>)}
    </>;
}
