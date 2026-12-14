import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import ImagenProducto from '../../components/ImagenProducto';
import { productos, ofertasVigentes } from '../../services/catalogoService';
import { precioConOferta } from '../../utils/precios';
import { useFetch } from '../../hooks/useFetch';
import { useCarrito } from '../../context/CarritoContext';
import { Estado } from '../../components/Estado';
import { formatCurrency } from '../../utils/formatCurrency';

export default function DetalleProducto() {
    const { id } = useParams();
    const consultaProducto = useFetch(useCallback(() => productos.obtener(id), [id]));
    const consultaOfertas = useFetch(ofertasVigentes);
    const { agregar, ocupado, error } = useCarrito();
    const producto = consultaProducto.data;

    return (
        <>
            <Estado {...consultaProducto} />
            {producto?.titulo ? (
                <div className="row g-4">
                    <div className="col-md-6">
                        <ImagenProducto producto={producto} className="detail-img" />
                    </div>
                    <div className="col-md-6">
                        <h1>{producto.titulo}</h1>
                        <p>{producto.descripcion}</p>
                        <h2 className="price">{formatCurrency(precioConOferta(producto, consultaOfertas.data))}</h2>
                        <p>Stock: {producto.stock}</p>
                        <button
                            className="btn neon"
                            disabled={!producto.stock || ocupado}
                            onClick={() => agregar({ ...producto, precio: precioConOferta(producto, consultaOfertas.data) })}
                        >
                            Agregar al carrito
                        </button>
                        {error && <p role="alert">{error}</p>}
                    </div>
                </div>
            ) : (!consultaProducto.loading && !consultaProducto.error) && <p>Producto no encontrado.</p>}
            <Estado {...consultaOfertas} />
        </>
    );
}
