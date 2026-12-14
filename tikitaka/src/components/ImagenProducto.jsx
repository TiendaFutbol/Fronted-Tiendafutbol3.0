import { useEffect, useState } from 'react';
import { imagenProducto, imagenPredeterminada } from '../assets/imagenes';

export default function ImagenProducto({ producto, className, alt }) {
    const urlImagen = imagenProducto(producto);
    const [errorImagen, setErrorImagen] = useState(false);

    useEffect(() => {
        setErrorImagen(false);
    }, [urlImagen]);

    return (
        <img
            className={className}
            src={errorImagen ? imagenPredeterminada : urlImagen}
            alt={alt ?? producto?.titulo ?? 'Producto'}
            onError={() => setErrorImagen(true)}
        />
    );
}
