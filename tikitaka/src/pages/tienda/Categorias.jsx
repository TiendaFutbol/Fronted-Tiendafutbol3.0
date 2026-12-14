import { Link } from 'react-router-dom';
import { categorias } from '../../services/catalogoService';
import { useFetch } from '../../hooks/useFetch';
import { Estado } from '../../components/Estado';

export default function Categorias() {
    const consultaCategorias = useFetch(categorias.listar);

    return (
        <>
            <h1>Categorías</h1>
            <Estado {...consultaCategorias} />
            <div className="row g-3">
                {consultaCategorias.data.map(categoria => (
                    <div className="col-sm-6" key={categoria.id}>
                        <Link className="panel d-block" to={`/categorias/${categoria.id}`}>
                            <h2>{categoria.nombre} →</h2>
                        </Link>
                    </div>
                ))}
            </div>
            {!consultaCategorias.loading && !consultaCategorias.error && consultaCategorias.data.length === 0 && (
                <p className="text-secondary">No hay categorías disponibles.</p>
            )}
        </>
    );
}
