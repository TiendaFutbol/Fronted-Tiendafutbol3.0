import { Link } from 'react-router-dom';
import ImagenProducto from '../../components/ImagenProducto';
import { useCarrito } from '../../context/CarritoContext';
import { formatCurrency } from '../../utils/formatCurrency';

export default function Carrito() {
    const { items, cantidad, total, vaciar, error, ocupado, listo, cargar } = useCarrito();

    return (
        <>
            <h1>Tu carrito</h1>
            {error && <p role="alert">{error}</p>}
            {ocupado && <p>Cargando carrito...</p>}
            {!listo && !ocupado && (
                <button
                    className="btn btn-outline-light"
                    type="button"
                    onClick={() => cargar().catch(() => { })}
                >
                    Reintentar
                </button>
            )}

            {!items.length ? (
                <p>Tu carrito está vacío. <Link to="/productos">Ir a productos</Link></p>
            ) : (
                <>
                    <div className="panel">
                        {items.map(producto => (
                            <div key={producto.id} className="cart-row">
                                <ImagenProducto producto={producto} alt="" />
                                <div>
                                    <strong>{producto.titulo}</strong>
                                    <p>
                                        {formatCurrency(producto.precio)} c/u · Subtotal{' '}
                                        {formatCurrency(producto.precio * producto.cantidad)}
                                    </p>
                                </div>
                                <input
                                    aria-label={`Cantidad ${producto.titulo}`}
                                    type="number"
                                    min="1"
                                    max={producto.stock}
                                    disabled={ocupado}
                                    value={producto.cantidad}
                                    onChange={evento => {
                                        const nuevaCantidad = Number(evento.target.value);
                                        if (nuevaCantidad > 0) cantidad(producto, nuevaCantidad);
                                    }}
                                />
                                <button
                                    className="btn btn-outline-light"
                                    type="button"
                                    disabled={ocupado}
                                    onClick={() => cantidad(producto, 0)}
                                >
                                    Eliminar
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="panel mt-3">
                        <h2>Total: {formatCurrency(total)}</h2>
                        <button
                            className="btn btn-outline-light me-2"
                            type="button"
                            disabled={ocupado}
                            onClick={vaciar}
                        >
                            Vaciar carrito
                        </button>
                        {listo && !ocupado && items.every(producto => producto.stock >= producto.cantidad) && (
                            <Link className="btn neon" to="/checkout">Continuar compra</Link>
                        )}
                    </div>
                </>
            )}
        </>
    );
}
