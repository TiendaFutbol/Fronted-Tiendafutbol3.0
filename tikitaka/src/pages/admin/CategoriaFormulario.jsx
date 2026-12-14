import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { categorias } from '../../services/catalogoService';
import { Campo } from '../../components/Campo';

export default function CategoriaFormulario({ editar = false }) {
    const { id } = useParams();
    const navegar = useNavigate();
    const [categoria, setCategoria] = useState(null);
    const [mensajeError, setMensajeError] = useState('');
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        let activo = true;
        setCategoria(null);
        setMensajeError('');
        if (!editar) {
            setCategoria({ nombre: '' });
            return () => { activo = false; };
        }
        categorias.obtener(id)
            .then(datos => { if (activo) setCategoria(datos); })
            .catch(error => { if (activo) setMensajeError(error.message); });
        return () => { activo = false; };
    }, [editar, id]);

    async function guardar(evento) {
        evento.preventDefault();
        const nombre = new FormData(evento.currentTarget).get('nombre')?.toString().trim();
        if (!nombre) {
            setMensajeError('Escribe el nombre de la categoría.');
            return;
        }
        try {
            setGuardando(true);
            setMensajeError('');
            if (editar) await categorias.actualizar(id, { nombre });
            else await categorias.crear({ nombre });
            navegar('/admin/categorias');
        } catch (error) {
            setMensajeError(error.message);
            setGuardando(false);
        }
    }

    return (
        <>
            <h1>{editar ? 'Editar categoría' : 'Nueva categoría'}</h1>
            {mensajeError && <p className="alert alert-danger" role="alert">{mensajeError}</p>}
            {categoria && (
                <form className="panel" onSubmit={guardar}>
                    <Campo name="nombre" label="Nombre" defaultValue={categoria.nombre || ''} maxLength={50} />
                    <button className="btn neon" type="submit" disabled={guardando}>
                        {guardando ? 'Guardando...' : 'Guardar categoría'}
                    </button>
                </form>
            )}
            {editar && !categoria && !mensajeError && <p role="status">Cargando categoría...</p>}
        </>
    );
}
