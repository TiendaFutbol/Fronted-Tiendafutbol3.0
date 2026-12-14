import { useState } from 'react';
import { productos, categorias, ofertasVigentes, colecciones } from '../../services/catalogoService';
import { precioConOferta } from '../../utils/precios';
import { useFetch } from '../../hooks/useFetch';
import { Estado } from '../../components/Estado';
import ProductGrid from '../../components/ProductGrid';

export default function Productos() {
    const consultaProductos = useFetch(productos.listar);
    const consultaCategorias = useFetch(categorias.listar);
    const consultaColecciones = useFetch(colecciones.listar);
    const consultaOfertas = useFetch(ofertasVigentes);
    const [busqueda, setBusqueda] = useState('');
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('');
    const [coleccionSeleccionada, setColeccionSeleccionada] = useState('');
    const [precioMaximo, setPrecioMaximo] = useState('');
    const [soloOfertas, setSoloOfertas] = useState(false);

    const productosFiltrados = consultaProductos.data
        .filter(producto => {
            if (!producto.titulo.toLowerCase().includes(busqueda.toLowerCase())) return false;
            if (categoriaSeleccionada && String(producto.categoriaId) !== categoriaSeleccionada) return false;
            if (coleccionSeleccionada && !producto.coleccionIds?.some(id => String(id) === coleccionSeleccionada)) return false;
            if (soloOfertas && !consultaOfertas.data.some(oferta => oferta.productoId === producto.id)) return false;
            if (precioMaximo && precioConOferta(producto, consultaOfertas.data) > Number(precioMaximo)) return false;
            return true;
        })
        .map(producto => ({
            ...producto,
            precio: precioConOferta(producto, consultaOfertas.data)
        }));

    return (
        <>
            <h1>Productos</h1>
            <div className="row g-3 my-3">
                <div className="col-md-8">
                    <input
                        aria-label="Buscar productos"
                        className="form-control"
                        placeholder="Buscar productos..."
                        value={busqueda}
                        onChange={evento => setBusqueda(evento.target.value)}
                    />
                </div>
                <div className="col-md-4">
                    <select className="form-select" value={categoriaSeleccionada} onChange={evento => setCategoriaSeleccionada(evento.target.value)}>
                        <option value="">Todas las categorías</option>
                        {consultaCategorias.data.map(categoria => (
                            <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>
                        ))}
                    </select>
                </div>
            </div>
            <div className="row g-3 mb-3">
                <div className="col-md-5">
                    <select
                        aria-label="Colección"
                        className="form-select"
                        value={coleccionSeleccionada}
                        onChange={evento => setColeccionSeleccionada(evento.target.value)}
                    >
                        <option value="">Todas las colecciones</option>
                        {consultaColecciones.data.map(coleccion => (
                            <option key={coleccion.id} value={coleccion.id}>{coleccion.nombre}</option>
                        ))}
                    </select>
                </div>
                <div className="col-md-4">
                    <input
                        aria-label="Precio máximo"
                        className="form-control"
                        type="number"
                        min="0"
                        placeholder="Precio máximo"
                        value={precioMaximo}
                        onChange={evento => setPrecioMaximo(evento.target.value)}
                    />
                </div>
                <label className="col-md-3">
                    <input type="checkbox" checked={soloOfertas} onChange={evento => setSoloOfertas(evento.target.checked)} /> Solo ofertas
                </label>
            </div>
            <Estado {...consultaProductos} />
            <Estado {...consultaCategorias} />
            <Estado {...consultaColecciones} />
            <Estado {...consultaOfertas} />
            <ProductGrid
                items={productosFiltrados}
                loading={consultaProductos.loading}
                error={consultaProductos.error}
            />
        </>
    );
}
