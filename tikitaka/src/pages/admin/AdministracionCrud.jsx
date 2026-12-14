import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { productos, categorias, colecciones, productosCriticos } from '../../services/catalogoService';
import { usuarios } from '../../services/identidadService';
import { useFetch } from '../../hooks/useFetch';
import { Estado } from '../../components/Estado';
import { formatCurrency } from '../../utils/formatCurrency';

const recursos = {
    productos: { servicio: productos, titulo: 'Productos' },
    categorias: { servicio: categorias, titulo: 'Categorías' },
    usuarios: { servicio: usuarios, titulo: 'Usuarios' }
};

function ListaAdministracion({ tipo, soloCriticos = false }) {
    const recurso = recursos[tipo];
    const [actualizacion, setActualizacion] = useState(0);
    const [mensaje, setMensaje] = useState('');
    const cargar = useCallback(
        () => soloCriticos ? productosCriticos() : recurso.servicio.listar(),
        [recurso, soloCriticos, actualizacion]
    );
    const consulta = useFetch(cargar);

    async function eliminarRegistro(id) {
        if (!window.confirm('¿Seguro que deseas eliminar este registro?')) return;

        try {
            await recurso.servicio.eliminar(id);
            setMensaje('');
            setActualizacion(valor => valor + 1);
        } catch (error) {
            setMensaje(error.message);
        }
    }

    const rutaNuevo = `/admin/${tipo}/nuevo`;

    return (
        <>
            <h1>{soloCriticos ? 'Productos críticos' : recurso.titulo}</h1>
            {!soloCriticos && <Link className="btn neon mb-3" to={rutaNuevo}>Nuevo registro</Link>}
            <Estado {...consulta} />
            {mensaje && <p className="alert alert-danger" role="alert">{mensaje}</p>}
            {!consulta.loading && !consulta.error && consulta.data.length === 0 && (
                <p className="text-secondary">No hay registros para mostrar.</p>
            )}
            <div className="table-responsive">
                <table className="table table-dark align-middle">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nombre</th>
                            <th>Información</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {consulta.data
                            .filter(registro => !soloCriticos || Number(registro.stock) <= 5)
                            .map(registro => (
                                <tr key={registro.id}>
                                    <td>{registro.id}</td>
                                    <td>{registro.titulo || registro.nombre}</td>
                                    <td>
                                        {tipo === 'productos'
                                            ? `${formatCurrency(registro.precio)} · Stock ${registro.stock}`
                                            : registro.correo || ''}
                                    </td>
                                    <td>
                                        {tipo !== 'categorias' && (
                                            <Link className="btn btn-sm btn-outline-light me-1" to={`/admin/${tipo}/${registro.id}`}>
                                                Ver
                                            </Link>
                                        )}
                                        <Link className="btn btn-sm btn-outline-light me-1" to={`/admin/${tipo}/${registro.id}/editar`}>
                                            Editar
                                        </Link>
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-danger"
                                            onClick={() => eliminarRegistro(registro.id)}
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}

function DetalleAdministracion({ tipo }) {
    const { id } = useParams();
    const cargar = useCallback(() => recursos[tipo].servicio.obtener(id), [tipo, id]);
    const consulta = useFetch(cargar);
    const datos = consulta.data && !Array.isArray(consulta.data) ? consulta.data : {};

    return (
        <>
            <h1>Detalle · {recursos[tipo].titulo}</h1>
            <Estado {...consulta} />
            {!consulta.loading && !consulta.error && (
                <dl className="panel">
                    {Object.entries(datos)
                        .filter(([nombre, valor]) => !['clave', 'password'].includes(nombre) && valor !== null && typeof valor !== 'object')
                        .map(([nombre, valor]) => (
                            <div key={nombre}>
                                <dt>{nombre}</dt>
                                <dd>{String(valor)}</dd>
                            </div>
                        ))}
                </dl>
            )}
        </>
    );
}

export function Productos() { return <ListaAdministracion tipo="productos" />; }
export function ProductosCriticos() { return <ListaAdministracion tipo="productos" soloCriticos />; }
export function Categorias() { return <ListaAdministracion tipo="categorias" />; }
export function Usuarios() { return <ListaAdministracion tipo="usuarios" />; }
export function DetalleProducto() { return <DetalleAdministracion tipo="productos" />; }
export function DetalleUsuario() { return <DetalleAdministracion tipo="usuarios" />; }
