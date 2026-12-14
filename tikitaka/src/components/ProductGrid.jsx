import ProductCard from './ProductCard';

export default function ProductGrid({ items = [], loading = false, error = '' }) {
    return (
        <div className="row g-3">
            {items.map(producto => (
                <div className="col-12 col-sm-6 col-lg-3" key={producto.id}>
                    <ProductCard producto={producto} />
                </div>
            ))}
            {!loading && !error && items.length === 0 && (
                <p className="text-secondary">No hay productos para mostrar.</p>
            )}
        </div>
    );
}
