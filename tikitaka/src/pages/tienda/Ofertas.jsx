import ImagenProducto from '../../components/ImagenProducto';
import { Link } from 'react-router-dom';
import { productos, ofertasVigentes } from '../../services/catalogoService';
import { precioConOferta } from '../../utils/precios';
import { useFetch } from '../../hooks/useFetch';
import { Estado } from '../../components/Estado';
import { formatCurrency } from '../../utils/formatCurrency';

export default function Ofertas() {
    const consultaProductos = useFetch(productos.listar);
    const consultaOfertas = useFetch(ofertasVigentes);

    return (
        <>
            <h1>Ofertas</h1>
            <Estado {...consultaProductos} />
            <Estado {...consultaOfertas} />
            <div className="row g-3">
                {consultaOfertas.data.filter(oferta => oferta.activa).map(oferta => {
                    const producto = consultaProductos.data.find(item => (
                        item.id === (oferta.productoId ?? oferta.producto_id ?? oferta.producto?.id)
                    ));
                    if (!producto) return null;

                    return (
                        <div key={oferta.id} className="col-md-6">
                            <Link className="panel d-block" to={`/productos/${producto.id}`}>
                                <span className="eyebrow">-{oferta.descuentoPorcentaje ?? oferta.descuento_porcentaje}%</span>
                                <ImagenProducto producto={producto} className="oferta-img" />
                                <h2>{producto.titulo}</h2>
                                <p>
                                    Precio base: {formatCurrency(producto.precio)} · Con oferta: {formatCurrency(precioConOferta(producto, [oferta]))}
                                </p>
                            </Link>
                        </div>
                    );
                })}
            </div>
        </>
    );
}
