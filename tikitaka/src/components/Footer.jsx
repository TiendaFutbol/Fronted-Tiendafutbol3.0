import { Link } from 'react-router-dom';

export default function Footer() {
    return <footer className="container footer">
        <span className="brand">TIKI<span>TAKA</span></span>
        <span>Tu pasión. Tu juego. Tu estilo.</span>
        <Link to="/contacto">Contacto</Link>
    </footer>;
}
