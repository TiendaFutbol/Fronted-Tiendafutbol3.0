import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ImagenProducto from '../../components/ImagenProducto';
import { blogs, comentarios, comentariosBlog } from '../../services/contenidoService';
import { useFetch } from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { Estado } from '../../components/Estado';

export default function DetalleBlog() {
    const { id } = useParams();
    const { usuario } = useAuth();
    const consultaBlog = useFetch(useCallback(() => blogs.obtener(id), [id]));
    const [actualizacionComentarios, setActualizacionComentarios] = useState(0);
    const consultaComentarios = useFetch(useCallback(
        () => comentariosBlog(id),
        [id, actualizacionComentarios]
    ));
    const [mensajeError, setMensajeError] = useState('');
    const [textoComentario, setTextoComentario] = useState('');
    const [comentarioPadreId, setComentarioPadreId] = useState(null);
    const [comentarioEditandoId, setComentarioEditandoId] = useState(null);

    function prepararRespuesta(comentarioId) {
        setComentarioPadreId(comentarioId);
        setComentarioEditandoId(null);
        setTextoComentario('');
    }

    function prepararEdicion(comentario) {
        setComentarioEditandoId(comentario.id);
        setComentarioPadreId(null);
        setTextoComentario(comentario.comentario);
    }

    function cancelarEdicion() {
        setComentarioEditandoId(null);
        setComentarioPadreId(null);
        setTextoComentario('');
    }

    async function enviarComentario(evento) {
        evento.preventDefault();
        const contenido = textoComentario.trim();
        if (!contenido) return;

        try {
            if (comentarioEditandoId) {
                await comentarios.actualizar(comentarioEditandoId, { comentario: contenido });
            } else {
                await comentarios.crear({
                    blogId: Number(id),
                    comentario: contenido,
                    comentarioPadreId
                });
            }

            cancelarEdicion();
            setMensajeError('');
            setActualizacionComentarios(valor => valor + 1);
        } catch (error) {
            setMensajeError(error.message);
        }
    }

    async function eliminarComentario(comentarioId) {
        if (!window.confirm('¿Eliminar comentario?')) return;

        try {
            await comentarios.eliminar(comentarioId);
            setMensajeError('');
            setActualizacionComentarios(valor => valor + 1);
        } catch (error) {
            setMensajeError(error.message);
        }
    }

    return (
        <article className="panel">
            <Estado {...consultaBlog} />
            <h1>{consultaBlog.data.titulo}</h1>
            {consultaBlog.data.img && (
                <ImagenProducto producto={consultaBlog.data} className="blog-img" />
            )}
            <p>{consultaBlog.data.contenido}</p>

            <h2>Comentarios</h2>
            <Estado {...consultaComentarios} />
            {consultaComentarios.data.map(comentario => (
                <div className="border-bottom py-3" key={comentario.id}>
                    <small>
                        Usuario #{comentario.usuarioId}
                        {comentario.comentarioPadreId && ` · Respuesta a #${comentario.comentarioPadreId}`}
                    </small>
                    <p>{comentario.comentario}</p>
                    {usuario && (
                        <button
                            className="btn btn-sm btn-outline-light me-2"
                            type="button"
                            onClick={() => prepararRespuesta(comentario.id)}
                        >
                            Responder
                        </button>
                    )}
                    {(usuario?.id === comentario.usuarioId || usuario?.rol === 'admin') && (
                        <>
                            <button
                                className="btn btn-sm btn-outline-light me-2"
                                type="button"
                                onClick={() => prepararEdicion(comentario)}
                            >
                                Editar
                            </button>
                            <button
                                className="btn btn-sm btn-outline-danger"
                                type="button"
                                onClick={() => eliminarComentario(comentario.id)}
                            >
                                Eliminar
                            </button>
                        </>
                    )}
                </div>
            ))}

            {mensajeError && <p className="alert alert-danger mt-3" role="alert">{mensajeError}</p>}
            {usuario ? (
                <form onSubmit={enviarComentario} className="mt-3">
                    <label className="w-100">
                        {comentarioEditandoId
                            ? 'Editar comentario'
                            : comentarioPadreId
                                ? `Responder a #${comentarioPadreId}`
                                : 'Comentario'}
                        <textarea
                            className="form-control"
                            required
                            maxLength={1000}
                            value={textoComentario}
                            onChange={evento => setTextoComentario(evento.target.value)}
                        />
                    </label>
                    <button className="btn neon mt-2" type="submit">Guardar comentario</button>
                    {(comentarioEditandoId || comentarioPadreId) && (
                        <button
                            type="button"
                            className="btn btn-outline-light mt-2 ms-2"
                            onClick={cancelarEdicion}
                        >
                            Cancelar
                        </button>
                    )}
                </form>
            ) : (
                <Link to="/login">Inicia sesión para comentar</Link>
            )}
        </article>
    );
}
