import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { categorias, colecciones, productos, subirImagenProducto } from '../../services/catalogoService';
import { useFetch } from '../../hooks/useFetch';
import { Campo } from '../../components/Campo';
import { Estado } from '../../components/Estado';
import CargarImagen from '../../components/CargarImagen';

export default function ProductoFormulario({ editar = false }) {
    const { id } = useParams();
    const navegar = useNavigate();
    const consultaCategorias = useFetch(categorias.listar);
    const consultaColecciones = useFetch(colecciones.listar);
    const [producto, setProducto] = useState(null);
    const [archivoImagen, setArchivoImagen] = useState(null);
    const [urlImagenSubida, setUrlImagenSubida] = useState('');
    const [imagenEliminada, setImagenEliminada] = useState(false);
    const [mensajeError, setMensajeError] = useState('');
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        let activo = true;
        setProducto(null);
        setMensajeError('');
        setArchivoImagen(null);
        setUrlImagenSubida('');
        setImagenEliminada(false);
        if (!editar) {
            setProducto({ esPortada: false, coleccionIds: [] });
            return () => { activo = false; };
        }
        productos.obtener(id)
            .then(datos => { if (activo) setProducto(datos); })
            .catch(error => { if (activo) setMensajeError(error.message); });
        return () => { activo = false; };
    }, [editar, id]);

    async function guardar(evento) {
        evento.preventDefault();
        const formulario = new FormData(evento.currentTarget);
        const titulo = String(formulario.get('titulo') || '').trim();
        const precio = Number(formulario.get('precio'));
        const stock = Number(formulario.get('stock'));

        if (!titulo || !Number.isFinite(precio) || precio < 0 || precio > 99999999.99 || !Number.isInteger(stock) || stock < 0) {
            setMensajeError('Revisa el título, el precio y el stock del producto.');
            return;
        }

        const productoRequest = {
            titulo,
            precio,
            img: imagenEliminada ? '' : (urlImagenSubida || producto?.img || ''),
            descripcion: String(formulario.get('descripcion') || '').trim(),
            categoriaId: formulario.get('categoriaId') ? Number(formulario.get('categoriaId')) : null,
            esPortada: formulario.get('esPortada') === 'on',
            ordenDestacado: formulario.get('ordenDestacado') ? Number(formulario.get('ordenDestacado')) : null,
            stock,
            coleccionIds: formulario.getAll('coleccionIds').map(Number).filter(Number.isInteger)
        };

        try {
            setGuardando(true);
            setMensajeError('');
            if (archivoImagen) {
                const urlImagen = await subirImagenProducto(archivoImagen);
                setUrlImagenSubida(urlImagen);
                setArchivoImagen(null);
                productoRequest.img = urlImagen;
            }
            if (editar) await productos.actualizar(id, productoRequest);
            else await productos.crear(productoRequest);
            navegar('/admin/productos');
        } catch (error) {
            setMensajeError(error.message);
            setGuardando(false);
        }
    }

    const cargandoCatalogos = consultaCategorias.loading || consultaColecciones.loading;
    const errorCatalogos = consultaCategorias.error || consultaColecciones.error;

    return (
        <>
            <h1>{editar ? 'Editar producto' : 'Nuevo producto'}</h1>
            {mensajeError && <p className="alert alert-danger" role="alert">{mensajeError}</p>}
            <Estado loading={cargandoCatalogos} error={errorCatalogos} />
            {producto && !cargandoCatalogos && !errorCatalogos && (
                <form className="panel" onSubmit={guardar}>
                    <Campo name="titulo" label="Título" defaultValue={producto.titulo || ''} maxLength={150} />
                    <Campo name="precio" label="Precio (CLP)" type="number" defaultValue={producto.precio ?? ''} min={0} max={99999999.99} step="0.01" />
                    <Campo name="stock" label="Stock" type="number" defaultValue={producto.stock ?? 0} min={0} step="1" />
                    <Campo name="descripcion" label="Descripción" defaultValue={producto.descripcion || ''} maxLength={500} required={false} />
                    <label className="form-label w-100">
                        Categoría
                        <select className="form-select mt-1" name="categoriaId" defaultValue={producto.categoriaId ?? ''}>
                            <option value="">Sin categoría</option>
                            {consultaCategorias.data.map(categoria => (
                                <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>
                            ))}
                        </select>
                    </label>
                    <label className="d-block mb-3">
                        <input type="checkbox" name="esPortada" defaultChecked={Boolean(producto.esPortada)} /> Destacar en portada
                    </label>
                    <Campo name="ordenDestacado" label="Orden destacado" type="number" min={0} step="1" defaultValue={producto.ordenDestacado ?? ''} required={false} />
                    <label className="form-label w-100">
                        Colecciones
                        <select className="form-select mt-1" name="coleccionIds" multiple defaultValue={(producto.coleccionIds || []).map(String)}>
                            {consultaColecciones.data.map(coleccion => (
                                <option key={coleccion.id} value={coleccion.id}>{coleccion.nombre}</option>
                            ))}
                        </select>
                    </label>
                    <CargarImagen
                        key={urlImagenSubida || 'imagen-inicial'}
                        imagenActual={imagenEliminada ? '' : (urlImagenSubida || producto.img || '')}
                        onArchivoSeleccionado={archivo => {
                            setArchivoImagen(archivo);
                            if (archivo) setImagenEliminada(false);
                        }}
                        onQuitarImagen={() => {
                            setUrlImagenSubida('');
                            setImagenEliminada(true);
                        }}
                        disabled={guardando}
                    />
                    <button className="btn neon" type="submit" disabled={guardando}>
                        {guardando ? 'Guardando...' : 'Guardar producto'}
                    </button>
                </form>
            )}
            {editar && !producto && !mensajeError && <p role="status">Cargando producto...</p>}
        </>
    );
}
