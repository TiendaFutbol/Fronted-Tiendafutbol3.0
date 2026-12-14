import { useParams } from 'react-router-dom';
import { productos } from '../../services/catalogoService';
import { useFetch } from '../../hooks/useFetch';
import { Estado } from '../../components/Estado';
import ProductGrid from '../../components/ProductGrid';

export default function DetalleCategoria() {
    const { id } = useParams();
    const consultaProductos = useFetch(productos.listar);
    const productosCategoria = consultaProductos.data.filter(producto => (
        String(producto.categoriaId ?? producto.categoria_id ?? producto.categoria?.id) === id
    ));

    return (
        <>
            <h1>Productos de la categoría</h1>
            <Estado {...consultaProductos} />
            <ProductGrid
                items={productosCategoria}
                loading={consultaProductos.loading}
                error={consultaProductos.error}
            />
        </>
    );
}
