import { Link } from 'react-router-dom';
import { productos } from '../../services/catalogoService';
export default function Nosotros() {
    return <section className="panel">
        <h1>Somos TikiTaka</h1>
        <p>Una tienda online de ropa y accesorios de fútbol. Unimos la pasión por el juego con el estilo deportivo.</p>
        <Link className="btn neon" to="/productos">Conoce nuestros productos</Link>
    </section>;
}
