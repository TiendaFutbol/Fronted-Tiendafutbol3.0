import { Link } from 'react-router-dom';
import ImagenProducto from './ImagenProducto';
import { useCarrito } from '../context/CarritoContext';
import { formatCurrency } from '../utils/formatCurrency';

export default function ProductCard({ producto }) {
    const { agregar, ocupado } = useCarrito();

    return (
        <article className="product-card">
            <Link to={`/productos/${producto.id}`}>
                <ImagenProducto producto={producto} />
            </Link>
            <div className="p-3">
                <span className="eyebrow">TIKITAKA / STORE</span>
                <h3>{producto.titulo}</h3>
                <div className="d-flex justify-content-between align-items-center">
                    <strong className="price">{formatCurrency(producto.precio)}</strong>
                    <small>{producto.stock} disponibles</small>
                </div>
                <button
                    type="button"
                    className="btn neon w-100 mt-3"
                    disabled={!producto.stock || ocupado}
                    onClick={() => agregar(producto)}
                >
                    Agregar al carrito
                </button>
            </div>
        </article>
    );
}
