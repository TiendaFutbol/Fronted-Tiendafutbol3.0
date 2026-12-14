import ImagenProducto from '../../components/ImagenProducto';
import { Link } from 'react-router-dom';
import { blogs } from '../../services/contenidoService';
import { useFetch } from '../../hooks/useFetch';
import { Estado } from '../../components/Estado';

export default function Blogs() {
    const consultaBlogs = useFetch(blogs.listar);

    return (
        <>
            <h1>Blog</h1>
            <Estado {...consultaBlogs} />
            {consultaBlogs.data.map(articulo => (
                <article className="panel mb-3" key={articulo.id}>
                    <ImagenProducto producto={articulo} className="blog-img" />
                    <h2>{articulo.titulo}</h2>
                    <p>{articulo.resumen}</p>
                    <Link to={`/blogs/${articulo.id}`}>Leer más →</Link>
                </article>
            ))}
        </>
    );
}
