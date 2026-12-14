import { Link } from 'react-router-dom';
import { productos, ofertasVigentes } from '../../services/catalogoService';
import { precioConOferta } from '../../utils/precios';
import { useFetch } from '../../hooks/useFetch';
import { Estado } from '../../components/Estado';
import ProductGrid from '../../components/ProductGrid';
export default function Home() {
    const consultaProductos = useFetch(productos.listar);
    const consultaOfertas = useFetch(ofertasVigentes);
    return <>
        <section className="hero">
            <div className="hero-copy">
                <span className="eyebrow">FÚTBOL / CULTURA / ESTILO</span>
                <h1>JUEGA CON<br /><em>IDENTIDAD.</em></h1>
                <p>Ropa y accesorios para quienes viven el fútbol todos los días.</p>
                <Link className="btn neon btn-lg" to="/productos">Explorar colección →</Link>
            </div>
            <div className="hero-art">
                <img src="/productos/camiseta.svg" alt="Ilustración de camiseta de fútbol" />
                <span>TT / 26</span>
            </div>
        </section>
        <div className="section-heading">
            <div>
                <span className="eyebrow">SELECCIÓN TIKITAKA</span>
                <h2>Destacados</h2>
            </div>
            <Link to="/productos">Ver todo →</Link>
        </div>
        <Estado {...consultaProductos} />
        <Estado {...consultaOfertas} />
        <ProductGrid
            items={consultaProductos.data
                .filter(producto => producto.esPortada)
                .slice(0, 4)
                .map(producto => ({
                    ...producto,
                    precio: precioConOferta(producto, consultaOfertas.data)
                }))}
            loading={consultaProductos.loading || consultaOfertas.loading}
            error={consultaProductos.error || consultaOfertas.error}
        />
        <section className="promo mt-5">
            <h2>Tu próximo partido comienza aquí.</h2>
            <Link className="btn neon" to="/ofertas">Ver ofertas</Link>
        </section>
    </>;
}
