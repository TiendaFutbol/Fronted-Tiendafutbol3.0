import { useEffect, useRef, useState } from 'react';
import { validarImagenProducto } from '../utils/validacionesImagen';

export default function CargarImagen({ imagenActual = '', onArchivoSeleccionado, onQuitarImagen, disabled = false }) {
    const inputRef = useRef(null);
    const [archivo, setArchivo] = useState(null);
    const [vistaPrevia, setVistaPrevia] = useState(imagenActual);
    const [error, setError] = useState('');
    const [errorVistaPrevia, setErrorVistaPrevia] = useState(false);

    useEffect(() => {
        setErrorVistaPrevia(false);
        if (!archivo) {
            setVistaPrevia(imagenActual || '');
            return undefined;
        }

        const url = URL.createObjectURL(archivo);
        setVistaPrevia(url);
        return () => URL.revokeObjectURL(url);
    }, [archivo, imagenActual]);

    function seleccionarArchivo(evento) {
        const seleccionado = evento.target.files?.[0];
        if (!seleccionado) return;

        const mensajeValidacion = validarImagenProducto(seleccionado);
        if (mensajeValidacion) {
            setArchivo(null);
            onArchivoSeleccionado(null);
            setError(mensajeValidacion);
            evento.target.value = '';
            return;
        }

        setError('');
        setArchivo(seleccionado);
        onArchivoSeleccionado(seleccionado);
    }

    function quitarImagen() {
        setArchivo(null);
        setVistaPrevia('');
        setError('');
        onArchivoSeleccionado(null);
        onQuitarImagen();
        if (inputRef.current) inputRef.current.value = '';
    }

    return (
        <div className="mb-3">
            <label className="form-label" htmlFor="imagen-producto">Fotografía del producto</label>
            <input
                ref={inputRef}
                id="imagen-producto"
                className="form-control"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={disabled}
                onChange={seleccionarArchivo}
                aria-describedby="ayuda-imagen-producto"
            />
            <small id="ayuda-imagen-producto" className="text-secondary d-block mt-1">
                Formatos JPG, PNG o WEBP. Tamaño máximo: 5 MB.
            </small>
            {error && <p className="alert alert-danger mt-2 mb-0" role="alert">{error}</p>}
            {errorVistaPrevia && <p className="alert alert-warning mt-2 mb-0" role="status">No se pudo cargar la vista previa de esta imagen.</p>}
            {vistaPrevia && !errorVistaPrevia && (
                <div className="product-image-preview mt-3">
                    <img src={vistaPrevia} alt="Vista previa de la fotografía del producto" onError={() => setErrorVistaPrevia(true)} />
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={quitarImagen}
                        disabled={disabled}>
                        Quitar imagen
                    </button>
                    {archivo && <small className="text-secondary d-block mt-2">Archivo: {archivo.name}</small>}
                </div>
            )}
        </div>
    );
}
